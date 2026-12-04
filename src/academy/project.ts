import { additionalBankingLabs, type BankingLab } from "./project-labs";

const milestones = [
  ["Environment and fixtures", "Create deterministic transaction data on a local development machine."],
  ["Python transaction processor", "Validate records, quarantine defects and reconcile currency totals."],
  ["Relational banking database", "Enforce account relationships and reconcile a transactional SQLite snapshot."],
  ["Reusable Python ETL", "Separate ingestion, transformation, retries and checkpoints."],
  ["Spark batch processing", "Compare distributed transformations with the local baseline."],
  ["Spark SQL analytics", "Reconcile equivalent SQL and DataFrame results."],
  ["Delta Lake persistence", "Add transactional storage, history and schema enforcement."],
  ["Medallion architecture", "Define and test raw, conformed and serving-layer invariants."],
  ["Incremental processing and CDC", "Replay ordered changes and verify idempotent merges."],
  ["Automated ingestion and orchestration", "Schedule monitoring, backfills and recovery."],
  ["Streaming fraud events", "Use event-time windows and control retained state."],
  ["Performance engineering", "Measure skew, shuffle and file-layout interventions."],
  ["Security and governance", "Exercise least privilege and verify data lineage."],
  ["DataOps and infrastructure automation", "Promote reproducible releases across environments."],
  ["Production reliability", "Measure freshness and rehearse incident recovery."],
  ["Enterprise scale and FinOps", "Evaluate concurrency, isolation, capacity and unit cost."],
  ["Disaster recovery and modernization", "Rehearse cutover, recovery and rollback."],
  ["Governed AI data products", "Evaluate access-aware retrieval and data governance."],
  ["Principal architect capstone", "Defend an architecture against evidence and quantified requirements."],
] as const;

export const projectVersions = milestones.map(([title, summary], index) => ({
  slug: `v${String(index).padStart(2, "0")}`,
  title,
  summary,
}));

const generate = "python3 banking.py generate transactions.csv --rows 12 --seed 7";
const inject = `${generate} --defects`;
const process = "python3 banking.py process transactions.csv";
const load = "python3 banking.py load transactions.csv banking.sqlite";

export const runnableVersions = new Map<string, BankingLab>([
  ["v00", {
    command: `python3 -m venv .venv\nsource .venv/bin/activate\n${generate}`,
    stakeholder: "The onboarding lead needs a fixture that behaves consistently on every learner's machine.",
    change: "A single-file CLI and seed-controlled CSV generator establish the local project.",
    architecture: "Configuration → Python generator → synthetic transaction CSV",
    acceptance: "Generate 12 transactions twice with the same parameters. Compare the files byte for byte.",
    expected: "The CSV has a header and 12 transaction rows. Two runs with seed 7 produce identical bytes.",
    injection: "Generate a second file with --skew 1 and confirm every transaction references A001.",
    troubleshooting: "Use a writable directory. Confirm Python is at least 3.9 and both runs pass the same arguments.",
    decision: "Use only the standard library so local onboarding requires no packages or accounts.",
    scale: "Generation writes a row at a time. The CLI bounds rows at one million.",
    assessment: "Explain how you would make a colleague's fixture match yours and show the command.",
    extension: "Compare key frequencies for --skew 0, --skew 0.5 and --skew 1.",
  }],
  ["v01", {
    command: `${inject}\n${process}`,
    stakeholder: "The reconciliation analyst needs a daily totals report and an auditable rejection list.",
    change: "The CSV fixture now feeds a validator, event-ID deduplicator and currency report.",
    architecture: "Synthetic CSV → parse and validate → accepted totals + rejection reasons",
    acceptance: "Reconcile 15 input rows to 12 accepted and 3 rejected. Verify that each reported currency total includes accepted records only.",
    expected: "Accepted 12. Rejected 3. GBP 13982 and USD 8306 in minor units.",
    injection: "Use --defects to append a duplicate, an invalid amount and a timestamp without an offset. Expect one rejection for each.",
    troubleshooting: "A changed header stops the batch. Match the documented column order and keep the file UTF-8.",
    decision: "Validate before deduplicating and keep minor units as integers. Convert event times to UTC and aggregate currencies independently.",
    scale: "Validation retains accepted records, rejected row metadata and seen IDs in memory. Measure memory before raising the row limit.",
    assessment: "Add an invalid row with an unused ID followed by a valid row with the same ID. Explain and verify the result.",
    extension: "Add a negative transfer and confirm that it reduces only the total for its own currency.",
  }],
  ["v02", {
    command: `${inject}\n${process}\n${load}`,
    stakeholder: "The reporting team needs a constrained transaction snapshot and a check that the database agrees with the file processor.",
    change: "Accepted events load into SQLite accounts and transactions tables inside one transaction.",
    architecture: "Validated events → SQLite accounts and transactions → SQL grouping → reconciliation",
    acceptance: "Reconcile SQL totals against the Python totals. Replay the snapshot and prove that a failing replacement leaves the previous snapshot intact.",
    expected: "The database has 12 transactions and 20 synthetic accounts. Its grouped totals exactly match V01.",
    injection: "The repository test attempts to load an event for A999 and verifies that the existing 12-row snapshot is preserved.",
    troubleshooting: "Use a separate lab database. SQLite can reject writes when another process holds a lock.",
    decision: "Replace the teaching snapshot transactionally. The later CDC milestone will need event-level ordering and an incremental contract.",
    scale: "This version rewrites the snapshot for every load. Benchmark a larger local fixture before exploring incremental processing.",
    assessment: "Explain why the foreign key must be enabled on the loading connection and demonstrate the rollback test.",
    extension: "Join the two tables and produce daily per-account totals grouped by event date and currency.",
  }],
  ...additionalBankingLabs,
]);

export const bankingSource = "/academy-project/banking.py";
export const bankingLabsSource = "/academy-project/banking_labs.py";
