"""Unit tests for the moderndataengineer .agents ECC harness (stdlib unittest)."""
import json
import os
import subprocess
import sys
import tempfile
import unittest

HARNESS_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS_DIR = os.path.join(HARNESS_DIR, "scripts")
sys.path.insert(0, SCRIPTS_DIR)

import hook_post_tool_use  # noqa: E402
import hook_pre_tool_use  # noqa: E402
import hook_session_start  # noqa: E402
import hook_stop  # noqa: E402
import instincts  # noqa: E402


class TestPreToolUseHook(unittest.TestCase):
    def test_denies_no_verify(self):
        res = hook_pre_tool_use.evaluate({
            "toolCall": {"name": "run_command", "args": {"CommandLine": "git push --no-verify origin main"}}
        })
        self.assertEqual(res["decision"], "deny")

    def test_denies_destructive_rm_and_force_push(self):
        self.assertEqual(
            hook_pre_tool_use.evaluate({"toolCall": {"name": "run_command", "args": {"CommandLine": "rm -rf /"}}})["decision"],
            "deny",
        )
        self.assertEqual(
            hook_pre_tool_use.evaluate({"toolCall": {"name": "run_command", "args": {"CommandLine": "git push -f origin main"}}})["decision"],
            "deny",
        )
        self.assertEqual(
            hook_pre_tool_use.evaluate({"toolCall": {"name": "run_command", "args": {"CommandLine": "git reset --hard HEAD~1"}}})["decision"],
            "deny",
        )

    def test_asks_on_deploy_and_remote_r2(self):
        for cmd in ["npm run deploy:cf", "wrangler deploy", "npm run r2:sync:remote", "npm run cf:purge-cache"]:
            res = hook_pre_tool_use.evaluate({"toolCall": {"name": "run_command", "args": {"CommandLine": cmd}}})
            self.assertEqual(res["decision"], "ask", f"Expected ask for {cmd}")

    def test_denies_public_pdf_and_secrets_without_echo(self):
        pdf_res = hook_pre_tool_use.evaluate({
            "toolCall": {"name": "write_file", "args": {"Path": "/repo/public/guide.pdf", "Content": "x"}}
        })
        self.assertEqual(pdf_res["decision"], "deny")

        fake_aws = "AKIA" + "1234567890ABCDEF"
        sec_res = hook_pre_tool_use.evaluate({
            "toolCall": {"name": "edit_file", "args": {"Path": "/repo/src/a.ts", "Replacement": f'const k = "{fake_aws}";'}}
        })
        self.assertEqual(sec_res["decision"], "deny")
        self.assertNotIn(fake_aws, sec_res["reason"])

    def test_allows_safe_operations(self):
        self.assertEqual(
            hook_pre_tool_use.evaluate({"toolCall": {"name": "run_command", "args": {"CommandLine": "npm test"}}})["decision"],
            "allow",
        )
        self.assertEqual(
            hook_pre_tool_use.evaluate({"toolCall": {"name": "write_file", "args": {"Path": "/repo/src/a.ts", "Content": "export const x = 1;"}}})["decision"],
            "allow",
        )


class TestSessionStartPostAndStopHooks(unittest.TestCase):
    def test_session_start_filters_and_caps(self):
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as tf:
            items = [{"id": f"i{n}", "title": f"T{n}", "action": "do it", "confidence": 0.8, "hits": n} for n in range(12)]
            items.append({"id": "low", "title": "Low", "action": "skip", "confidence": 0.5, "hits": 99})
            json.dump({"instincts": items}, tf)
            path = tf.name
        try:
            active = hook_session_start.load_active_instincts(path, min_conf=0.7, limit=10)
            self.assertEqual(len(active), 10)
            self.assertNotIn("low", [i["id"] for i in active])
        finally:
            os.unlink(path)

    def test_post_and_stop_one_shot_and_loop_guard(self):
        with tempfile.TemporaryDirectory() as tmp:
            bad_json = os.path.join(tmp, "src", "data", "json")
            os.makedirs(bad_json, exist_ok=True)
            json_path = os.path.join(bad_json, "sample.json")
            with open(json_path, "w", encoding="utf-8") as f:
                f.write("{invalid")

            hook_post_tool_use.handle({
                "conversationId": "c1",
                "artifactDirectoryPath": tmp,
                "toolCall": {"name": "edit_file", "args": {"Path": json_path}},
            })

            # Stop hook triggers once
            res1 = hook_stop.handle({
                "conversationId": "c1",
                "artifactDirectoryPath": tmp,
                "terminationReason": "NO_TOOL_CALL",
                "continuationActive": False,
            })
            self.assertEqual(res1.get("decision"), "continue")
            self.assertIn("content:validate", res1.get("reason", ""))

            # Second Stop call must NOT repeat
            res2 = hook_stop.handle({
                "conversationId": "c1",
                "artifactDirectoryPath": tmp,
                "terminationReason": "NO_TOOL_CALL",
                "continuationActive": False,
            })
            self.assertEqual(res2, {})

            # continuationActive: true must NEVER loop
            res3 = hook_stop.handle({
                "conversationId": "c1",
                "artifactDirectoryPath": tmp,
                "terminationReason": "NO_TOOL_CALL",
                "continuationActive": True,
            })
            self.assertEqual(res3, {})


class TestInstinctsCLI(unittest.TestCase):
    def test_lifecycle_add_reinforce_weaken_clamp_promote_prune(self):
        with tempfile.TemporaryDirectory() as tmp:
            store_path = os.path.join(tmp, "store.json")
            self.assertEqual(instincts.main([
                "--store", store_path, "add",
                "--id", "sample-rule", "--title", "Sample", "--domain", "testing",
                "--trigger", "When testing", "--action", "Run vitest", "--confidence", "0.85",
            ]), 0)
            self.assertEqual(instincts.main(["--store", store_path, "reinforce", "sample-rule", "--delta", "0.2"]), 0)
            data = instincts.load_store(store_path)
            self.assertEqual(data["instincts"][0]["confidence"], 0.9)  # clamped at 0.9
            self.assertEqual(data["instincts"][0]["hits"], 2)

            self.assertEqual(instincts.main(["--store", store_path, "promote", "sample-rule"]), 0)
            self.assertTrue(instincts.load_store(store_path)["instincts"][0]["promoted"])

            self.assertEqual(instincts.main(["--store", store_path, "weaken", "sample-rule", "--delta", "1.0"]), 0)
            self.assertEqual(instincts.load_store(store_path)["instincts"][0]["confidence"], 0.3)  # clamped at 0.3

            self.assertEqual(instincts.main(["--store", store_path, "prune", "--below", "0.35"]), 0)
            self.assertEqual(instincts.load_store(store_path)["instincts"], [])

    def test_hooks_json_is_valid(self):
        with open(os.path.join(HARNESS_DIR, "hooks.json"), "r", encoding="utf-8") as f:
            data = json.load(f)
        for key in ("ecc-session-start", "ecc-pre-tool-safety", "ecc-post-tool-track", "ecc-stop-verify"):
            self.assertIn(key, data)

    def test_hook_script_stdin_stdout_json(self):
        proc = subprocess.run(
            [sys.executable, os.path.join(SCRIPTS_DIR, "hook_pre_tool_use.py")],
            input=json.dumps({"toolCall": {"name": "run_command", "args": {"CommandLine": "ls"}}}),
            text=True,
            capture_output=True,
            check=True,
        )
        self.assertEqual(json.loads(proc.stdout), {"decision": "allow"})


if __name__ == "__main__":
    unittest.main()
