export type MockRoundType = "coding" | "debugging" | "design";

export interface MockDecisionCriterion {
  id: string;
  label: string;
  level: "Basic" | "Strong" | "Architect";
  retryHref: string;
  retryLabel: string;
}

export interface MockFollowUpStep {
  level: "L1" | "L2" | "L3" | "L4";
  title: string;
  prompt: string;
  modelAnswer: string;
}

export interface MockRoundPrompt {
  id: string;
  title: string;
  domain: string;
  brief: string;
  fixtureOrEvidence: string;
  expectedOrGoal: string;
  followUps: MockFollowUpStep[];
  criteria: MockDecisionCriterion[];
  sourceNote: string;
}

export interface MockInterviewRound {
  id: string;
  type: MockRoundType;
  title: string;
  durationMinutes: number;
  subtitle: string;
  description: string;
  prompts: MockRoundPrompt[];
}

export const MOCK_INTERVIEW_ROUNDS: MockInterviewRound[] = [
  {
    id: "coding-45",
    type: "coding",
    title: "45-Minute Coding Round",
    durationMinutes: 45,
    subtitle: "SQL, Python & PySpark · Cold Attempt → Ties & Replay → Edge Cases",
    description:
      "Work cold on realistic interview fixtures. Reveal the interviewer's changed assumptions step by step and score each concrete decision.",
    prompts: [
      {
        id: "mock-code-cdc-dedup",
        title: "Task 1: Latest Live Status per Order (CDC Ties, Deletes & Replay)",
        domain: "SQL / PySpark / Python",
        brief:
          "Produce the latest live status per order from full-state CDC events for one UTC date, shown in arrival order. Event time wins, then larger source_seq within a timestamp. Identical replays are harmless. A winning DELETE suppresses the order. Quarantine NULL keys. Ask what to do if the same (order_id, event_ts, source_seq) carries conflicting payloads.",
        fixtureOrEvidence: `order_id | utc   | seq | op     | status
A        | 10:00 | 1   | UPSERT | NEW
A        | 10:03 | 3   | UPSERT | PAID
A        | 10:03 | 2   | UPSERT | HELD
A        | 10:03 | 3   | UPSERT | PAID
B        | 10:01 | 1   | UPSERT | NEW
B        | 10:04 | 2   | DELETE | NULL
B        | 10:02 | 1   | UPSERT | HELD
NULL     | 10:05 | 1   | UPSERT | NEW`,
        expectedOrGoal:
          "Live output: exactly 1 row — (A, 10:03, 3, PAID). Quarantine: 1 invalid-key row (NULL, 10:05, 1, NEW). B stays deleted. Reversing arrival order or replaying the batch leaves live output unchanged.",
        followUps: [
          {
            level: "L2",
            title: "Why naïve solutions fail",
            prompt:
              "Why does filtering WHERE op <> 'DELETE' before ROW_NUMBER() fail, and why does ORDER BY utc DESC alone fail?",
            modelAnswer:
              "Pre-filtering DELETE drops B's winning 10:04 DELETE and resurrects B at 10:02 HELD. Ranking by utc DESC alone breaks ties arbitrarily at 10:03 and can pick seq 2 (HELD) instead of seq 3 (PAID). Always rank over all valid-key operations with ORDER BY utc DESC, seq DESC, then filter WHERE rn = 1 AND op <> 'DELETE'.",
          },
          {
            level: "L3",
            title: "Interviewer shock: Conflicting payload on identical ordering key",
            prompt:
              "A new row arrives: (A, 10:03, 3, UPSERT, CANCELLED). Now (A, 10:03, 3) has both PAID and CANCELLED. What should happen?",
            modelAnswer:
              "Do NOT silently fall back to seq 2 (HELD) and do NOT pick arbitrarily between PAID and CANCELLED. Detect COUNT(DISTINCT status) > 1 (or payload hash mismatch) per (order_id, utc, seq), quarantine both conflicting rows into a conflict queue, and hold order A for reconciliation.",
          },
          {
            level: "L4",
            title: "Cross-batch late update after delete",
            prompt:
              "Split the input into two batches: Batch 1 commits B's DELETE (10:04, seq 2), and Batch 2 arrives an hour later with B's older UPSERT (10:02, seq 1). How do you prevent resurrection?",
            modelAnswer:
              "Persist durable ordering metadata: either keep soft-deleted tombstones (is_deleted=true, last_event_ts, last_seq) in the Silver table, or maintain a compact last_applied_version store keyed by order_id. Reject any incoming row whose (event_ts, source_seq) <= committed (last_event_ts, last_seq). Tombstones can only be purged after the maximum late-arrival/replay horizon (e.g., > 48h + SLA buffer).",
          },
        ],
        criteria: [
          {
            id: "crit-dedup-tie",
            label: "Ranked by (event_ts DESC, source_seq DESC) without pre-filtering deletes",
            level: "Basic",
            retryHref: "/code-practice?db=pyspark&id=pyspark-recipe-dedup-timestamp&mode=practice",
            retryLabel: "Retry CDC Deduplication Sequence",
          },
          {
            id: "crit-dedup-quarantine",
            label: "Quarantined NULL keys and detected conflicting payloads on equal (id, ts, seq)",
            level: "Strong",
            retryHref: "/code-practice?db=mssql&id=mssql-latest-order-ties&mode=practice",
            retryLabel: "Retry Tied Timestamp SQL Exercise",
          },
          {
            id: "crit-dedup-tombstone",
            label: "Retained durable ordering metadata (tombstones / version store) against late updates",
            level: "Architect",
            retryHref: "/architecture?card=arch-cdc-50k-order-state",
            retryLabel: "Review 50k/s CDC State Architecture",
          },
        ],
        sourceNote: "Original worked sequence built on Databricks row_number ordering semantics & Stack Overflow unstable-order reports.",
      },
      {
        id: "mock-code-merge-k",
        title: "Task 2: Merge K Sorted Log Iterators under a Strict Memory Cap",
        domain: "Python Standard Library",
        brief:
          "Write merge_logs(iterators: list[Iterator[tuple[int, str, str]]]) -> Iterator[tuple[int, str, str]] yielding (timestamp_ms, source_id, message) in global ascending order. Break equal timestamps deterministically by source_id. Handle empty iterators. Never materialize all logs in RAM.",
        fixtureOrEvidence: `s1 = iter([(100, "api-1", "req"), (105, "api-1", "ok")])
s2 = iter([])
s3 = iter([(100, "auth-0", "login"), (102, "auth-0", "token")])`,
        expectedOrGoal:
          "[(100, 'api-1', 'req'), (100, 'auth-0', 'login'), (102, 'auth-0', 'token'), (105, 'api-1', 'ok')] using O(K) RAM and O(N log K) time.",
        followUps: [
          {
            level: "L3",
            title: "Interviewer shock: One iterator emits an out-of-order timestamp",
            prompt:
              "Source s3 emits timestamp 98 after already emitting 102. What guarantee is broken, and how do you handle it?",
            modelAnswer:
              "A min-heap merge assumes each input iterator is monotonically non-decreasing; an out-of-order row violates the heap invariant and can be emitted after a larger already-yielded timestamp. Detect ts < last_ts_per_source to emit a metric/quarantine record, or introduce a bounded-lateness watermark buffer of window W (holding records until min_frontier - W) while routing events older than the watermark to a late-event side output.",
          },
        ],
        criteria: [
          {
            id: "crit-mergek-heap",
            label: "Used heapq with (ts, source_id, iter_idx, record) keeping O(K) memory and handling empty iterators",
            level: "Basic",
            retryHref: "/code-practice?db=python&id=py-merge-k-sorted-logs&mode=practice",
            retryLabel: "Retry K-Way Log Merge in Python",
          },
          {
            id: "crit-mergek-unsorted",
            label: "Explained the violated monotonicity guarantee and bounded-lateness watermark buffer trade-off",
            level: "Strong",
            retryHref: "/concepts?view=mindmap&concept=spark-watermark",
            retryLabel: "Review Watermarking in Concept Map",
          },
        ],
        sourceNote: "Practice-platform pattern extended with streaming watermark lateness follow-up.",
      },
    ],
  },
  {
    id: "debugging-30",
    type: "debugging",
    title: "30-Minute Incident Investigation",
    durationMinutes: 30,
    subtitle: "Symptom & Evidence → Competing Hypotheses → Fix, Recovery & Detection",
    description:
      "Diagnose realistic production failures from logs and query plans before seeing the cause. Prove how you recover affected data safely.",
    prompts: [
      {
        id: "mock-debug-cursor-crash",
        title: "Incident 1: Job Wrote Data, Crashed Before Cursor Commit, and Retried During Backfill",
        domain: "Pipelines / Idempotency",
        brief:
          "Finance reports that yesterday's revenue dashboard doubled between 02:15 and 02:40 UTC. The orchestration scheduler shows Attempt 1 failed at 02:18 with a metadata DB timeout; Attempt 2 succeeded at 02:26 while an analyst's ad-hoc 7-day backfill was running.",
        fixtureOrEvidence: `Illustrative incident evidence:
02:14:02 [Attempt 1] Wrote 420,118 rows to gold.daily_payments (APPEND) — committed Parquet files
02:18:11 [Attempt 1] ERROR: psycopg2.OperationalError updating ops.job_cursors (timeout)
02:19:00 [Backfill ] Started backfill window 2026-12-08..2026-12-14 targeting gold.daily_payments
02:21:05 [Attempt 2] Read stale cursor (2026-12-13), wrote 420,118 rows again (APPEND) -> SUCCESS`,
        expectedOrGoal:
          "Identify the split commit boundary between data sink and external cursor, distinguish duplicate writes from join fan-out, design an idempotency key + atomic partition replace / MERGE, write the reconciliation query, and prevent overlapping backfill races.",
        followUps: [
          {
            level: "L3",
            title: "Distinguishing observation",
            prompt:
              "Before touching production, what single query distinguishes duplicate batch appends from an upstream join fan-out?",
            modelAnswer:
              "Group by natural business key (payment_id, event_date) and inspect ingestion_run_id / _metadata.file_modification_time. If identical payment_ids appear across two distinct run_ids (Attempt 1 + Attempt 2 or Backfill) with identical amounts, it is duplicate batch ingestion; if multiple rows share a single run_id with multiplied line amounts, it is join fan-out.",
          },
          {
            level: "L4",
            title: "SQL job vs Streaming sink vs dbt incremental",
            prompt:
              "How does the durable fix differ across a warehouse SQL job, a Structured Streaming sink, and a dbt incremental model?",
            modelAnswer:
              "SQL warehouse job: wrap target MERGE/partition-swap and cursor update in one ACID transaction (or derive the high-water mark from the target table itself). Structured Streaming: use transactional Delta sink + checkpoint epoch idempotency (txnAppId/txnVersion) so replays skip already-committed micro-batches. dbt incremental: switch from append to merge or insert_overwrite on partition_by with unique_key + lock/concurrency queue preventing overlapping backfills.",
          },
        ],
        criteria: [
          {
            id: "crit-inc-timeline",
            label: "Identified the non-atomic boundary between sink write and cursor update + backfill overlap",
            level: "Basic",
            retryHref: "/cheat-sheet?id=inc-cursor-crash-duplicate-write",
            retryLabel: "Review Cursor-Crash Incident Runbook",
          },
          {
            id: "crit-inc-reconcile",
            label: "Wrote reconciliation query grouping by natural key + batch/run metadata before repairing data",
            level: "Strong",
            retryHref: "/dataops?tab=recovery",
            retryLabel: "Review DataOps Recovery Playbook",
          },
          {
            id: "crit-inc-engines",
            label: "Contrasted transactional fixes across SQL warehouse, Structured Streaming, and dbt incremental",
            level: "Architect",
            retryHref: "/code-practice?db=pyspark&id=pyspark-idempotent-txn-sink&mode=practice",
            retryLabel: "Practise Idempotent Delta Write Pattern",
          },
        ],
        sourceNote: "Documented production failure pattern across Airflow/dbt/Spark pipelines; log lines labeled illustrative.",
      },
      {
        id: "mock-debug-broadcast-oom",
        title: "Incident 2: 80 MB Dimension Table Causes 620 MB BroadcastExchange OOM",
        domain: "Spark / Query Plans",
        brief:
          "A team raised spark.sql.broadcastTimeout from 300s to 1200s after seeing broadcast failures on an 80 MB compressed Parquet dimension table. Now executors crash with Exit Code 137 during peak hours when 4 queries overlap.",
        fixtureOrEvidence: `Illustrative Spark UI / Plan evidence:
Parquet on disk: 80 MB (snappy compressed, 1.8M rows, 28 string columns)
Prior run Spark UI SQL tab: BroadcastExchange data size = 620 MB
Cluster: 4 concurrent queries per executor (16 GB executor memory, 4 cores)`,
        expectedOrGoal:
          "Explain storage vs deserialised in-memory hash table inflation, compute concurrent memory pressure (4 × 620 MB = 2.48 GB + driver collection), explain why timeout increases never cure OOM, and compare column-pruned/filtered broadcast against SortMergeJoin.",
        followUps: [
          {
            level: "L4",
            title: "What else must be measured before deciding?",
            prompt:
              "Before disabling broadcast globally, what four measurements determine whether filtered broadcast beats SortMergeJoin?",
            modelAnswer:
              "Measure: (1) projected column count & string cardinality after pruning unused columns, (2) post-predicate selectivity of the dimension, (3) driver heap headroom and concurrent query count per executor, and (4) fact table shuffle volume + skew distribution if switched to SortMergeJoin.",
          },
        ],
        criteria: [
          {
            id: "crit-bhj-inflate",
            label: "Distinguished 80 MB compressed Parquet bytes from 620 MB deserialised BroadcastExchange memory",
            level: "Basic",
            retryHref: "/architecture?card=arch-spec-0001",
            retryLabel: "Review Broadcast Decision Architecture",
          },
          {
            id: "crit-bhj-concurrent",
            label: "Calculated 4× concurrent query broadcast footprint and explained why timeout cannot fix OOM",
            level: "Strong",
            retryHref: "/concepts?view=mindmap&concept=spark-broadcast-hash-join",
            retryLabel: "Inspect Broadcast Hash Join in Concept Map",
          },
        ],
        sourceNote: "Grounded in Apache Spark SQL Performance Tuning documentation & community OOM threads.",
      },
    ],
  },
  {
    id: "design-60",
    type: "design",
    title: "60-Minute Architecture Defence",
    durationMinutes: 60,
    subtitle: "Sizing Math → Two Viable Designs → Mid-Interview Constraint Shock",
    description:
      "Defend a production architecture with explicit units, commit boundaries, failure recovery, and a mid-interview constraint change.",
    prompts: [
      {
        id: "mock-design-50k-cdc",
        title: "Design: 50,000 Events/s Order-State Lakehouse with 5× Peaks & 48-Hour Replay",
        domain: "Streaming & Lakehouse Architecture",
        brief:
          "Design the order-state platform for 50,000 events/s average at 800 bytes/event sustained for 24 hours, with 5× peak bursts, a 2-minute freshness target, delete tombstones, and a requirement to replay 48 hours of history without stalling live freshness.",
        fixtureOrEvidence: `Workload inputs:
Average rate: 50,000 events/s × 800 B = 40 MB/s (decimal)
Daily raw volume: 40 MB/s × 86,400 s = 3,456,000 MB = 3.456 TB/day
Peak 5× rate: 250,000 events/s × 800 B = 200 MB/s
48-hour replay volume: 6.912 TB raw alongside live 40–200 MB/s traffic`,
        expectedOrGoal:
          "Derive exact decimal throughput & daily volume, size partitions from measured per-partition consumer throughput (not guessed numbers), isolate hot orders, separate replay compute/topics from the live freshness lane, and defend commit + reconciliation boundaries.",
        followUps: [
          {
            level: "L4",
            title: "Constraint shock: One merchant generates 35% of all order events during a flash sale",
            prompt:
              "Partitioning Kafka and Spark strictly by merchant_id causes one consumer partition and one Spark task to lag 25 minutes behind the 2-minute SLA. What changes?",
            modelAnswer:
              "Key the stream by order_id (not merchant_id) so per-order ordering is preserved while distributing one merchant's flash sale across all partitions. If a single order_id itself is hot (e.g., giant omnibus cart), isolate hot keys via two-stage micro-batch pre-dedup before MERGE, and separate the 48-hour replay into an isolated backfill cluster/lane writing to a staging snapshot reconciled against live state.",
          },
        ],
        criteria: [
          {
            id: "crit-des-math",
            label: "Derived 40 MB/s avg, 3.456 TB/day raw, 200 MB/s peak and sized capacity from measured throughput instead of guessing partition counts",
            level: "Basic",
            retryHref: "/architecture?card=arch-cdc-50k-order-state",
            retryLabel: "Study Full 50k/s CDC Architecture",
          },
          {
            id: "crit-des-hotkey",
            label: "Handled hot keys/merchants and preserved per-order ordering without breaking the 2-minute freshness SLA",
            level: "Strong",
            retryHref: "/architecture?card=arch-spec-0003",
            retryLabel: "Review Hot-Key Sizing & Salting Design",
          },
          {
            id: "crit-des-replay",
            label: "Isolated 48-hour replay lane from live traffic and defined exact reconciliation + rollback criteria",
            level: "Architect",
            retryHref: "/architecture?card=arch-batch-to-stream-migration",
            retryLabel: "Review Batch-to-Stream Shadow & Cutover",
          },
        ],
        sourceNote: "Original worked architect sequence inspired by Meta Engineering's batch-to-streaming shadow/cutover methodology.",
      },
    ],
  },
];
