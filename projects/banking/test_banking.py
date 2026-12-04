import importlib.util
import sqlite3
import tempfile
import unittest
from pathlib import Path

source = Path(__file__).resolve().parents[2] / "public" / "academy-project" / "banking.py"
spec = importlib.util.spec_from_file_location("banking", source)
banking = importlib.util.module_from_spec(spec)
spec.loader.exec_module(banking)


class BankingMilestones(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        self.csv = self.folder / "fixture.csv"
        self.db = self.folder / "fixture.sqlite"

    def test_v00_reproducible_fixture_and_configurable_skew(self):
        second = self.folder / "second.csv"
        for path in (self.csv, second):
            banking.generate(path, rows=12, seed=7, skew=1, defects=False)
        self.assertEqual(self.csv.read_bytes(), second.read_bytes())
        events, rejected = banking.validate(self.csv)
        self.assertEqual({event[1] for event in events}, {"A001"})
        self.assertEqual(len(events), 12)
        self.assertEqual(rejected, [])

    def test_v01_accounts_for_every_row_in_each_currency(self):
        banking.generate(self.csv, rows=12, seed=7, skew=0, defects=True)
        events, rejected = banking.validate(self.csv)
        result = banking.report(events, rejected)
        self.assertEqual((result["accepted"], result["rejected"]), (12, 3))
        self.assertEqual(result["totals_minor"], {"GBP": 13982, "USD": 8306})
        self.assertEqual([item["reason"] for item in rejected],
                         ["duplicate_transaction", "invalid_amount", "invalid_timestamp"])

    def test_v01_invalid_row_does_not_consume_the_event_id(self):
        self.csv.write_text(",".join(banking.FIELDS) + "\n"
                            "T1,A001,2025-01-01T13:00:00Z,GBP,bad\n"
                            "T1,A001,2025-01-01T13:00:00+01:00,GBP,-240\n")
        events, rejected = banking.validate(self.csv)
        self.assertEqual(events, [("T1", "A001", "2025-01-01T12:00:00+00:00", "GBP", -240)])
        self.assertEqual(rejected, [{"line": 2, "reason": "invalid_amount"}])

    def test_v02_snapshot_replay_and_atomic_failure(self):
        banking.generate(self.csv, rows=12, seed=7, skew=0, defects=True)
        events, rejects = banking.validate(self.csv)
        expected = banking.report(events, rejects)["totals_minor"]
        self.assertEqual(banking.load_database(self.db, events), expected)
        self.assertEqual(banking.load_database(self.db, events), expected)
        bad_account = ("BAD", "A999", "2025-01-01T00:00:00+00:00", "GBP", 100)
        with self.assertRaises(sqlite3.IntegrityError):
            banking.load_database(self.db, [bad_account])
        connection = sqlite3.connect(self.db)
        try:
            self.assertEqual(connection.execute("SELECT COUNT(*) FROM transactions").fetchone(), (12,))
        finally:
            connection.close()
