# 3-Repo Public Ecosystem Consolidation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Consolidate all learning & practice handbook repositories into one clean, public monorepo (`santoshjammi29/data-engineering-handbook`), make `santoshjammi29/moderndataengineer` public after full secret/reference audits, keep `santoshjammi29/SantoshJammiProfile` public and synced, and remove all 13 unnecessary GitHub repositories (including `codexcoderepo` and `.github`) with zero missing content.

**Architecture:** Build `/Users/santosh/Documents/antigravity/data-engineering-handbook` as a fresh-history public monorepo containing 5 top-level tracks (`databricks/`, `pyspark/`, `sql/`, `data-system-design/`, `dataops-cicd/`), one deduplicated root `assets/whiteboards/`, and one unified path-filtered CI workflow (inlining the shared `validate-handbook` action from `.github`). Verify zero missing files against all 11 source repos via an automated diff script, run full `gitleaks` secret scans on both `data-engineering-handbook` and `moderndataengineer` (full history), update all cross-repo links and scripts in `moderndataengineer` and `SantoshJammiProfile`, publish and verify green remote CI, and then remove the 13 unneeded GitHub repositories.

**Tech Stack:** Git, GitHub CLI (`gh`), Python 3 (`pytest`, `ruff`, `uv`), Node.js 22 / Next.js 16 / Vitest (`moderndataengineer`), Gitleaks, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-08-three-repo-consolidation-design.md`

## Global Constraints
- Final GitHub footprint MUST be strictly 3 **Public** repositories: `santoshjammi29/data-engineering-handbook`, `santoshjammi29/moderndataengineer`, `santoshjammi29/SantoshJammiProfile`.
- Zero content loss: 0 unique tracked files from any of the 5 active handbooks or 6 legacy GitHub repos may be missing from `data-engineering-handbook`.
- `codexcoderepo` MUST NOT be merged into any public repository; its remote GitHub repo is deleted (local folder retained as backup).
- Zero secrets/credentials in working tree or git history before flipping any repo to Public.
- No remote repository may be deleted until all 3 public repos are pushed, verified, and green on GitHub Actions.
- Shell search uses `grep -rn` or `git grep` (`rg` is unavailable in default PATH).

## Review Focus
- **Hidden/unmerged files in legacy sub-repos:** Any tracked file in `streaming-handbook`, `spark-experiments`, `security-handbook`, `dbt-handbook`, `data-engineering-interview-handbook`, or `azure-databricks-project-blueprints` missing from the 5 core handbooks must be caught and migrated before deletion (pinned by Task 1).
- **Broken relative whiteboard/markdown links after nesting under track folders:** Moving `assets/whiteboards/` to monorepo root requires rewriting `assets/whiteboards/` relative depth inside each track's Markdown files (pinned by Task 2).
- **Broken `.github` reusable workflow reference after deleting `santoshjammi29/.github`:** `moderndataengineer/.github/workflows/ci.yml` and `data-engineering-handbook/.github/workflows/ci.yml` must have zero remaining references to `santoshjammi29/.github` (pinned by Tasks 3 & 4).
- **Secrets or private tokens exposed when flipping `moderndataengineer` Public:** Full git-history `gitleaks` scan plus `.env` / `wrangler.jsonc` / hardcoded key audit must pass cleanly before `gh repo edit --visibility public` (pinned by Task 6).
- **Broken `SantoshJammiProfile` or `moderndataengineer.uk` links to deleted repos:** Every `santoshjammi29/<old-repo>` URL in `moderndataengineer` and `SantoshJammiProfile` must be rewritten to `santoshjammi29/data-engineering-handbook/tree/main/<track>` and verified with 0 stale references (pinned by Tasks 4 & 5).

---

### Task 1: Completeness Audit Across All 11 Source Learning Repositories

**Files:**
- Create: `/Users/santosh/.gemini/antigravity/brain/61356660-5211-4559-94cc-d9748b5ffbdb/scratch/audit_completeness.py`

**Interfaces:**
- Produces: JSON/text report listing any tracked files in the 6 legacy repos missing from their target folders inside the 5 core handbooks, and a complete manifest of all tracked files across the 5 core handbooks.

- [ ] **Step 1: Write `audit_completeness.py`**
  - Compare `git ls-files` in each of the 6 legacy repos (`streaming-handbook`, `spark-experiments`, `security-handbook`, `dbt-handbook`, `data-engineering-interview-handbook`, `azure-databricks-project-blueprints`) plus local `azure-cheat-sheet` and `enterprise-banking-risk-alm-lakehouse` against their mapped subfolder in the 5 core handbooks, ignoring boilerplate (`.github/`, `.gitignore`, `.gitleaks.toml`, `.pre-commit-config.yaml`, `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `README.md`, `assets/whiteboards/`).
  - Print any missing content files with their paths and byte sizes.

