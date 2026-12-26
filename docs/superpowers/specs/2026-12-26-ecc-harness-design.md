# ECC Agent Harness Design — `moderndataengineer`

**Date:** 2026-12-26
**Status:** Draft (awaiting approval)
**Target repo:** `/Users/santosh/Documents/antigravity/moderndataengineer` (`moderndataengineer.uk`)

## Intent & Why

`moderndataengineer` already has strong Git-level CI gates (`.githooks/pre-commit` with gitleaks + 2.5 MB size cap, `.githooks/pre-push` with `lint`, `typecheck`, `content:validate`, `vitest`, `check:no-pdfs`, and conditional Playwright E2E) plus 17 global domain skills in `~/.gemini/config/plugins/moderndataengineer-suite/`. However, the repo has no `.agents/` directory, so none of the ECC (`affaan-m/ECC`) runtime harness patterns fire during agent turns:

1. **No lifecycle hooks** to block dangerous commands/secret leaks or prevent PDFs landing in `public/` before a tool executes.
2. **No specialized subagents** scoped to this repo's exact architecture (Next.js 16.5 / OpenNext Cloudflare Workers / `src/data/json/` / WCAG / security).
3. **No continuous learning loop ("instincts")** to capture project-scoped lessons with confidence scores and feed high-confidence rules back into future sessions.
4. **No lean ECC workflow skills** for TDD loops, security scans, continuous learning, and pre-finish verification tailored to this repo's npm scripts.

## Goals, Non-Goals, and Anti-Goals

### Goals
- Replicate the core high-value patterns of `affaan-m/ECC` natively inside `moderndataengineer/.agents/` using Antigravity's documented customization contracts.
- Add `PreToolUse`, `PostToolUse`, `SessionStart`, and `Stop` hooks in `.agents/hooks.json` backed by fast, dependency-free Python 3 scripts (tested with `unittest` / `pytest`).
- Add 4 specialized subagents in `.agents/agents/`: `mde-reviewer`, `mde-security-auditor`, `mde-content-validator`, and `mde-build-repair`.
- Add a project-scoped **Instincts v2** store (`.agents/instincts/`) and CLI helper (`.agents/scripts/instincts.py`) with confidence scoring (`0.3`–`0.9`), JSON persistence, list/add/reinforce/promote/prune commands, and automatic injection of active instincts (`>= 0.7`) at `SessionStart`.
- Add 4 lean, repo-scoped workflow skills in `.agents/skills/`: `ecc-tdd-loop`, `ecc-security-scan`, `ecc-continuous-learning`, and `ecc-verify-gate`.
- Keep total hook latency under ~150 ms on the hot path and follow Antigravity's strict camelCase protojson stdout/stdin contract.

### Non-Goals
- Importing or mirroring all 72+ agents / 329+ skills from `affaan-m/ECC`.
- Modifying global `~/.gemini/config/plugins/moderndataengineer-suite/` or other ecosystem repos (`data-engineering-handbook`, `azure-databricks-project-blueprints`).
- Replacing `.githooks/pre-commit`, `.githooks/pre-push`, or GitHub Actions CI — hooks complement them earlier in the agent loop.
- Adding new npm runtime dependencies.

### Anti-Goals
- Duplicating skills already provided by `superpowers` or `moderndataengineer-suite`.
- Slow hooks that run full `npm run build` or `vitest` on every `PostToolUse` event.
- Silent hook failures that corrupt agent tool calls (all hooks emit valid JSON and exit `0` when allowing/warning, using explicit `"decision": "deny"` only for hard safety blocks).
- Writing ungrounded or fabricated instincts automatically without explicit confidence tracking.

## Constraints
- **Antigravity `hooks.json` contract** (verified against `agy-customizations/docs/hooks.md`):
  - Only `type: "command"` is supported; hooks run synchronously.
  - All stdin/stdout keys use **camelCase** protojson (`conversationId`, `toolCall`, `injectSteps`, `decision`, `reason`, `systemMessage`).
  - `PreToolUse` and `PostToolUse` require `matcher` + `hooks` groups.
  - `SessionStart` and `Stop` use flat handler arrays.
  - `PreToolUse` blocks by exiting `0` and outputting `{"decision": "deny", "reason": "..."}`.
  - Hook process `cwd` is the directory containing `hooks.json` (`.agents/`), while the agent's working directory is passed in stdin `cwd`.
- **Repo conventions**:
  - Never allow `--no-verify` on `git commit` or `git push`.
  - Never allow PDFs to be written into `public/` (must stay R2-backed, enforced by `npm run check:no-pdfs`).
  - Never print secret values in hook messages or logs.
  - Keep `.agents/scripts/` executable and self-contained (Python 3 stdlib only, no third-party pip packages required).

