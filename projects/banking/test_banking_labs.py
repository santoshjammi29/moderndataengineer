import json
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from contextlib import closing
from pathlib import Path

source = Path(__file__).resolve().parents[2] / "public" / "academy-project" / "banking_labs.py"


class BankingLabs(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)

    def run_lab(self, version, *options, expected_status=0):
        result = subprocess.run(
            [sys.executable, "-B", str(source), version, "--workdir", str(self.folder / version), *options],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(result.returncode, expected_status, result.stderr)
        return json.loads(result.stdout) if expected_status == 0 else result.stderr

    def test_v03_snapshot_receipt_failure_replays_once(self):
        failed = self.run_lab("v03", "--fail", expected_status=1)
        self.assertIn("before receipt", failed)
        snapshots = list((self.folder / "v03").glob("snapshot-*.sqlite"))
        self.assertEqual(len(snapshots), 1)
        self.assertFalse((self.folder / "v03" / "receipts.sqlite").exists())
        committed = self.run_lab("v03")
        repeated = self.run_lab("v03")
        self.assertEqual(committed["event"], "batch_committed")
        self.assertEqual(repeated["event"], "batch_replayed")
        self.assertEqual(committed["sha256"], repeated["sha256"])
        self.assertEqual(repeated["totals_minor"], {"GBP": 13982, "USD": 8306})
        with closing(sqlite3.connect(self.folder / "v03" / "receipts.sqlite")) as connection:
            self.assertEqual(connection.execute("SELECT snapshot FROM receipts").fetchall(), [(snapshots[0].name,)])

    def test_v07_layer_outputs_and_v08_duplicate_cdc(self):
        layers = self.run_lab("v07")
        workdir = self.folder / "v07"
        self.assertEqual(layers["accepted"], 12)
        self.assertEqual(layers["rejected"], 3)
        self.assertEqual((workdir / "bronze.csv").read_bytes(), (workdir / "transactions.csv").read_bytes())
        self.assertEqual(len((workdir / "silver.jsonl").read_text().splitlines()), 12)
        changes = self.run_lab("v08")
        self.assertEqual(changes, self.run_lab("v08"))
        self.assertEqual([item[:2] for item in changes["history"]], [[1, 2], [2, 3], [3, None]])

    def test_v09_orchestration(self):
        result = self.run_lab("v09")
        self.assertEqual(result["attempts"], ["failed_before_receipt", "batch_committed"])
        self.assertEqual(result["backfill"], "batch_replayed")

    def test_v12_and_v13_release_and_policy_gates(self):
        security = self.run_lab("v12")
        self.assertEqual(security["outsider"], "denied")
        self.assertTrue(all(set(row) == {"currency", "total_minor"} for row in security["analyst"]))
        self.assertEqual(self.run_lab("v13")["rollback"], "release-v1.json")

    def test_v14_to_v18_reliability_and_architecture_evidence(self):
        self.assertEqual(self.run_lab("v14")["budget_burn"], 50)
        self.assertEqual(self.run_lab("v15")["workers"], 8)
        self.assertEqual(self.run_lab("v16")["restored_rows"], 12)
        self.assertEqual(self.run_lab("v17")["top_citations"]["outsider"], [])
        self.assertEqual(self.run_lab("v18")["scenario_selection"], "warm standby")
