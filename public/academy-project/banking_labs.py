"""Versioned, synthetic banking labs. Download banking.py into the same directory."""
import argparse
import hashlib
import json
import math
import shutil
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, build_opener

from banking import FIELDS, generate, load_database, report, validate

MIB = 1024 * 1024


def require(condition, message):
    if not condition:
        raise ValueError(message)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def read_api(url):
    target = urlsplit(url)
    require(target.scheme == "http" and target.hostname == "127.0.0.1",
            "use an HTTP fixture served from 127.0.0.1")
    opener = build_opener(ProxyHandler({}), NoRedirect)
    for attempt in range(3):
        try:
            with opener.open(url, timeout=5) as response:
                return response.read(MIB + 1), attempt + 1
        except HTTPError as error:
            if error.code not in {429, 500, 502, 503, 504} or attempt == 2:
                raise
        except URLError:
            if attempt == 2:
                raise


def read_csv(path):
    with path.open("rb") as source:
        return source.read(MIB + 1), 1


def snapshot(root, receipt):
    """Write and verify a new content-addressed snapshot before recording completion."""
    digest = receipt["sha256"]
    target = root / f"snapshot-{digest}.sqlite"
    if not target.exists():
        with tempfile.TemporaryDirectory(dir=root) as scratch:
            staging = Path(scratch) / "staging.sqlite"
            totals = load_database(staging, receipt["events"])
            require(totals == receipt["report"]["totals_minor"], "snapshot reconciliation failed")
            staging.replace(target)
    with closing(sqlite3.connect(target)) as connection:
        rows = connection.execute("SELECT * FROM transactions ORDER BY transaction_id").fetchall()
    require(rows == sorted(receipt["events"]), "snapshot differs from accepted events")
    return target


def etl(root, *, source=None, url=None, fail=False):
    payload, attempts = read_api(url) if url else read_csv(source or root / "transactions.csv")
    require(len(payload) <= MIB, "input exceeds the 1 MiB lab limit")
    digest = hashlib.sha256(payload).hexdigest()
    with tempfile.TemporaryDirectory(dir=root) as scratch:
        path = Path(scratch) / "batch.csv"
        path.write_bytes(payload)
        events, rejected = validate(path)
    receipt = {"sha256": digest, "events": events, "report": report(events, rejected)}
    target = snapshot(root, receipt)
    if fail:
        raise ValueError("injected failure after snapshot, before receipt")
    with closing(sqlite3.connect(root / "receipts.sqlite")) as connection, connection:
        connection.execute("CREATE TABLE IF NOT EXISTS receipts (digest TEXT PRIMARY KEY, snapshot TEXT NOT NULL)")
        inserted = connection.execute("INSERT OR IGNORE INTO receipts VALUES (?, ?)", (digest, target.name)).rowcount
    return {"event": "batch_committed" if inserted else "batch_replayed",
            "attempts": attempts, "sha256": digest, **receipt["report"]}