## Approaches Considered

1. **Approach 1 — Repo-scoped `.agents/` ECC Harness (Selected)**
   Everything lives inside `moderndataengineer/.agents/` and is version-controlled with the repo. Zero bloat for global config and unrelated projects. Can be copied/adapted to sibling repos later.
2. **Approach 2 — Extend `moderndataengineer-suite` Global Plugin**
   Applies automatically across all 3 ecosystem repos, but hooks would run in unrelated projects unless guarded by `cwd`, and the harness would not be versioned inside `moderndataengineer`.
3. **Approach 3 — Hybrid (Global `ecc-harness` plugin + repo `.agents/instincts/`)**
   Clean reuse across repos, but splits configuration across two locations (`~/.gemini/config/plugins/` and the repo).

## Design

### Directory Layout

```text
moderndataengineer/
└── .agents/
    ├── README.md                     # Quick guide to harness components & tests
    ├── hooks.json                    # Native Antigravity lifecycle hooks
    ├── agents/
    │   ├── mde-reviewer.md           # Fresh-eyes code & PR reviewer (Next.js/Workers/TS)
    │   ├── mde-security-auditor.md   # AgentShield-style security & secret/R2 auditor
    │   ├── mde-content-validator.md  # src/data/json/ schema, duplicate-ID & Mermaid checker
    │   └── mde-build-repair.md       # Diagnoses lint/tsc/vitest/OpenNext build failures
    ├── instincts/
    │   ├── store.json                # Project-scoped instincts store (confidence 0.3–0.9)
    │   └── seed.json                 # Curated baseline instincts derived from repo rules
    ├── scripts/
    │   ├── hook_session_start.py     # Injects repo harness summary + active instincts (>=0.7)
    │   ├── hook_pre_tool_use.py      # Safety gate (AgentShield-style)
    │   ├── hook_post_tool_use.py     # Lightweight post-edit check tracker
    │   ├── hook_stop.py              # One-shot verification gate reminder if edits are unverified
    │   └── instincts.py              # CLI: list, add, reinforce, decay, promote, export
    ├── skills/
    │   ├── ecc-tdd-loop/SKILL.md
    │   ├── ecc-security-scan/SKILL.md
    │   ├── ecc-continuous-learning/SKILL.md
    │   └── ecc-verify-gate/SKILL.md
    └── tests/
        └── test_harness.py           # stdlib unittest suite covering hooks + instincts CLI
```

### Component Details

#### 1. Lifecycle Hooks (`.agents/hooks.json`)
- **`SessionStart`** → `python3 ./scripts/hook_session_start.py`
  - Reads `.agents/instincts/store.json` (falls back to empty list if missing).
  - Emits `injectSteps` with a compact `systemMessage` listing: active harness gates, exact repo verification commands, and any instincts with `confidence >= 0.7` (capped at 10 highest-confidence entries to protect the context window).
- **`PreToolUse`** (`matcher: "run_command|write_file|edit_file"`) → `python3 ./scripts/hook_pre_tool_use.py`
  - For `run_command` (`CommandLine`):
    - **Deny**: `--no-verify` on `git commit`/`git push`; `rm -rf /` or `rm -rf .`; `git push --force` / `-f` to `main`/`master`; `git reset --hard` (suggest safe alternatives); `curl ... | sh` / `wget ... | bash`.
    - **Ask**: `npm run deploy*`, `wrangler deploy`, `opennextjs-cloudflare deploy`, `r2:sync:remote*`, `cf:purge-cache` (protects production Cloudflare Workers & R2).
  - For `write_file` / `edit_file` (`Path`, `Content`, `Replacement`):
    - **Deny**: writing `.pdf` files directly under `<repo>/public/`.
    - **Deny**: hardcoded secret patterns (`sk-live-`, `sk_live_`, `AKIA[0-9A-Z]{16}`, `ghp_[A-Za-z0-9]{36}`, private key headers `-----BEGIN .* PRIVATE KEY-----`) — error message names the pattern type, never echoes the secret value.
  - Otherwise emits `{"decision": "allow"}`.
- **`PostToolUse`** (`matcher: "write_file|edit_file"`) → `python3 ./scripts/hook_post_tool_use.py`
  - Records touched file categories (e.g., `json_content`, `ui_tsx`, `worker_or_config`, `tests`, `scripts`) into a per-conversation state file inside `artifactDirectoryPath/scratch/.mde_harness_state.json` (never pollutes the repo working tree).
  - If a `src/data/json/*.json` file was edited, performs a fast `json.loads()` syntax check (< 5 ms) and appends an informational warning if malformed.
  - Returns `{}` (does not overwrite tool output).
