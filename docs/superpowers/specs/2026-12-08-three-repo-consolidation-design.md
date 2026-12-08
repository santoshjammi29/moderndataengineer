# 3-Repo Public Ecosystem Consolidation Design

**Date:** 2026-12-08  
**Owner:** `santoshjammi29`  
**Status:** Approved (2026-12-08)

---

## 1. Intent & Why

Consolidate the 15-repository GitHub footprint down to **3 public repositories**:
1. **`santoshjammi29/data-engineering-handbook`** *(new — learning & practice monorepo)*
2. **`santoshjammi29/moderndataengineer`** *(existing `charming-fermi` — website)*
3. **`santoshjammi29/SantoshJammiProfile`** *(existing — public profile)*

**Why:**
* Eliminate multi-repo maintenance overhead and duplicated CI/security workflows.
* Stay strictly within GitHub's free tier: making all 3 repositories **Public** unlocks unlimited free GitHub Actions minutes (eliminating the 2,000 min/month private cap).
* Provide a single, clean, navigable public learning & practice repository with zero missing content.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
* **Zero content loss:** Every tracked file across all 5 active handbooks (`databricks-handbook`, `pyspark-handbook`, `sql-handbook`, `data-system-design-handbook`, `dataops-cicd-handbook`) and all 6 remaining legacy GitHub repos (`streaming-handbook`, `spark-experiments`, `security-handbook`, `dbt-handbook`, `data-engineering-interview-handbook`, `azure-databricks-project-blueprints`) is verified present in `data-engineering-handbook` before any old repo is deleted.
* **Safe public exposure:** Run full secret/PII scanning (`gitleaks`, `.env` / credential / private-key audit) on both `data-engineering-handbook` and `moderndataengineer` (including full git history of `moderndataengineer`) before setting either to Public.
* **Zero broken CI or links:**
  * Inline `santoshjammi29/.github/.github/workflows/handbook-ci.yml` into `moderndataengineer` and `data-engineering-handbook` before removing `.github`.
  * Update all ~144 `santoshjammi29/*` URL/path references across `charming-fermi` (`src/`, `scripts/portfolio_paths.py`, `scripts/verify_ecosystem_ci.py`, whiteboard sync scripts) to point to `santoshjammi29/data-engineering-handbook`.
* **Clean GitHub footprint:** Delete all unnecessary old GitHub repositories once verification passes, leaving only the 3 target public repos.

### Non-Goals
* Rewriting handbook curricula, notebooks, or Next.js UI features.
* Publishing private marketing/monetization playbooks (`codexcoderepo`) to public GitHub.

### Anti-Goals (Failure Conditions)
* Deleting any remote GitHub repo before a local backup archive exists and file-level completeness verification passes.
* Flipping a repo to Public with secrets, `.env` files, or private tokens in working tree or git history.
* Breaking `moderndataengineer.uk` builds, `npm test`, `npm run content:validate`, or `verify_ecosystem_ci.py`.

---

## 3. Approaches Considered

### Approach A — Fresh, Clean Public Monorepo *(Selected)*
* Initialize `data-engineering-handbook` with a clean initial commit containing all 5 consolidated handbooks under top-level track directories, after automated completeness verification against all 11 source repos and a full `gitleaks` scan.
* **Trade-offs:** Eliminates risk of exposing old private commit history or oversized blobs; fast, lightweight `.git`. Does not carry over per-file `git blame` history (local backup archives of old repos are kept on disk until deleted manually).

### Approach B — History-Preserving Merge (`git subtree` / `git filter-repo`) *(Rejected)*
* Merge all 5 repos with full commit history.
* **Trade-offs:** Preserves `git blame`, but produces a large `.git` history and increases risk of accidentally exposing historical private commits or secrets when going Public.

---

## 4. Target Architecture & Layout

### Final 3 GitHub Repositories (all Public)

| Repo | Local Path | Role |
| :--- | :--- | :--- |
| `santoshjammi29/data-engineering-handbook` | `/Users/santosh/Documents/antigravity/data-engineering-handbook` | Unified learning & practice monorepo |
| `santoshjammi29/moderndataengineer` | `/Users/santosh/Documents/antigravity/charming-fermi` | Next.js 16 + Cloudflare Workers website |
| `santoshjammi29/SantoshJammiProfile` | `/Users/santosh/Documents/antigravity/SantoshJammiProfile` | Personal profile & portfolio |