def spark_lab(version, root, events):
    from pyspark.sql import SparkSession, Window, functions as F

    builder = (SparkSession.builder.master("local[2]").appName(f"banking-{version}")
               .config("spark.sql.shuffle.partitions", 4)
               .config("spark.sql.session.timeZone", "UTC")
               .config("spark.sql.warehouse.dir", str(root / "warehouse"))
               .config("spark.ui.enabled", "false"))
    if version == "v06":
        from delta import configure_spark_with_delta_pip

        builder = (builder.config("spark.sql.extensions", "io.delta.sql.DeltaSparkSessionExtension")
                   .config("spark.sql.catalog.spark_catalog", "org.apache.spark.sql.delta.catalog.DeltaCatalog"))
        builder = configure_spark_with_delta_pip(builder)
    spark = builder.getOrCreate()
    try:
        schema = "transaction_id string, account_id string, occurred_at string, currency string, amount_minor long"
        frame = spark.createDataFrame(events, schema).withColumn("occurred_at", F.to_timestamp("occurred_at"))
        if version == "v06":
            return delta_history(spark, frame, root)
        if version == "v10":
            return fraud_stream(spark, frame, root)

        expected = report(events, [])["totals_minor"]
        if version == "v04":
            path = root / "transactions.parquet"
            frame.write.mode("overwrite").parquet(str(path))
            stored = spark.read.parquet(str(path))
            totals = dict(stored.groupBy("currency").agg(F.sum("amount_minor")).collect())
            require(totals == expected and stored.count() == len(events), "Parquet reconciliation failed")
            return {"rows": len(events), "totals_minor": totals}
        if version == "v05":
            window = (Window.partitionBy("account_id", "currency")
                      .orderBy("occurred_at", "transaction_id").rowsBetween(Window.unboundedPreceding, 0))
            dataframes = frame.select("transaction_id", F.sum("amount_minor").over(window).alias("running"))
            frame.createOrReplaceTempView("transactions")
            sql = spark.sql("""
                SELECT transaction_id, SUM(amount_minor) OVER (
                  PARTITION BY account_id, currency ORDER BY occurred_at, transaction_id
                  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
                ) AS running FROM transactions
            """)
            require(dataframes.exceptAll(sql).isEmpty() and sql.exceptAll(dataframes).isEmpty(),
                    "Spark SQL and DataFrame results differ")
            return {"rows_reconciled": sql.count(), "sql_totals_minor": expected}

        # Disable AQE here so the map of rows to shuffle partitions is observable.
        spark.conf.set("spark.sql.adaptive.enabled", "false")
        original = frame.repartition(4, "account_id")
        salted = frame.withColumn("salt", F.pmod(F.xxhash64("transaction_id"), F.lit(4)))
        distributed = salted.repartition(4, "account_id", "salt")

        def counts(dataset):
            return dict(dataset.groupBy(F.spark_partition_id().alias("partition")).count().collect())

        restored = (distributed.groupBy("currency", "account_id", "salt")
                    .agg(F.sum("amount_minor").alias("partial"))
                    .groupBy("currency").agg(F.sum("partial")).collect())
        require(dict(restored) == expected, "salting changed totals")
        return {"before": counts(original), "after": counts(distributed), "totals_minor": expected}
    finally:
        spark.stop()


def delta_history(spark, frame, root):
    from delta.tables import DeltaTable
    from pyspark.sql import functions as F

    path = str(root / "transactions.delta")
    require(not Path(path).exists(), "use a fresh directory for the Delta history exercise")
    frame.write.format("delta").mode("error").save(path)
    table = DeltaTable.forPath(spark, path)
    table.update(F.col("transaction_id") == "T00000001", {"amount_minor": F.col("amount_minor") + 1})
    previous = spark.read.format("delta").option("versionAsOf", 0).load(path)
    prior_totals = dict(previous.groupBy("currency").sum("amount_minor").collect())
    current_totals = dict(table.toDF().groupBy("currency").sum("amount_minor").collect())
    require(sum(current_totals.values()) - sum(prior_totals.values()) == 1, "Delta update did not reconcile")
    return {"versions": [row.version for row in table.history().select("version").collect()],
            "original": prior_totals, "current": current_totals}


