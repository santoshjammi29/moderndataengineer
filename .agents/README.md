# `moderndataengineer` ECC Agent Harness (`.agents/`)

Repo-scoped adaptation of `affaan-m/ECC` patterns built natively for Antigravity:

- **`hooks.json`**:
  - `SessionStart` (`./scripts/hook_session_start.py`): injects active harness summary and top project instincts (`confidence >= 0.7`, max 10).
  - `PreToolUse` (`./scripts/hook_pre_tool_use.py`): blocks `--no-verify`, destructive `rm`/force-push/`reset --hard`, remote `curl|sh`, PDFs under `public/`, and hardcoded secrets; prompts (`ask`) on Cloudflare deploy, remote R2 sync, and cache purge commands.
  - `PostToolUse` (`./scripts/hook_post_tool_use.py`): tracks edited file categories in `artifactDirectoryPath/scratch/` and fast-checks JSON syntax on `src/data/json/*.json`.
  - `Stop` (`./scripts/hook_stop.py`): emits at most one verification reminder per edit batch when code/content changed; respects `continuationActive`.
- **`instincts/` + `scripts/instincts.py`**: Project-scoped Continuous Learning v2 store (`0.3`–`0.9` confidence, atomic UTF-8 writes).
- **`agents/`**: `mde-reviewer`, `mde-security-auditor`, `mde-content-validator`, `mde-build-repair`.
- **`skills/`**: `ecc-tdd-loop`, `ecc-security-scan`, `ecc-continuous-learning`, `ecc-verify-gate`.

## Run Harness Tests

```bash
python3 -m unittest discover -s .agents/tests -v
```