- [ ] **Step 2: Run the completeness audit**
  - Run: `python3 /Users/santosh/.gemini/antigravity/brain/61356660-5211-4559-94cc-d9748b5ffbdb/scratch/audit_completeness.py`
  - Expected: `MISSING CONTENT FILES: 0` (or if >0, record exact list of files to copy into the target track in Task 2).

---

### Task 2: Assemble `data-engineering-handbook` Monorepo & Deduplicate Whiteboards

**Files:**
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/` (full directory tree)
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/README.md`
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/LICENSE`
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/SECURITY.md`
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/CONTRIBUTING.md`
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/.gitignore`
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/.gitleaks.toml`
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/assets/whiteboards/`

**Interfaces:**
- Consumes: Completeness audit manifest from Task 1; tracked files from the 5 core handbooks (`databricks-handbook` → `databricks/`, `pyspark-handbook` → `pyspark/`, `sql-handbook` → `sql/`, `data-system-design-handbook` → `data-system-design/`, `dataops-cicd-handbook` → `dataops-cicd/`), plus any unique files flagged in Task 1.
- Produces: Clean working tree in `/Users/santosh/Documents/antigravity/data-engineering-handbook` with 100% of tracked content, deduplicated root `assets/whiteboards/`, and valid relative Markdown links.