def fraud_stream(spark, frame, root):
    from pyspark.sql import functions as F

    source = root / "fraud-inbox"
    checkpoint = root / "fraud-checkpoint"
    sink = root / "fraud-windows"
    require(not source.exists(), "use a fresh directory for the streaming exercise")
    source.mkdir()

    def put_file(name, payload):
        with tempfile.TemporaryDirectory(dir=root) as scratch:
            pending = Path(scratch) / name
            pending.write_text(json.dumps(payload) + "\n", encoding="utf-8")
            pending.replace(source / name)

    schema = "account_id string, occurred_at timestamp, amount_minor long"
    stream = (spark.readStream.schema(schema).json(str(source))
              .withWatermark("occurred_at", "5 minutes")
              .groupBy("account_id", F.window("occurred_at", "5 minutes"))
              .agg(F.count("*").alias("signals"), F.sum("amount_minor").alias("signal_total")))

    def drain():
        query = (stream.writeStream.format("parquet").outputMode("append").option("path", str(sink))
                 .option("checkpointLocation", str(checkpoint)).trigger(availableNow=True).start())
        query.awaitTermination()
        return sum(p.get("stateOperators", [{}])[0].get("numRowsDroppedByWatermark", 0)
                   for p in query.recentProgress if p.get("stateOperators"))

    first = frame.orderBy("occurred_at", "transaction_id").first()
    put_file("first.json", {"account_id": first.account_id, "occurred_at": "2025-01-01T00:01:00Z",
                            "amount_minor": first.amount_minor})
    drain()
    put_file("advance.json", {"account_id": first.account_id, "occurred_at": "2025-01-01T00:30:00Z",
                              "amount_minor": 1})
    drain()
    put_file("late.json", {"account_id": first.account_id, "occurred_at": "2025-01-01T00:02:00Z",
                           "amount_minor": 100000})
    dropped = drain()
    rows = spark.read.parquet(str(sink)).select("signals", "signal_total").collect()
    require(dropped == 1 and rows == [(1, first.amount_minor)], "watermark or replay invariant failed")
    drain()
    require(spark.read.parquet(str(sink)).count() == 1, "checkpoint restart duplicated output")
    return {"closed_windows": len(rows), "late_signals_dropped": dropped, "checkpoint_restart": "unchanged"}


def medallion(root, events, rejected):
    bronze = root / "bronze.csv"
    shutil.copyfile(root / "transactions.csv", bronze)
    silver = root / "silver.jsonl"
    with silver.open("w", encoding="utf-8") as target:
        for event in events:
            record = {field: event[index] for index, field in enumerate(FIELDS)}
            target.write(json.dumps(record) + "\n")
    gold = report(events, rejected)
    (root / "gold.json").write_text(json.dumps(gold, sort_keys=True), encoding="utf-8")
    persisted_events = [tuple(json.loads(line)[field] for field in FIELDS)
                        for line in silver.read_text(encoding="utf-8").splitlines()]
    require(persisted_events == events and bronze.read_bytes() == (root / "transactions.csv").read_bytes(),
            "bronze or silver reconciliation failed")
    return gold


def cdc(root, events):
    """SCD2 history keyed by producer sequence. Full-snapshot changes only."""
    with closing(sqlite3.connect(root / "cdc.sqlite")) as connection, connection:
        connection.execute("BEGIN IMMEDIATE")
        connection.execute("""CREATE TABLE IF NOT EXISTS changes (
            id TEXT, seq INTEGER, amount INTEGER, PRIMARY KEY (id, seq))""")
        connection.execute("""CREATE VIEW IF NOT EXISTS history AS
            SELECT id, seq, amount, LEAD(seq) OVER (PARTITION BY id ORDER BY seq) AS until_seq
            FROM changes""")
        transaction, _, _, _, amount = events[0]
        changes = [(transaction, 3, amount + 2), (transaction, 1, amount),
                   (transaction, 2, amount + 1), (transaction, 3, amount + 2)]
        for change in changes:
            connection.execute("INSERT OR IGNORE INTO changes VALUES (?, ?, ?)", change)
            (stored,) = connection.execute("SELECT amount FROM changes WHERE id=? AND seq=?", change[:2]).fetchone()
            require(stored == change[2], "conflicting producer sequence")
        rows = connection.execute("SELECT seq, until_seq, amount FROM history ORDER BY seq").fetchall()
        require(rows == [(1, 2, amount), (2, 3, amount + 1), (3, None, amount + 2)], "CDC history differs")
        return {"history": rows, "current_sequence": rows[-1][0], "producer_high_water": max(row[0] for row in rows)}