### `data-engineering-handbook` Directory Structure *(My call — confirm if you want tweaks)*

```text
data-engineering-handbook/
├── README.md                        # Master index linking all 5 tracks + sub-tracks
├── LICENSE
├── SECURITY.md
├── CONTRIBUTING.md
├── .gitleaks.toml
├── .github/workflows/
│   ├── ci.yml                       # Single path-filtered CI covering all 5 tracks
│   └── security.yml                 # Monthly + workflow_dispatch gitleaks & audit
├── assets/whiteboards/              # Single deduplicated root whiteboard folder
├── databricks/                      # from databricks-handbook (incl. azure-reference, projects/blueprints, projects/banking-risk)
├── pyspark/                         # from pyspark-handbook (incl. experiments)
├── sql/                             # from sql-handbook (incl. dbt)
├── data-system-design/              # from data-system-design-handbook (incl. streaming, interview-preparation)
└── dataops-cicd/                    # from dataops-cicd-handbook (incl. security)
```

---

## 5. Handling Special / Extra Repos *(Calls Made — Please Review)*

1. **Monorepo name:** `data-engineering-handbook` (local folder `/Users/santosh/Documents/antigravity/data-engineering-handbook`).
2. **`.github` repo:** Inline `handbook-ci.yml` into `moderndataengineer` and `data-engineering-handbook`, copy `CONTRIBUTING.md`/`SECURITY.md` into the monorepo, then delete `santoshjammi29/.github` from GitHub.
3. **`codexcoderepo` (Private growth/monetization hub):** Excluded from the public monorepo and scheduled for removal from GitHub (keep local folder at `/Users/santosh/Documents/antigravity/codexcoderepo` as backup).
4. **Whiteboards:** Deduplicate into one root `data-engineering-handbook/assets/whiteboards/` and rewrite intra-track relative whiteboard links so GitHub renders every diagram cleanly.
5. **Local backups before deletion:** Keep local folders (or a tarball backup) untouched until all 3 public repos are live, verified, and green on GitHub Actions.
6. **GitHub deletion permissions:** Current `gh` CLI token lacks `delete_repo` scope (`gist`, `read:org`, `repo`, `workflow`). At the deletion phase, either run `gh auth refresh -h github.com -s delete_repo` or delete the listed repos in GitHub UI.

---

## 6. Verification Gates Before Flipping Public & Deleting Old Repos

1. **Completeness audit script:** Automated diff confirming 0 unique tracked files exist in any of the 6 legacy repos (`streaming-handbook`, `spark-experiments`, `security-handbook`, `dbt-handbook`, `data-engineering-interview-handbook`, `azure-databricks-project-blueprints`) or 5 core handbooks that are missing from `data-engineering-handbook` (excluding `.git`, `.venv`, build caches, and duplicated CI boilerplate).
2. **Secret & PII scan:** Clean `gitleaks` pass on `data-engineering-handbook` working tree and full git history of `moderndataengineer`, plus manual check of `wrangler.jsonc` / config files for any non-public secrets.
3. **Relative link & test audit:**
   * All track test suites pass inside `data-engineering-handbook`.
   * In `charming-fermi`: `npm run typecheck`, `npm run content:validate`, `npm test`, and updated `python3 scripts/verify_ecosystem_ci.py` all pass.
4. **Remote CI green:** Push `data-engineering-handbook` (Public) and updated `moderndataengineer` (Public) and verify GitHub Actions pass on both.
5. **Final cleanup:** Delete all 13 unnecessary GitHub repos (5 core handbooks + 6 legacy sub-repos + `.github` + `codexcoderepo`), leaving strictly the 3 public repos.

---

## 7. Left to the Implementation Plan

* Exact file-copy & link-rewriting scripts for each track and `assets/whiteboards/`.
* Exact `ci.yml` path filters and Python/uv environment setup per track inside `data-engineering-handbook`.
* Exact updates to `charming-fermi/src/`, `scripts/portfolio_paths.py`, `scripts/verify_ecosystem_ci.py`, and `moderndataengineer-suite` plugin rules.