- [ ] **Step 1: Copy tracked files from all 5 handbooks (and any Task 1 delta) into `data-engineering-handbook/`**
  - Use a deterministic Python script reading `git ls-files` from each source repo (skipping `.venv`, `__pycache__`, `.git`, per-repo `.github/workflows/`, and per-repo `assets/whiteboards/`).
  - Merge all `assets/whiteboards/*` (including canonical `.webp`s from `moderndataengineer/assets/whiteboards/` if newer) into `data-engineering-handbook/assets/whiteboards/`.
  - Copy root governance files (`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `.gitleaks.toml`) from `.github` / handbooks.

- [ ] **Step 2: Rewrite intra-track whiteboard & cross-repo links inside `data-engineering-handbook/`**
  - Rewrite relative `assets/whiteboards/` links inside `<track>/**/*.md` to match their new depth from monorepo root `assets/whiteboards/`.
  - Rewrite inter-handbook GitHub URLs (`https://github.com/santoshjammi29/<old-handbook>...`) to relative paths or `https://github.com/santoshjammi29/data-engineering-handbook/tree/main/<track>...`.

- [ ] **Step 3: Write root `README.md` indexing all 5 tracks and sub-tracks**
  - Include concise overview, track table, quickstart test commands, and link to `https://moderndataengineer.uk`.

- [ ] **Step 4: Verify zero missing files & zero broken relative links**
  - Re-run completeness verification against `data-engineering-handbook/` confirming 0 missing content files.
  - Run a Python relative-link checker across all `*.md` files in `data-engineering-handbook/` verifying 0 broken local links to `assets/whiteboards/` or sibling docs.

---

### Task 3: Configure Unified CI, Security Workflow & Local Tests in `data-engineering-handbook`

**Files:**
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/.github/actions/validate-handbook/action.yml` (and supporting scripts from `.github/actions/validate-handbook/`)
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/.github/workflows/ci.yml`
- Create: `/Users/santosh/Documents/antigravity/data-engineering-handbook/.github/workflows/security.yml`

**Interfaces:**
- Consumes: `.github/actions/validate-handbook` from `/Users/santosh/Documents/antigravity/.github/`.
- Produces: Self-contained CI & security workflows with zero references to `santoshjammi29/.github`.

- [ ] **Step 1: Inline `validate-handbook` composite action**
  - Copy `/Users/santosh/Documents/antigravity/.github/actions/validate-handbook/` into `data-engineering-handbook/.github/actions/validate-handbook/`.

- [ ] **Step 2: Create unified path-filtered `.github/workflows/ci.yml` and `.github/workflows/security.yml`**
  - `ci.yml`: `concurrency` (`cancel-in-progress: true`), `timeout-minutes: 15`, Ruff lint + per-track test jobs (`databricks`, `pyspark`, `sql`, `data-system-design`, `dataops-cicd`) using `dorny/paths-filter` or unified lightweight checks.
  - `security.yml`: `workflow_dispatch` + monthly schedule (`0 6 1 * *`), `gitleaks` scan.

- [ ] **Step 3: Validate YAML syntax & run track test suites locally**
  - Run: `ruby -ryaml -e 'Dir[".github/workflows/*.yml"].each { |f| YAML.load_file(f); puts "OK #{f}" }'` inside `data-engineering-handbook`.
  - Run `ruff check --select E,F,W,B,UP --ignore E501 .` and existing Python test scripts across tracks; verify exit code 0.
  - Verify `grep -rn "santoshjammi29/\.github" .github/` returns 0 matches.

- [ ] **Step 4: Initialize clean git repository and create initial commit**
  - `git init -b main && git add . && git commit -m "feat: initialize unified public data-engineering-handbook monorepo"`

---

### Task 4: Update `moderndataengineer` References, CI & Ecosystem Scripts

**Files:**
- Create: `/Users/santosh/Documents/antigravity/moderndataengineer/.github/actions/validate-handbook/` (inlined from `.github`)
- Modify: `/Users/santosh/Documents/antigravity/moderndataengineer/.github/workflows/ci.yml`
- Modify: `/Users/santosh/Documents/antigravity/moderndataengineer/scripts/portfolio_paths.py`
- Modify: `/Users/santosh/Documents/antigravity/moderndataengineer/scripts/verify_ecosystem_ci.py`
- Modify: `/Users/santosh/Documents/antigravity/moderndataengineer/scripts/apply_repo_best_practices.py`, `build_whiteboards_docs_and_assets.py`, `commit_and_push_all.py`, `generate_topics_directories.py`, `syndicate_ecosystem.py`, `update_collapsible_topics_and_roadmaps.py`
- Modify: `/Users/santosh/Documents/antigravity/moderndataengineer/src/config/platform.config.ts`, `src/data/diagrams.ts`, `src/data/json/data_paths.json`, `src/lib/github-visual-assets.ts`, `src/app/layout.tsx`, `src/__tests__/features.webp-diagram-theme.test.tsx`

**Interfaces:**
- Consumes: Final track paths in `santoshjammi29/data-engineering-handbook` (`databricks`, `pyspark`, `sql`, `data-system-design`, `dataops-cicd` and their sub-tracks).
- Produces: Zero references to deleted `santoshjammi29/*` repos or `santoshjammi29/.github` across `moderndataengineer`.

- [ ] **Step 1: Inline `validate-handbook` into `moderndataengineer` and remove `santoshjammi29/.github` call from `ci.yml`**
  - Replace `uses: santoshjammi29/.github/.github/workflows/handbook-ci.yml@...` with a local `validate` job calling `./.github/actions/validate-handbook`.

- [ ] **Step 2: Update `scripts/portfolio_paths.py`, `scripts/verify_ecosystem_ci.py`, and remaining ecosystem scripts**
  - Point all track paths to `data-engineering-handbook/<track>` (and sub-tracks under `data-engineering-handbook/...`).

- [ ] **Step 3: Update all `src/` URLs & tests referencing old `santoshjammi29/*` repos**
  - Rewrite every old handbook repo URL in `src/` to `https://github.com/santoshjammi29/data-engineering-handbook/tree/main/<track>...`.

- [ ] **Step 4: Run full `moderndataengineer` verification gates**
  - Run: `grep -rn "santoshjammi29/\(\.github\|databricks-handbook\|pyspark-handbook\|sql-handbook\|data-system-design-handbook\|dataops-cicd-handbook\|dbt-handbook\|streaming-handbook\|security-handbook\|spark-experiments\|azure-cheat-sheet\|azure-databricks-project-blueprints\|data-engineering-interview-handbook\|enterprise-banking-risk-alm-lakehouse\)" src/ scripts/ .github/` → Expected: 0 matches.
  - Run: `npm run typecheck && npm run content:validate && npm test` → Expected: all pass.
  - Run: `python3 scripts/verify_ecosystem_ci.py` → Expected: exit code 0.

- [ ] **Step 5: Commit changes in `moderndataengineer`**
  - `git add -A && git commit -m "refactor: consolidate ecosystem references to data-engineering-handbook and inline handbook CI"`

---

### Task 5: Update `SantoshJammiProfile` References

**Files:**
- Modify: `/Users/santosh/Documents/antigravity/SantoshJammiProfile/content/profile.json`
- Modify: `/Users/santosh/Documents/antigravity/SantoshJammiProfile/SECURITY.md` (if referencing old repos)
- Rebuild: `/Users/santosh/Documents/antigravity/SantoshJammiProfile/dist/` (via repo's build command)

**Interfaces:**
- Consumes: Final 3 public repo URLs.
- Produces: Updated profile site with zero links to deleted GitHub repos.

- [ ] **Step 1: Inspect and update `content/profile.json` and `SECURITY.md`**
  - Replace any links to deleted handbook repos with `https://github.com/santoshjammi29/data-engineering-handbook` (or track paths).

- [ ] **Step 2: Rebuild & verify**
  - Run the repo's build/test command (check `package.json` / `Makefile`), verify 0 stale repo links, and commit.

---

### Task 6: Secret & Security Audit Before Going Public

**Files:**
- Inspect: `/Users/santosh/Documents/antigravity/data-engineering-handbook`
- Inspect: `/Users/santosh/Documents/antigravity/moderndataengineer` (full git history + `wrangler.jsonc` + env templates)

- [ ] **Step 1: Run `gitleaks` across `data-engineering-handbook` and full history of `moderndataengineer`**
  - Run: `gitleaks git --redact --verbose .` in both repos (install/use local binary if present, or verify via `gitleaks detect`).
  - Expected: `no leaks found`.

- [ ] **Step 2: Verify no tracked `.env`, private keys, or sensitive tokens exist**
  - Run: `git ls-files | grep -iE '\.env($|\.)|\.pem$|\.key$|credentials|secret'` in both repos.
  - Expected: 0 sensitive tracked files (only `.env.example` if any).

---

### Task 7: Publish Public Repos & Verify Green Remote CI

**Files:**
- Remote GitHub repos: `santoshjammi29/data-engineering-handbook`, `santoshjammi29/moderndataengineer`, `santoshjammi29/SantoshJammiProfile`

- [ ] **Step 1: Create `santoshjammi29/data-engineering-handbook` as Public and push `main`**
  - Run: `gh repo create santoshjammi29/data-engineering-handbook --public --source=/Users/santosh/Documents/antigravity/data-engineering-handbook --remote=origin --push`

- [ ] **Step 2: Flip `santoshjammi29/moderndataengineer` to Public and push `main`**
  - Run: `gh repo edit santoshjammi29/moderndataengineer --visibility public --accept-visibility-change-consequences`
  - Run: `git -C /Users/santosh/Documents/antigravity/moderndataengineer push origin main`
  - Push `SantoshJammiProfile` if updated.

- [ ] **Step 3: Verify GitHub Actions pass on all 3 public repos**
  - Run: `gh run list --repo santoshjammi29/data-engineering-handbook --limit 3` and `gh run list --repo santoshjammi29/moderndataengineer --limit 3`
  - Expected: CI runs succeed (and consume 0 private minutes).

---

### Task 8: Remove the 13 Unnecessary GitHub Repositories & Update Suite Rules

**Files:**
- Delete on GitHub (13 repos):
  - `databricks-handbook`, `pyspark-handbook`, `sql-handbook`, `data-system-design-handbook`, `dataops-cicd-handbook`
  - `streaming-handbook`, `spark-experiments`, `security-handbook`, `dbt-handbook`, `data-engineering-interview-handbook`, `azure-databricks-project-blueprints`
  - `.github`, `codexcoderepo`
- Modify: `/Users/santosh/.gemini/config/plugins/moderndataengineer-suite/rules/AGENTS.md` (update ecosystem table to reflect the 3 public repos)

- [ ] **Step 1: Refresh `gh` auth with `delete_repo` scope (or prompt user if interactive auth needed)**
  - Run: `gh auth refresh -h github.com -s delete_repo`

- [ ] **Step 2: Delete the 13 unnecessary GitHub repos**
  - Run `gh repo delete santoshjammi29/<repo> --yes` for each of the 13 repos.

- [ ] **Step 3: Verify final GitHub account state**
  - Run: `gh repo list santoshjammi29 --limit 100 --json name,visibility`
  - Expected: Exactly 3 repositories, all `PUBLIC`: `data-engineering-handbook`, `moderndataengineer`, `SantoshJammiProfile`.

- [ ] **Step 4: Update `moderndataengineer-suite` `AGENTS.md` ecosystem table**
  - Reflect the 3-repo architecture and local paths so future sessions stay in sync.