def orchestration(root):
    attempts = []
    for attempt in range(2):
        try:
            completion = etl(root, fail=attempt == 0)
        except ValueError as error:
            if str(error) != "injected failure after snapshot, before receipt":
                raise
            attempts.append("failed_before_receipt")
        else:
            attempts.append(completion["event"])
    replay = etl(root)
    require(replay["event"] == "batch_replayed", "backfill duplicated publication")
    return {"task_order": ["ingest", "validate", "stage", "reconcile", "commit_receipt"],
            "attempts": attempts, "backfill": replay["event"]}


def governed_rows(principal, events):
    if principal == "auditor":
        return [{"id": event[0], "account": event[1], "amount_minor": event[4]} for event in events]
    if principal == "analyst":
        return [{"currency": currency, "total_minor": total}
                for currency, total in sorted(report(events, [])["totals_minor"].items())]
    raise PermissionError("principal has no reader role")


def governance(events):
    aggregate = governed_rows("analyst", events)
    audit = governed_rows("auditor", events)
    require(all("account" not in row for row in aggregate), "analyst saw a direct identifier")
    try:
        governed_rows("outsider", events)
    except PermissionError:
        return {"analyst": aggregate, "auditor_rows": len(audit), "outsider": "denied",
                "lineage": ["transactions.csv", "validated transactions", "currency aggregates"]}
    raise ValueError("unexpected outsider access")


def promotion(root, events):
    previous = root / "release-v1.json"
    candidate = root / "release-v2.json"
    expected = {**report(events, [])["totals_minor"]}
    previous.write_text(json.dumps(expected), encoding="utf-8")
    candidate.write_text(json.dumps(expected), encoding="utf-8")
    pointer = root / "current-release.txt"

    def apply(artifact):
        require(json.loads(artifact.read_text(encoding="utf-8")) == expected, "release gate rejected")
        with tempfile.TemporaryDirectory(dir=root) as scratch:
            pending = Path(scratch) / "pointer"
            pending.write_text(artifact.name, encoding="utf-8")
            pending.replace(pointer)

    apply(previous)
    candidate.write_text('{"GBP": 0}', encoding="utf-8")
    try:
        apply(candidate)
    except ValueError:
        require(pointer.read_text() == previous.name, "rejected promotion changed active release")
    else:
        raise ValueError("corrupted release passed")
    candidate.write_text(json.dumps(expected), encoding="utf-8")
    apply(candidate)
    require(pointer.read_text() == candidate.name, "candidate did not become active")
    apply(previous)
    return {"rejected_bad_candidate": True, "promoted": candidate.name, "rollback": pointer.read_text()}


def reliability():
    intervals = [{"age_minutes": age, "valid": valid} for age, valid in [(3, True), (7, True),
                                                                        (18, True), (4, False)]]
    passed = sum(x["age_minutes"] <= 10 and x["valid"] for x in intervals)
    target = 0.99
    observed = passed / len(intervals)
    return {"good_intervals": passed, "observed": observed, "target": target,
            "budget_burn": round((1 - observed) / (1 - target), 2),
            "page": observed < target, "after_backfill": 3 / len(intervals)}


def finops():
    daily_gib, peak_multiplier, window_hours = 240, 3, 2
    worker_gib_hour, hourly_price = 45, 0.50
    workers = math.ceil(daily_gib * peak_multiplier / (window_hours * worker_gib_hour))
    cost = workers * window_hours * hourly_price
    return {"peak_gib": daily_gib * peak_multiplier, "workers": workers,
            "hourly_capacity_gib": workers * worker_gib_hour, "window_cost": cost,
            "cost_per_peak_gib": round(cost / (daily_gib * peak_multiplier), 5),
            "capacity_lost_if_one_worker_fails": worker_gib_hour}


def recovery(root, events):
    source = root / "primary.sqlite"
    backup = root / "checkpoint.sqlite"
    restored = root / "standby.sqlite"
    load_database(source, events)
    with closing(sqlite3.connect(source)) as primary, closing(sqlite3.connect(backup)) as replica:
        primary.backup(replica)
        with primary:
            primary.execute("DELETE FROM transactions")
    with closing(sqlite3.connect(backup)) as replica, closing(sqlite3.connect(restored)) as standby:
        replica.backup(standby)
        restored_rows = standby.execute("SELECT * FROM transactions ORDER BY transaction_id").fetchall()
        require(restored_rows == sorted(events), "restored snapshot does not match checkpoint")
    return {"restored_rows": len(restored_rows), "live_primary_rows_after_incident": 0,
            "simulated_rpo_minutes": 5, "rpo_target_minutes": 15,
            "simulated_rto_minutes": 12, "rto_target_minutes": 30}


