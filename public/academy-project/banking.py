#!/usr/bin/env python3
"""Synthetic banking academy project, versions V00–V02 (Python 3.9+)."""

import argparse
import csv
import json
import random
import re
import sqlite3
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

FIELDS = ("transaction_id", "account_id", "occurred_at", "currency", "amount_minor")
CURRENCIES = ("GBP", "USD")
MAX_AMOUNT = 1_000_000_000
UTC = timezone(timedelta(0))
START = datetime(2025, 1, 1, tzinfo=UTC)


def generate(path, rows, seed, skew, defects):
    """Generate one synthetic event per ID and optionally three known defects."""
    rng = random.Random(seed)
    with path.open("w", encoding="utf-8", newline="") as target:
        writer = csv.writer(target, lineterminator="\n")
        writer.writerow(FIELDS)
        first = None
        for index in range(rows):
            account = 1 if rng.random() < skew else rng.randint(2, 20)
            row = (f"T{index + 1:08}", f"A{account:03}",
                   (START + timedelta(minutes=index)).isoformat(),
                   rng.choice(CURRENCIES), rng.randint(-5000, 10000))
            writer.writerow(row)
            if index == 0:
                first = row
        if defects:
            writer.writerow(first)
            writer.writerow(("BAD-AMOUNT", "A001", START.isoformat(), "GBP", "NaN"))
            writer.writerow(("BAD-TIME", "A001", "2025-01-01T00:00:00", "USD", "800"))


def parse(row):
    if (None in row or any(not row.get(field) for field in FIELDS)
            or not all(row[field] == row[field].strip() for field in FIELDS)):
        raise ValueError("invalid_fields")
    if not re.fullmatch(r"A(?:00[1-9]|01[0-9]|020)", row["account_id"]):
        raise ValueError("unknown_account")
    if row["currency"] not in CURRENCIES:
        raise ValueError("unsupported_currency")
    try:
        occurred = datetime.fromisoformat(row["occurred_at"].replace("Z", "+00:00"))
        if occurred.utcoffset() is None:
            raise ValueError
    except ValueError as error:
        raise ValueError("invalid_timestamp") from error
    try:
        amount = row["amount_minor"]
        if not re.fullmatch(r"-?[0-9]{1,10}", amount) or abs(int(amount)) > MAX_AMOUNT:
            raise ValueError
    except ValueError as error:
        raise ValueError("invalid_amount") from error
    return (row["transaction_id"], row["account_id"],
            occurred.astimezone(UTC).isoformat(), row["currency"], int(amount))


def validate(path):
    accepted, rejected, seen = [], [], set()
    with path.open(encoding="utf-8", newline="") as source:
        reader = csv.DictReader(source, strict=True)
        if reader.fieldnames != list(FIELDS):
            raise ValueError("unexpected CSV header")
        for row in reader:
            try:
                event = parse(row)
                if event[0] in seen:
                    raise ValueError("duplicate_transaction")
            except ValueError as error:
                rejected.append({"line": reader.line_num, "reason": str(error)})
                continue
            seen.add(event[0])
            accepted.append(event)
    return accepted, rejected


def report(events, rejected):
    totals = defaultdict(int)
    for _, _, _, currency, amount in events:
        totals[currency] += amount
    return {"accepted": len(events), "rejected": len(rejected),
            "totals_minor": dict(totals), "rejections": rejected}


def load_database(path, events):
    """Replace the training snapshot in one transaction and report SQL totals."""
    connection = sqlite3.connect(path)
    try:
        connection.execute("PRAGMA foreign_keys = ON")
        with connection:
            connection.execute("BEGIN")
            connection.execute("""
                CREATE TABLE IF NOT EXISTS accounts (
                    account_id TEXT NOT NULL PRIMARY KEY
                )
            """)
            connection.execute("""
                CREATE TABLE IF NOT EXISTS transactions (
                    transaction_id TEXT NOT NULL PRIMARY KEY,
                    account_id TEXT NOT NULL REFERENCES accounts(account_id),
                    occurred_at TEXT NOT NULL,
                    currency TEXT NOT NULL CHECK(currency IN ('GBP', 'USD')),
                    amount_minor INTEGER NOT NULL
                        CHECK(typeof(amount_minor) = 'integer' AND amount_minor BETWEEN -1000000000 AND 1000000000)
                )
            """)
            connection.executemany("INSERT OR IGNORE INTO accounts VALUES (?)",
                                   [(f"A{index:03}",) for index in range(1, 21)])
            connection.execute("DELETE FROM transactions")
            connection.executemany("INSERT INTO transactions VALUES (?, ?, ?, ?, ?)", events)
            return dict(connection.execute("""
                SELECT currency, SUM(amount_minor)
                FROM transactions
                GROUP BY currency
                ORDER BY currency
            """))
    finally:
        connection.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    fixture = commands.add_parser("generate", help="V00: write a synthetic CSV fixture")
    fixture.add_argument("csv_path", type=Path)
    fixture.add_argument("--rows", type=int, default=12)
    fixture.add_argument("--seed", type=int, default=7)
    fixture.add_argument("--skew", type=float, default=0.0)
    fixture.add_argument("--defects", action="store_true")
    for command in ("process", "load"):
        subparser = commands.add_parser(command)
        subparser.add_argument("csv_path", type=Path)
        if command == "load":
            subparser.add_argument("database", type=Path)
    args = parser.parse_args()

    try:
        if args.command == "generate":
            if not 1 <= args.rows <= 1_000_000 or not 0 <= args.skew <= 1:
                parser.error("rows must be 1–1000000 and skew must be 0–1")
            generate(args.csv_path, args.rows, args.seed, args.skew, args.defects)
            return
        if args.command == "load" and args.csv_path.resolve() == args.database.resolve():
            parser.error("CSV input and database must use different paths")
        events, rejected = validate(args.csv_path)
        result = report(events, rejected)
        if args.command == "load":
            result["database_totals_minor"] = load_database(args.database, events)
        print(json.dumps(result, indent=2, sort_keys=True))
    except (OSError, ValueError, csv.Error, sqlite3.Error) as error:
        parser.exit(1, f"Banking lab: {error}\n")


if __name__ == "__main__":
    main()
