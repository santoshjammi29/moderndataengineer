export const snapshotIncident = {
  id: "incident:banking-snapshot-rejected",
  path: "/operate/incidents/banking-snapshot-rejected",
  title: "Banking snapshot rejected during publication",
  summary: "Investigate a failed snapshot replacement and verify that previously published data is intact.",
  reproduction: "python3 -m unittest discover -s projects/banking -p 'test_banking.py' -k snapshot -v",
  evidence: [
    "The starter snapshot has 12 transactions and reconciles to the local processor.",
    "The replacement attempts to load a transaction referencing account A999.",
    "SQLite emits an IntegrityError with FOREIGN KEY constraint failed.",
    "A new connection still reads 12 transactions after the exception.",
  ],
  questions: [
    "Which boundary rejected the batch?",
    "What evidence shows that readers still have the previous snapshot?",
    "How would symptoms differ if the database were locked or if foreign-key enforcement had been disabled?",
  ],
  cause: "The account key is missing from the accounts table. The loader replaces the snapshot inside an explicit transaction, so the failed insert rolls back the deletion as well.",
  remediation: "Check the producer account reference and load an authorized parent record before reprocessing a corrected event. Inspect reconciliation counts before reopening reporting. Keep the database constraint enabled.",
  prevention: "Compare input account keys with the authorized account dimension before publication, quarantine unknown keys and retain the database constraint as a final integrity gate.",
} as const;