def retrieval():
    docs = [
        ("limits", "transaction limits apply to international transfers", {"analyst", "risk"}),
        ("risk", "international transfer fraud review and investigation", {"risk"}),
        ("opening", "account opening needs identity verification", {"analyst", "risk"}),
    ]
    query = set("international transfer fraud limits".split())

    def top(role):
        permitted = [(len(query.intersection(text.split())), key) for key, text, roles in docs if role in roles]
        return [key for score, key in sorted(permitted, key=lambda item: (-item[0], item[1])) if score][:1]

    actual = {role: top(role) for role in ("analyst", "risk", "outsider")}
    require(actual == {"analyst": ["limits"], "risk": ["risk"], "outsider": []}, "retrieval ACL or ranking regression")
    return {"top_citations": actual, "fixture_cases_passed": len(actual)}


def capstone():
    options = [
        {"name": "single region", "rpo_min": 1440, "rto_min": 240, "cost_per_month": 12000, "private_access": True},
        {"name": "warm standby", "rpo_min": 10, "rto_min": 25, "cost_per_month": 28000, "private_access": True},
        {"name": "active-active", "rpo_min": 2, "rto_min": 8, "cost_per_month": 52000, "private_access": True},
    ]
    viable = [option for option in options if option["rpo_min"] <= 15 and option["rto_min"] <= 30
              and option["cost_per_month"] <= 35000 and option["private_access"]]
    require(len(viable) == 1, "exactly one option must satisfy the stated scenario")
    return {"alternatives": options, "scenario_selection": viable[0]["name"],
            "evidence_required": ["latency sample", "restore exercise", "itemized bill", "access review"]}


def run(version, root, args):
    root.mkdir(parents=True, exist_ok=True)
    csv_path = root / "transactions.csv"
    if not csv_path.exists() and not (version == "v03" and (args.csv or args.api_url)):
        skew = 1.0 if version == "v11" else 0.0
        generate(csv_path, args.rows, 7, skew, True)
    if version == "v03":
        return etl(root, source=args.csv, url=args.api_url, fail=args.fail)
    events, rejected = validate(csv_path)
    if version in {"v04", "v05", "v06", "v10", "v11"}:
        return spark_lab(version, root, events)
    return {
        "v07": lambda: medallion(root, events, rejected),
        "v08": lambda: cdc(root, events),
        "v09": lambda: orchestration(root),
        "v12": lambda: governance(events),
        "v13": lambda: promotion(root, events),
        "v14": reliability,
        "v15": finops,
        "v16": lambda: recovery(root, events),
        "v17": retrieval,
        "v18": capstone,
    }[version]()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("version", choices=[f"v{i:02}" for i in range(3, 19)])
    parser.add_argument("--workdir", type=Path, required=True)
    parser.add_argument("--rows", type=int)
    sources = parser.add_mutually_exclusive_group()
    sources.add_argument("--csv", type=Path)
    sources.add_argument("--api-url")
    parser.add_argument("--fail", action="store_true")
    args = parser.parse_args()
    args.rows = args.rows if args.rows is not None else (1200 if args.version == "v11" else 12)
    if not 1 <= args.rows <= 10000:
        parser.error("use 1–10000 rows")
    if args.version != "v03" and (args.csv or args.api_url or args.fail):
        parser.error("source adapters and failure injection are specific to V03")
    try:
        result = run(args.version, args.workdir.resolve(), args)
    except (OSError, ValueError, sqlite3.Error) as error:
        parser.exit(1, f"Banking lab {args.version}: {error}\n")
    print(json.dumps(result, indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