- **`Stop`** → `python3 ./scripts/hook_stop.py`
  - Checks `continuationActive`; if `true`, immediately returns `{}` to prevent loops.
  - Reads the per-conversation state file; if files under `src/data/json/` or `src/` were edited during the turn and `terminationReason == "NO_TOOL_CALL"`, emits **one** gentle `continue` decision listing the exact minimal verification command(s) needed (e.g. `npm run content:validate` for JSON edits, `npm run typecheck && npm run lint` for TS/TSX edits), then marks the reminder as sent for that state.
  - Note: Only triggers when the state file explicitly shows unverified code/content edits in this conversation, avoiding false positives on Q&A turns.

#### 2. Continuous Learning / Instincts v2 (`.agents/scripts/instincts.py`)
- Schema per instinct in `.agents/instincts/store.json`:
  ```json
  {
    "id": "kebab-case-id",
    "title": "Short imperative rule",
    "domain": "content|ui|workers|testing|security|git|workflow",
    "trigger": "When editing src/data/json/*.json",
    "action": "Run npm run content:validate and check unique kebab-case IDs.",
    "confidence": 0.7,
    "hits": 3,
    "scope": "project",
    "createdAt": "2026-12-26",
    "updatedAt": "2026-12-26"
  }
  ```
- Confidence clamped strictly to `[0.3, 0.9]`.
- Subcommands: `list [--min-confidence X]`, `add`, `reinforce <id>`, `weaken <id>`, `promote <id>` (marks ready for graduation into `rules/` or a skill), `prune [--below X]`, `inject [--limit 10]`.
- Atomic UTF-8 writes via temp file + `os.replace`.
- Seeded with 5 verified, repo-grounded instincts (e.g., `ArchitectureQuestion` uses `.question`/`.id` not `.title`; no PDFs in `public/`; quote Mermaid link labels with parentheses; run `content:validate` before push; deploy commands require confirmation).

#### 3. Specialized Subagents (`.agents/agents/*.md`)
Each uses Antigravity native subagent frontmatter (`name`, `description`, `subagent: true`, `mainAgent: false`, explicit `tools` list):
- **`mde-reviewer`**: Fresh-eyes review of staged/unstaged diffs for correctness, Next.js 16 Server/Client boundaries, React 19 patterns, Tailwind v4 / WCAG 2.2 AA, and YAGNI.
- **`mde-security-auditor`**: AgentShield-style review covering Clerk auth boundaries, Upstash rate-limiting, Cloudflare Worker bindings, secret leaks, `.gitleaks.toml`, R2 PDF exposure, and XSS/markdown rendering safety (`react-markdown`).
- **`mde-content-validator`**: Audits `src/data/json/` edits against `src/types/data.ts`, duplicate IDs, Mermaid syntax safety, and `npm run content:validate` / `content:shard` readiness.
- **`mde-build-repair`**: Diagnoses failing `lint`, `typecheck`, `vitest`, `playwright`, or `opennextjs-cloudflare build` runs using minimal root-cause fixes.

#### 4. Lean ECC Workflow Skills (`.agents/skills/*/SKILL.md`)
- `ecc-tdd-loop`: Red-Green-Refactor loop wired to `vitest` and `playwright` for `moderndataengineer`.
- `ecc-security-scan`: Pre-commit/PR security audit checklist invoking `gitleaks`, `check:no-pdfs`, and `mde-security-auditor`.
- `ecc-continuous-learning`: Protocol for capturing verified session corrections into `.agents/instincts/store.json` and promoting repeated patterns (`>= 0.85`).
- `ecc-verify-gate`: End-to-end verification sequence mirroring `.githooks/pre-push` before declaring work complete.

#### 5. Testing (`.agents/tests/test_harness.py`)
- Stdlib `unittest` suite testing:
  - `hook_pre_tool_use.py` denies `--no-verify`, `rm -rf .`, force-push to `main`, PDFs in `public/`, and hardcoded secrets (without echoing the secret); asks on deploy commands; allows safe commands/edits.
  - `hook_post_tool_use.py` records touched categories into a temp `artifactDirectoryPath` and emits valid JSON.
  - `hook_session_start.py` injects only instincts with `confidence >= 0.7`, capped at 10.
  - `hook_stop.py` respects `continuationActive: true` (no loop) and triggers once per unverified edit set.
  - `instincts.py` add/reinforce/weaken/clamp/promote/prune round-trip and atomic writes.

## Left to the Builder
- Exact regex refinements for secret detection (avoid false positives on test fixtures like `example-key` or `sk-test-placeholder`).
- Exact wording of skill bodies and subagent system prompts while keeping them concise and repo-accurate.
- Whether to add `.agents/tests/test_harness.py` execution to `.agents/README.md` without modifying `package.json` or `.githooks/pre-push` (preferred: keep root repo configs untouched in this change).
