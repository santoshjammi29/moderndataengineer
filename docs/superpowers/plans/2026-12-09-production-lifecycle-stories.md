# End-to-End Production Lifecycle Chronicles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `production-chronicles/` sub-track inside `data-engineering-handbook` containing one unified enterprise platform spine (`00`), seven exhaustive 9-part production lifecycle chapters (`01`–`07` covering ADF, SSMS/T-SQL, Databricks [Spark/PySpark/Spark SQL/Python], Azure DevOps YAML, Power BI, Microsoft Fabric, and Azure Synapse), a master index (`README.md`), automated structural/Mermaid/link validation tests, and root hub/CI wiring.

**Architecture:** Author a deterministic Python stdlib validation harness (`scripts/run_tests.py` + `tests/test_chronicles.py`) first so every document must satisfy the exact 9-section chapter contract, contain concrete fenced code/YAML/SQL artifacts, keep Mermaid diagrams CI-safe, and maintain zero broken relative links. Then author the unified platform spine (`00`) and each modular chapter (`01`–`07`) against that shared architecture, finishing by wiring `production-chronicles/` into `data-engineering-handbook`'s root navigation and GitHub Actions CI.

**Tech Stack:** Markdown, Mermaid, Python 3.11+ (stdlib `unittest`/`pathlib`/`re` test runner + `ruff`), T-SQL, PySpark, Spark SQL, Azure DevOps YAML, Bicep/CLI, DAX/TMDL, Power BI `.pbip`, Microsoft Fabric, Azure Synapse, Azure Data Factory.

**Spec:** [2026-12-09-production-lifecycle-stories-design.md](../specs/2026-12-09-production-lifecycle-stories-design.md)

## Global Constraints

- Target repository ONLY: `/Users/santosh/Documents/antigravity/data-engineering-handbook` (Phase B `moderndataengineer` & `SantoshJammiProfile` updates are explicitly out of scope).
- Canonical location: `/Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles/` (zero duplicate Markdown copies in `moderndataengineer/docs/` or existing sub-tracks).
- Whiteboard invariant: NEVER create an `assets/whiteboards/` directory inside `production-chronicles/`; link only to existing canonical whiteboards in `../assets/whiteboards/*.webp`.
- Mermaid safety rules across every file: quote edge labels containing parentheses (`-->|"Label (text)"|`), never put raw `<`, `>`, or `<=` inside Mermaid labels (use words or `&lt;` / `&gt;`), never put semicolons in `sequenceDiagram` notes, and escape literal `$` as `\$` in Markdown prose/Mermaid (never inside backticks).
- Mandatory 9-section heading contract for Chapters `01`–`07` (exact H2 headings):
  1. `## Interview Story Framing (60-Second & 3-Minute Walkthroughs)`
  2. `## Stage 1 — Provisioning & Configuration`
  3. `## Stage 2 — Development & Core Engineering Patterns`
  4. `## Stage 3 — Testing & Quality Verification`
  5. `## Stage 4 — CI/CD & Production Deployment`
  6. `## Stage 5 — Security & Governance Hardening`
  7. `## Stage 6 — Performance, Scale & FinOps Tuning`
  8. `## Stage 7 — Production SEV-1 War Story (Incident & Recovery)`
  9. `## Stage 8 — Best Practices Checklist & Tough Interview Follow-Up Traps`
- Framing honesty: All metrics/incidents are framed clearly as the **FinScale Reference Architecture** baseline (not fabricated personal employment claims).
- Python lint gate: `ruff check --select E,F,W,B,UP --ignore E501 .` must pass with 0 errors.

## Review Focus

1. **Mermaid syntax breakage on GitHub/Next.js renderers:** Unquoted `-->|Label (x)|`, raw `<`/`>`/`<=` in node labels, semicolons in `sequenceDiagram` notes, or unescaped `$` outside code fences silently breaks diagram rendering — pinned by `test_mermaid_safety` in Task 1.
2. **Broken relative links to `../assets/whiteboards/*.webp` or cross-track docs:** Wrong relative depth (`assets/whiteboards/...` instead of `../assets/whiteboards/...`) or referencing non-existent filenames breaks GitHub navigation and `verify_ecosystem_ci.py` — pinned by `test_relative_links_resolve` in Task 1.
3. **Accidental duplicate `assets/whiteboards/` inside `production-chronicles/`:** Violates the ecosystem single-whiteboard-folder invariant — pinned by `test_no_duplicate_whiteboards_dir` in Task 1.
4. **Shallow or inconsistent chapter structure (missing sections or missing real code/YAML/SQL):** A chapter that skips `Testing`, `Security`, `SEV-1 War Story`, or omits copy-ready code fails the core interview/handbook goal — pinned by `test_chapter_required_sections_and_artifacts` in Task 1.
5. **Cross-tool seam omissions or leaked secret patterns:** Missing handoff contracts between tools (e.g., ADF → Databricks, DevOps YAML → multi-artifact deploy, T-SQL/SSMS → Fabric/Power BI) or accidental real-looking secret prefixes (`ghp_`, `AKIA`, hardcoded connection strings with keys) — pinned by `test_cross_tool_seams_and_no_secrets` in Task 1.

---

## File Structure Map

| File (under `/Users/santosh/Documents/antigravity/data-engineering-handbook/`) | Responsibility | Task |
| :--- | :--- | :--- |
| `production-chronicles/scripts/run_tests.py` | Stdlib test runner matching monorepo CI convention | Task 1 |
| `production-chronicles/tests/test_chronicles.py` | Enforces 9-section contract, code density, Mermaid safety, links, seams, no duplicate whiteboards, no secret patterns | Task 1 |
| `production-chronicles/README.md` | Master index, FinScale reading guide, cross-tool seam matrix, interview drill strategy | Task 1 |
| `production-chronicles/00_platform_spine_and_architecture.md` | Unified FinScale Enterprise Data Platform architecture, Mermaid data/control/CI flows, SLAs, FinOps baselines | Task 2 |
| `production-chronicles/01_adf_production_story.md` | ADF full 9-part production lifecycle story | Task 3 |
| `production-chronicles/02_ssms_tsql_production_story.md` | SSMS & T-SQL full 9-part production lifecycle story | Task 4 |
| `production-chronicles/03_databricks_spark_python_story.md` | Databricks (Spark, PySpark, Spark SQL, Python) full 9-part production lifecycle story | Task 5 |
| `production-chronicles/04_devops_yaml_cicd_story.md` | Azure DevOps YAML (CI/CD & DevSecOps) full 9-part production lifecycle story | Task 6 |
| `production-chronicles/05_powerbi_production_story.md` | Power BI (M, DAX, TMDL, `.pbip`, XMLA) full 9-part production lifecycle story | Task 7 |
| `production-chronicles/06_microsoft_fabric_production_story.md` | Microsoft Fabric (OneLake, Direct Lake, CU FinOps, `fabric-cicd`) full 9-part production lifecycle story | Task 8 |
| `production-chronicles/07_azure_synapse_production_story.md` | Azure Synapse Analytics (Dedicated/Serverless SQL, Spark, migration) full 9-part production lifecycle story | Task 9 |
| `README.md`, `INTERVIEW_AND_ARCHITECTURE_TALKING_POINTS.md`, `.github/workflows/ci.yml` | Root handbook navigation, talking-points cross-link, and CI runner integration | Task 10 |

---

### Task 1: Validation Test Suite & Sub-Track Master Index

**Files:**
- Create: `production-chronicles/scripts/run_tests.py`
- Create: `production-chronicles/tests/test_chronicles.py`
- Create: `production-chronicles/README.md`

**Interfaces:**
- Produces: `EXPECTED_CHAPTERS: tuple[str, ...]` (`01_adf_production_story.md` through `07_azure_synapse_production_story.md`), `REQUIRED_CHAPTER_HEADINGS: tuple[str, ...]` (the 9 exact H2 headings), and CLI runner `python3 scripts/run_tests.py` exiting `0` when all present files pass or `1` when any required file, heading, Mermaid rule, or relative link fails.

- [ ] **Step 1: Write `production-chronicles/tests/test_chronicles.py` covering all 5 Review Focus failure modes**

Implement pure-stdlib test functions (`test_required_files_exist`, `test_no_duplicate_whiteboards_dir`, `test_chapter_required_sections_and_artifacts`, `test_mermaid_safety`, `test_relative_links_resolve`, `test_cross_tool_seams_and_no_secrets`):
- `test_required_files_exist(base_dir)`: asserts `README.md`, `00_platform_spine_and_architecture.md`, and all 7 `EXPECTED_CHAPTERS` exist and are non-empty (`>= 1500` chars each for `00`–`07`).
- `test_no_duplicate_whiteboards_dir(base_dir)`: asserts `not (base_dir / "assets" / "whiteboards").exists()`.
- `test_chapter_required_sections_and_artifacts(base_dir)`: for every file in `EXPECTED_CHAPTERS`, asserts all 9 `REQUIRED_CHAPTER_HEADINGS` appear in order, at least 4 fenced code blocks exist (` ``` `), both `Bad` and `Good` pattern markers appear in Stage 2, and at least 6 numbered/bold interview trap questions appear in Stage 8.
- `test_mermaid_safety(base_dir)`: extracts all ` ```mermaid ... ``` ` blocks across all `.md` files in `base_dir` and fails on: (a) edge labels `-->|...|` containing `(` or `)` without surrounding `"..."`, (b) raw `<`, `>`, or `<=` inside node labels (outside `-->`, `<--`, `<->`, `-.->`, `==>`, `&lt;`, `&gt;`), (c) `;` inside `Note ...` lines of `sequenceDiagram` blocks, and (d) unescaped multi-dollar math collisions outside code fences/inline code (using regex parity check).
- `test_relative_links_resolve(base_dir)`: strips fenced code blocks, finds all `[label](target)` Markdown links excluding `http://`, `https://`, `mailto:`, and `#` anchors, strips `#fragment`, and asserts `(md_file.parent / target_path).exists()` resolves inside `data-engineering-handbook`.
- `test_cross_tool_seams_and_no_secrets(base_dir)`: asserts `00_platform_spine_and_architecture.md` references all 7 chapters (`01_`–`07_`) and asserts no file matches common secret patterns (`AKIA[0-9A-Z]{16}`, `ghp_[A-Za-z0-9]{20,}`, `AccountKey=[A-Za-z0-9+/=]{20,}` outside obvious `<REDACTED>`/`${...}` placeholders).

- [ ] **Step 2: Write `production-chronicles/scripts/run_tests.py`**

Follow the exact runner pattern of `databricks/azure-reference/scripts/run_tests.py`: discover `test_*` functions in `tests.test_chronicles`, pass `BASE_DIR`, print `✔`/`✖` counts, exit `1` on any failure, `0` on pass.

- [ ] **Step 3: Run `python3 scripts/run_tests.py` to confirm expected TDD failure (files `00`–`07` not yet created)**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: FAIL on `test_required_files_exist` (missing `README.md`, `00`–`07`).

- [ ] **Step 4: Write `production-chronicles/README.md`**

Include:
- Purpose & positioning relative to [INTERVIEW_AND_ARCHITECTURE_TALKING_POINTS.md](https://github.com/santoshjammi29/data-engineering-handbook/blob/main/INTERVIEW_AND_ARCHITECTURE_TALKING_POINTS.md) (90 Q&As = rapid recall; Production Chronicles = end-to-end operational lifecycle narratives).
- Directory table linking `00_platform_spine_and_architecture.md` and `01`–`07`.
- **Cross-Tool Seam Matrix** showing how each tool hands off data, triggers, schemas, and CI/CD artifacts to its neighbors (e.g., `SSMS/T-SQL` -> `ADF` -> `Databricks` -> `Fabric OneLake` -> `Power BI`, `Synapse` migration/coexistence, `DevOps YAML` deploying all 6).
- **Interview Prep Drill Modes** (30-min System Walk, Deep-Dive Single-Stack Grill, `SEV-1` Incident Defense).
- Relative links to canonical whiteboards in `../assets/whiteboards/` (e.g., `adf_hybrid_architecture.webp`, `databricks_medallion_architecture.webp`, `fabric_onelake_architecture.webp`, `powerbi_direct_lake_vertipaq.webp`, `enterprise_devsecops_scanner_pipeline.webp`, `sql_server_query_engine_optimization.webp`).

- [ ] **Step 5: Run `ruff` and `run_tests.py` on Task 1 code**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook && ruff check --select E,F,W,B,UP --ignore E501 production-chronicles/)`
Expected: `All checks passed!` (and `run_tests.py` passes `test_no_duplicate_whiteboards_dir`, `test_mermaid_safety`, `test_relative_links_resolve` while still failing only on the unwritten `00`–`07` files).

- [ ] **Step 6: Commit Task 1**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/scripts/run_tests.py production-chronicles/tests/test_chronicles.py production-chronicles/README.md
git commit -m "feat(chronicles): add test harness and master index for production chronicles"
```

---

### Task 2: Unified Platform Spine (`00_platform_spine_and_architecture.md`)

**Files:**
- Create: `production-chronicles/00_platform_spine_and_architecture.md`

**Interfaces:**
- Consumes: Canonical whiteboards in `../assets/whiteboards/`.
- Produces: Shared **FinScale Enterprise Data Platform** naming, SLA baselines, environment topology (`dev`/`uat`/`prod`), Managed Identity/WIF pattern, and cross-references to all 7 chapters (`01_adf_production_story.md` .. `07_azure_synapse_production_story.md`) consumed by Chapters `01`–`07`.

- [ ] **Step 1: Author `production-chronicles/00_platform_spine_and_architecture.md`**

Include:
1. **Business & Technical Context (FinScale Enterprise Data Platform):** Multi-source financial/payments & ledger platform migrating from on-prem/IaaS SQL Server (`SSMS`/`T-SQL`) and legacy `Azure Synapse` Dedicated SQL Pools into an `ADF`-orchestrated `Azure Databricks` Medallion Lakehouse (`Unity Catalog`, `Delta Lake 3.2+`) and `Microsoft Fabric` (`OneLake` + `Direct Lake` + `Power BI`), deployed end-to-end by `Azure DevOps YAML` + OIDC Workload Identity Federation.
2. **End-to-End Architecture Diagram (Mermaid `flowchart LR`):** Follow all Mermaid safety rules; show Ingestion (`SQL Server / On-Prem SHIR`, `SaaS APIs`) → `ADF` → `ADLS Gen2 / Unity Catalog` (`Bronze/Silver/Gold`) → `Databricks (PySpark/Spark SQL)` → `Fabric OneLake Shortcuts` → `Power BI Direct Lake`, with `Azure Synapse` legacy coexistence/cutover path and `Azure DevOps YAML` CI/CD control plane.
3. **CI/CD & Zero-Trust Sequence Diagram (Mermaid `sequenceDiagram`):** Show PR validation → DevSecOps gates → OIDC WIF token exchange → `UAT` approval → `PROD` deploy (with zero semicolons in notes).
4. **Environment Topology, Naming & FinOps/SLA Targets Table:** `DEV` / `UAT` / `PROD` isolation boundaries, RPO/RTO targets, latency SLOs, and cost guardrails.
5. **Cross-Tool Seam Contracts:** Explicit table defining the exact handoff contract between every pair of tools (ADF -> Databricks job params, SSMS/T-SQL -> ADF watermark/CDC, Databricks Delta -> Fabric OneLake shortcut/V-Order, Fabric -> Power BI Direct Lake framing, DevOps YAML -> Bicep/DacPac/DABs/`.pbip`/`fabric-cicd`).
6. **Chapter Navigation Links:** Direct relative links to all 7 chapters (`01`–`07`) and canonical whiteboards (`../assets/whiteboards/...`).

- [ ] **Step 2: Verify `00` passes spine, Mermaid, and link checks**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: `test_mermaid_safety`, `test_relative_links_resolve`, `test_cross_tool_seams_and_no_secrets` PASS; only unwritten `01`–`07` fail `test_required_files_exist`.

- [ ] **Step 3: Commit Task 2**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/00_platform_spine_and_architecture.md
git commit -m "docs(chronicles): add unified FinScale platform spine and architecture"
```

---

### Task 3: Chapter 01 — Azure Data Factory (`01_adf_production_story.md`)

**Files:**
- Create: `production-chronicles/01_adf_production_story.md`

**Interfaces:**
- Consumes: FinScale architecture and naming from `00_platform_spine_and_architecture.md`, `../assets/whiteboards/adf_hybrid_architecture.webp`.
- Produces: Complete 9-section ADF lifecycle story matching `REQUIRED_CHAPTER_HEADINGS`.

- [ ] **Step 1: Author `production-chronicles/01_adf_production_story.md` covering all 9 required H2 sections**

Must include concrete technical depth and artifacts:
- **Framing:** 60s + 3m interview pitches (metadata-driven ingestion from 40+ SQL Server/API tables via SHIR + Managed VNet IR into ADLS Gen2/Databricks).
- **Stage 1 (Config):** Bicep/CLI provisioning (`az datafactory create`), Managed VNet IR + Private Endpoints (`managedPrivateEndpoint`) vs Self-Hosted IR (HA 2-node Windows VMSS/on-prem nodes, TLS 1.2+, outbound 443), Git integration (`main` collaboration branch + `adf_publish` vs npm build), Key Vault Linked Service.
- **Stage 2 (Dev):** Metadata-driven control table (`WatermarkTable` in Azure SQL) + `Lookup` → `ForEach` (batchCount tuning) → `Copy` + `DatabricksNotebook`/`DatabricksJob` activity; dynamic `@concat`/`@pipeline().parameters` expressions; **Bad vs. Good** (hardcoded 50 Copy pipelines + Mapping Data Flows on trivial loads vs single parameterized metadata pipeline + Databricks/PySpark transform).
- **Stage 3 (Testing):** Pre-PR validation with `@microsoft/azure-data-factory-utilities` (`npm run build validate`), integration test harness in `DEV` with synthetic watermark rows, asserting idempotent re-runs (`run_id` / `window_start`–`window_end` slice).
- **Stage 4 (CI/CD Prod):** Azure DevOps YAML using `ADFUtilities` ARM template export (`ARMTemplateForFactory.json` + `ARMTemplateParametersForFactory.json`), stopping/restarting triggers via PowerShell `PrePostDeploymentScript.ps1`, environment approval gates, parameter overrides per `UAT`/`PROD`, rollback via previous build artifact + trigger state restore.
- **Stage 5 (Security):** System-assigned Managed Identity (`Storage Blob Data Contributor`, `Key Vault Secrets User`), zero stored connection strings, Private Link + Managed VNet Data Exfiltration protection, RBAC least privilege (`Data Factory Contributor` disabled in `PROD`), diagnostic logs to Log Analytics.
- **Stage 6 (Performance & FinOps):** DIU (`auto` vs explicit `4`–`32`), `parallelCopies`, staged copy vs direct copy, binary vs Parquet compression, avoiding expensive Mapping Data Flow cluster startup tax (`TTL` vs moving heavy transforms to Databricks/SQL), SHIR CPU/memory throttling & `concurrentJobsLimit`.
- **Stage 7 (`SEV-1` War Story):** SHIR OOM + concurrency saturation during month-end backfill causing `Copy` timeouts & cascading SLA breach; triage via Monitor / SHIR PerfMon / Event Viewer -> root cause (`ForEach` `isSequential: false` unbounded `batchCount: 50` hitting 1 SHIR node with `16GB` RAM + large `Lookup` > `4MB`/5000 rows limit) -> fix (enable `batchCount: 10`, add HA 2nd SHIR node, raise `MaxConcurrentJobs`, replace `Lookup` > 5000 rows with partitioned batch cursor) -> guardrail.
- **Stage 8 (Checklist & Interview Traps):** 7 tough follow-up questions (e.g., `4MB`/`5000`-row `Lookup` cap, `adf_publish` vs npm build, `Tumbling Window` vs `Schedule` trigger backfill, SHIR vs Managed VNet IR, Mapping Data Flows vs Databricks cost, `PrePostDeploymentScript` orphaned triggers, handling dynamic schema drift).

- [ ] **Step 2: Run validation tests on Task 3**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: All structural, Mermaid, link, and artifact assertions pass for `01_adf_production_story.md`.

- [ ] **Step 3: Commit Task 3**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/01_adf_production_story.md
git commit -m "docs(chronicles): add chapter 01 ADF production lifecycle story"
```

---

### Task 4: Chapter 02 — SSMS & T-SQL (`02_ssms_tsql_production_story.md`)

**Files:**
- Create: `production-chronicles/02_ssms_tsql_production_story.md`

**Interfaces:**
- Consumes: `00_platform_spine_and_architecture.md`, `../assets/whiteboards/sql_server_query_engine_optimization.webp`.
- Produces: Complete 9-section SSMS & T-SQL lifecycle story matching `REQUIRED_CHAPTER_HEADINGS`.

- [ ] **Step 1: Author `production-chronicles/02_ssms_tsql_production_story.md` covering all 9 required H2 sections**

Must include concrete technical depth and artifacts:
- **Framing:** 60s + 3m interview pitches (legacy OLTP/ODS SQL Server + Azure SQL serving tier: tuning multi-hundred-million-row T-SQL workloads, Query Store triage, DacPac CI/CD, zero-downtime migrations).
- **Stage 1 (Config):** SSMS diagnostic setup (`Actual Execution Plan` `Ctrl+M`, `SET STATISTICS IO, TIME ON`, Live Query Statistics, Extended Events `xe_session` for deadlocks/long queries, Query Store `OPERATION_MODE = READ_WRITE`, `MAX_STORAGE_SIZE_MB`, `QUERY_CAPTURE_MODE = AUTO`), Database Project (`.sqlproj` / SSDT) + `sqlcmd` / Azure Data Studio / SSMS 20+ configuration, `MAXDOP` & `Cost Threshold for Parallelism` (`50`), `tempdb` multi-file layout.
- **Stage 2 (Dev):** Set-based T-SQL patterns: window functions (`ROW_NUMBER`, `SUM() OVER (ROWS BETWEEN ...)`), `TRY...CATCH` with `XACT_ABORT ON` & explicit transaction handling, `MERGE` concurrency traps (`HOLDLOCK` vs `UPDATE`/`INSERT` pattern), `#temp` table vs `@table` variable cardinality, `CROSS APPLY` top-N-per-group; **Bad vs. Good** (RBAR cursor / non-sargable `YEAR(txn_date) = 2026` / `NOLOCK` dirty reads vs sargable range predicate + `#temp` stats + `READ_COMMITTED_SNAPSHOT`).
- **Stage 3 (Testing):** `tSQLt` unit tests (`AssertEqualsTable`, `FakeTable`), `SqlPackage /Action:Script` drift diff verification, execution plan regression checks (`SET STATISTICS IO` logical reads baseline), negative concurrency/deadlock tests.
- **Stage 4 (CI/CD Prod):** SSDT `.sqlproj` build → `.dacpac` artifact → Azure DevOps YAML `SqlAzureDacpacDeployment` / `SqlPackage /Action:Publish` with `GenerateSmartDefaults=False`, `DropObjectsNotInSource=False`, pre/post-deployment idempotent scripts, **Expand-and-Contract** zero-downtime schema migration (why you never roll back a `.dacpac` by redeploying an older `.dacpac`—forward-fix scripts instead).
- **Stage 5 (Security):** Entra ID authentication (`Contained Database Users`), Managed Identity for ADF/apps, Dynamic Data Masking (`MASKED WITH (FUNCTION = 'partial(...)')`), Row-Level Security (`CREATE SECURITY POLICY`), Always Encrypted with Azure Key Vault CMK, strict parameterized `sp_executesql` (SQL injection defense), least-privilege schema separation (`etl_writer`, `bi_reader`, `db_owner` banned in prod).
- **Stage 6 (Performance & FinOps):** SARGability, covering non-clustered indexes (`INCLUDE` columns), Filtered Indexes, Clustered Columnstore Index (CCI) for analytical fact tables, Parameter Sniffing diagnosis & fixes (Query Store plan forcing, `OPTION (RECOMPILE)` for skewed params vs `OPTIMIZE FOR UNKNOWN`), `tempdb` spill diagnosis (`Hash Warning`/`Sort Warning`), `READ_COMMITTED_SNAPSHOT` (RCSI) eliminating reader-writer blocking.
- **Stage 7 (`SEV-1` War Story):** Sudden 10x CPU & timeout storm on Monday morning ledger reconciliation (`sp_reconcile_daily_settlements`) -> triage via `sys.dm_exec_requests`, `sp_WhoIsActive`, Query Store `Top Resource Consuming Queries` -> root cause (Parameter Sniffing: weekend empty-client run cached nested-loop + key-lookup plan reused for high-volume institutional client causing 40M logical reads + `tempdb` spill) -> immediate mitigation (Query Store force last-known-good hash-join plan / `sp_recompile`) -> permanent fix (split high-skew branch + covering index + Query Store regression alert) -> guardrail.
- **Stage 8 (Checklist & Interview Traps):** 7 tough follow-up questions (`#temp` vs `@table` variable vs CTE, `ROWS` vs `RANGE` default window frame bug, `MERGE` race condition, `NOLOCK` phantom/skipped rows, why old `.dacpac` rollback destroys data, Clustered vs Non-Clustered vs CCI, `Parameter Sniffing` vs stale stats).

- [ ] **Step 2: Run validation tests on Task 4**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: All structural, Mermaid, link, and artifact assertions pass for `02_ssms_tsql_production_story.md`.

- [ ] **Step 3: Commit Task 4**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/02_ssms_tsql_production_story.md
git commit -m "docs(chronicles): add chapter 02 SSMS and T-SQL production lifecycle story"
```

---

### Task 5: Chapter 03 — Databricks: Spark, PySpark, Spark SQL & Python (`03_databricks_spark_python_story.md`)

**Files:**
- Create: `production-chronicles/03_databricks_spark_python_story.md`

**Interfaces:**
- Consumes: `00_platform_spine_and_architecture.md`, `../assets/whiteboards/databricks_medallion_architecture.webp`, `../assets/whiteboards/spark_aqe_architecture_diagram.webp`, `../assets/whiteboards/databricks_dabs_devops_pipeline.webp`.
- Produces: Complete 9-section Databricks/Spark/PySpark/Spark SQL/Python lifecycle story matching `REQUIRED_CHAPTER_HEADINGS`.

- [ ] **Step 1: Author `production-chronicles/03_databricks_spark_python_story.md` covering all 9 required H2 sections**

Must include concrete technical depth across **all four** requested facets (`Spark`, `PySpark`, `Spark SQL`, `Python`) and artifacts:
- **Framing:** 60s + 3m interview pitches (Medallion Bronze→Silver→Gold Lakehouse processing TB/day with Unity Catalog, Delta Lake 3.2+, Photon, DABs).
- **Stage 1 (Config):** Unity Catalog metastore, 3-level namespace (`finscale_dev`/`uat`/`prod`.`bronze`/`silver`/`gold`), External Locations + Storage Credentials (Access Connector Managed Identity), Cluster Policies (enforcing Photon, runtime LTS 15.4+, Spot/On-Demand driver rule, auto-termination `15` min), Databricks Serverless Jobs vs Job Compute, `databricks.yml` DABs scaffold & Python `pyproject.toml` wheel structure.
- **Stage 2 (Dev):** Modular Python package + PySpark DataFrame transformations + Spark SQL `MERGE INTO` + Delta Lake (`Liquid Clustering` `CLUSTER BY`, `Deletion Vectors`, `Change Data Feed`, `Auto Loader` `cloudFiles`), Lakeflow Declarative Pipelines (DLT) vs Workflows (`Spark` + `Python` tasks), Spark SQL (`QUALIFY`, `LATERAL VIEW` / `EXPLODE`, Higher-Order Functions `TRANSFORM`/`FILTER`, `DECIMAL(18,4)` banking precision); **Bad vs. Good** (Python row-at-a-time `@udf` + `.collect()` on driver + `repartition(1)` vs native Catalyst/Spark SQL expressions + Pandas/Arrow vectorized UDF + `maxRecordsPerFile` / Liquid Clustering).
- **Stage 3 (Testing):** Local `pytest` with `SparkSession` fixture + `chispa` (`assert_df_equality`), `ruff` + `mypy --strict`, `databricks bundle validate`, DLT/pipeline data-quality expectations (`EXPECT ... ON VIOLATION DROP ROW / FAIL UPDATE`) + Write-Audit-Publish (WAP) quarantine table verification.
- **Stage 4 (CI/CD Prod):** Databricks Asset Bundles (`databricks.yml` with `dev`/`staging`/`prod` targets, `run_as` Service Principal, OIDC WIF auth in Azure DevOps YAML), building Python `.whl` once (`Build Once, Promote Everywhere`), `databricks bundle deploy -t prod`, schema evolution guardrails (`mergeSchema` controlled vs strict contract), safe rollback via Delta `RESTORE TABLE ... TO VERSION AS OF` + immutable bundle tag redeploy.
- **Stage 5 (Security):** Unity Catalog RBAC (`GRANT USE CATALOG/SCHEMA`, `SELECT`), Row-Level Security (`ROW FILTER`) & Column Masking (`MASK` functions), Private Link (Front-end + Back-end), Customer-Managed Keys (CMK) for managed & workspace storage, Secret Scopes backed by Azure Key Vault, defending Python pipelines against Pickle RCE / dependency confusion (private feed + pinned hashes) / Spark SQL injection (parameterized `spark.sql(..., args=...)`).
- **Stage 6 (Performance & FinOps):** Catalyst Optimizer + `df.explain("formatted")`, AQE (`spark.sql.adaptive.enabled`, skew join split, dynamic shuffle partition coalesce, sort-merge → broadcast runtime conversion), Photon vectorization, `OPTIMIZE` & `VACUUM` (`RETAIN 168 HOURS` + GDPR purge via `REORG TABLE ... APPLY (PURGE)`), handling Small Files (`autoOptimize`), Join decision hierarchy (`BroadcastHashJoin` < `10MB`/`100MB` vs `ShuffleHashJoin` vs `SortMergeJoin`), job compute vs all-purpose cluster DBU cost savings (~40–60% lower DBU rate).
- **Stage 7 (`SEV-1` War Story):** Nightly Silver-to-Gold settlement enrichment job fails with `ExecutorLostFailure (Exit Code 137 / SIGKILL)` + Driver OOM retries -> triage via Spark UI (`Stages` / `Executors` / `SQL / DataFrame` tab + Ganglia/Driver logs) -> root cause (1. `broadcast(dim_merchant)` grew past `6GB` after backfill, crashing Driver; 2. Skewed `NULL`/`"UNKNOWN"` merchant key concentrated 78% of shuffle bytes into 1 executor task causing memory->disk spill and cgroup OOM kill) -> immediate fix (remove explicit broadcast hint / set `autoBroadcastJoinThreshold` safely, filter/salt null keys, enable AQE skew join + scale memory-optimized worker) -> permanent guardrail (pre-join cardinality assertion + cluster policy memory alert + DBU budget alert).
- **Stage 8 (Checklist & Interview Traps):** 8 tough follow-up questions (Catalyst vs Photon vs AQE, why `Exit Code 137` happens even with plenty of disk, Liquid Clustering vs Hive Partitioning + `Z-ORDER`, Deletion Vectors hidden `VACUUM`/`REORG` trade-off, `collect()`/`toPandas()` OOM trap, Spark Connect architecture, `repartition()` vs `coalesce()`, Python UDF vs Pandas/Arrow UDF vs Spark SQL HOFs).

- [ ] **Step 2: Run validation tests on Task 5**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: All structural, Mermaid, link, and artifact assertions pass for `03_databricks_spark_python_story.md`.

- [ ] **Step 3: Commit Task 5**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/03_databricks_spark_python_story.md
git commit -m "docs(chronicles): add chapter 03 Databricks Spark PySpark Python production story"
```

---

### Task 6: Chapter 04 — Azure DevOps YAML CI/CD & DevSecOps (`04_devops_yaml_cicd_story.md`)

**Files:**
- Create: `production-chronicles/04_devops_yaml_cicd_story.md`

**Interfaces:**
- Consumes: `00_platform_spine_and_architecture.md`, `../assets/whiteboards/enterprise_devsecops_scanner_pipeline.webp`, `../assets/whiteboards/secret_scanning_defense_in_depth.webp`.
- Produces: Complete 9-section Azure DevOps YAML CI/CD story matching `REQUIRED_CHAPTER_HEADINGS`.

- [ ] **Step 1: Author `production-chronicles/04_devops_yaml_cicd_story.md` covering all 9 required H2 sections**

Must include concrete technical depth and artifacts:
- **Framing:** 60s + 3m interview pitches (single multi-stage Azure DevOps YAML platform orchestrating Bicep IaC, ADF ARM, SQL DacPac, Databricks DABs/wheels, Power BI `.pbip`, and Fabric `fabric-cicd` with zero static secrets).
- **Stage 1 (Config):** Azure DevOps Project, Protected Environments (`uat`, `prod`) with Required Reviewers + Branch Control (`refs/heads/main` only), Service Connections using **Workload Identity Federation (OIDC)** (`AzureRM` federated credential on Entra Managed Identity/App Reg — zero expiring client secrets), Variable Groups linked to Azure Key Vault, Microsoft-hosted (`ubuntu-24.04`) vs Self-Hosted Private VNet Agent Pool (VMSS inside Hub VNet to reach private SQL/Databricks/Synapse).
- **Stage 2 (Dev):** Modular YAML template architecture (`ci-template-repo` with `stages/`, `jobs/`, `steps/`), typed `parameters:`, `condition:` expressions (`and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))`), `Build Once, Promote Everywhere` pipeline artifact flow, multi-tool YAML example orchestrating `build` -> `dev` -> `uat` -> `prod`; **Bad vs. Good** (copy-pasted 800-line classic UI/YAML pipeline with `$(clientSecret)` and rebuild-per-stage vs locked centralized `extends:` template + OIDC WIF + immutable artifact promotion).
- **Stage 3 (Testing):** PR Build Validation Gate (`pr:` trigger + branch policy): `ruff` + `pytest` + `bicep build` + `databricks bundle validate` + `SqlPackage` build + `ADFUtilities` validate; DevSecOps gates (Gitleaks secret scan, SonarQube quality gate, Checkov/tfsec IaC policy check, Trivy/pip-audit CVE scan, CycloneDX SBOM).
- **Stage 4 (CI/CD Prod):** Multi-stage promotion (`deployment:` job + `runOnce` strategy), `extends:` protected templates preventing feature-branch `PROD` bypass, manual approval + business-hours/change-ticket gate, canary/smoke verification step post-deploy, deterministic rollback strategy (re-deploying pinned artifact tag for stateless apps/DABs/ADF + forward-fix scripts for stateful SQL schemas).
- **Stage 5 (Security):** OIDC WIF eliminating `SPN` secret rotation outages, `System.AccessToken` least scope, locked `Variable Groups` & `Secure Files`, Protected Template `required template` enforcement on `PROD` service connections, `persistCredentials: false` on checkout, 4-layer secret defense (pre-commit -> PR Gitleaks -> Repo Push Protection -> <15-min rotation playbook).
- **Stage 6 (Performance & FinOps):** `Cache@2` for pip/uv/npm dependencies, path filters (`paths: include:`) avoiding full-monorepo builds on unrelated edits, `strategy: matrix:` parallelizing test suites, shallow clone (`fetchDepth: 1`), `timeoutInMinutes` preventing stuck-agent billing, self-hosted ephemeral VMSS scale-to-zero rules.
- **Stage 7 (`SEV-1` War Story):** Friday `PROD` deployment fails mid-release after expired Service Principal secret + a feature-branch YAML edit bypassed staging checks -> triage via Azure DevOps audit/pipeline logs & Entra sign-in error `AADSTS7000215` -> immediate mitigation (abort release, revoke compromised secret/revert unauthorized branch policy gap, emergency manual hotfix via protected release) -> permanent fix (migrate all service connections to keyless OIDC WIF, enforce `Required Template` check on `prod` environment + `PROD` Service Connection, lock `main` branch policies).
- **Stage 8 (Checklist & Interview Traps):** 7 tough follow-up questions (`extends` vs `template` reuse & security, why `Build Once, Promote Everywhere` fails if you rebuild in `PROD`, `deployment:` job vs normal `job:`, how a PR author could try to steal `PROD` secrets in YAML and how Protected Resources stop it, OIDC WIF token flow, handling stateful DB rollback vs stateless Databricks/ADF rollback, self-hosted agent inside Private VNet vs hosted agents).

- [ ] **Step 2: Run validation tests on Task 6**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: All structural, Mermaid, link, and artifact assertions pass for `04_devops_yaml_cicd_story.md`.

- [ ] **Step 3: Commit Task 6**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/04_devops_yaml_cicd_story.md
git commit -m "docs(chronicles): add chapter 04 Azure DevOps YAML CI/CD production story"
```

---

### Task 7: Chapter 05 — Power BI (`05_powerbi_production_story.md`)

**Files:**
- Create: `production-chronicles/05_powerbi_production_story.md`

**Interfaces:**
- Consumes: `00_platform_spine_and_architecture.md`, `../assets/whiteboards/powerbi_direct_lake_vertipaq.webp`.
- Produces: Complete 9-section Power BI lifecycle story matching `REQUIRED_CHAPTER_HEADINGS`.

- [ ] **Step 1: Author `production-chronicles/05_powerbi_production_story.md` covering all 9 required H2 sections**

Must include concrete technical depth and artifacts:
- **Framing:** 60s + 3m interview pitches (enterprise Semantic Model serving 5,000+ users across Finance/Risk on Databricks Gold & Fabric Direct Lake using `.pbip`/TMDL, Calculation Groups, RLS/OLS, and automated CI/CD).
- **Stage 1 (Config):** Tenant settings (Service Principal API access, XMLA Read/Write enabled, certification/endorsement), Premium / Fabric Capacity workspace separation (`DEV` / `UAT` / `PROD`), On-Premises Data Gateway (clustered HA pair) vs VNet Data Gateway for private Azure SQL/Databricks endpoints, Power BI Desktop `.pbip` + TMDL format enabled for Git.
- **Stage 2 (Dev):** Clean Kimball Star Schema (1:Many single-direction relationships, surrogate integer keys, date table `Mark as Date Table`), Power Query (M) **Query Folding** pushed upstream (`View Native Query`), DAX engineering (`CALCULATE` filter context & context transition, `VAR`/`RETURN` caching, `DIVIDE`, `SUMMARIZECOLUMNS`, Calculation Groups in Tabular Editor 3 for YTD/MTD/YoY without measure explosion, Field Parameters); **Bad vs. Good** (bi-directional `Both` relationships + calculated columns + `FILTER(FactTable, ...)` row iterator vs star schema + `KEEPFILTERS` / `TREATAS` + upstream Databricks/SQL Gold pre-aggregation).
- **Stage 3 (Testing):** `TMDL` diff review in Git PRs, **Tabular Editor Best Practice Analyzer (BPA)** CLI in CI (`TabularEditor.exe -B ... -V`), DAX Studio + **VertiPaq Analyzer** (`SE` Storage Engine vs `FE` Formula Engine timings, column dictionary/cardinality audit), automated DAX query regression tests against `DEV` XMLA endpoint comparing KPI totals with Gold SQL source of truth.
- **Stage 4 (CI/CD Prod):** Power BI `.pbip` + TMDL in Git -> Azure DevOps YAML + Fabric/Power BI REST API or `Deployment Pipelines` + Tabular Editor CLI / `fabric-cicd` deploying Semantic Model (`model.bim` / TMDL) independently of thin `.pbix`/`.pbip` reports, updating connection parameters (`Server`, `Catalog`, `SqlEndpoint`) per stage, incremental refresh / partition-level XMLA refresh (`TMSL`), instant rollback via previous TMDL/Deployment Pipeline stage.
- **Stage 5 (Security):** Dynamic Row-Level Security (`USERPRINCIPALNAME()` on `DimSecurityBridge`, keeping RLS filter propagation clean) & Object-Level Security (`OLS` hiding salary/PII columns via Tabular Editor), Workspace Roles (`Viewer` only for report consumers, never `Contributor` in `PROD`), Service Principal auth (no personal user credentials owning semantic model refreshes!), SSO via Entra ID for DirectQuery/Direct Lake, Microsoft Purview Sensitivity Labels.
- **Stage 6 (Performance & FinOps):** Import (VertiPaq column encoding: Value vs Hash vs RLE) vs DirectQuery vs **Direct Lake** (transcoding Delta/Parquet directly into VertiPaq memory without scheduled import), cutting high-cardinality columns (splitting `datetime` into `Date` + `Time`, dropping unused GUIDs/audit columns reducing model RAM by 70%+), Incremental Refresh (`RangeStart`/`RangeEnd` with folding), Aggregations + Hybrid Tables, avoiding `DirectQuery` chatty visuals & `ISBLANK`/visual-level slow measures.
- **Stage 7 (`SEV-1` War Story):** Morning executive P&L report spins for 90+ seconds and hits `Memory limit exceeded for capacity` / refresh timeout -> triage via Performance Analyzer + DAX Studio (`Server Timings`: `92% FE`, `CallbackDataID`, `180 SE queries`) + VertiPaq Analyzer (`FactLedger[TransactionGUID]` consuming `68%` of model RAM) -> root cause (1. Unneeded `TransactionGUID` imported into VertiPaq bloated model to `9.4GB`; 2. Non-foldable Power Query step broke incremental refresh; 3. A `FILTER(ALL(FactLedger), ...)` DAX measure forced single-threaded Formula Engine materialization) -> fix (drop `TransactionGUID` or move drill-through to detail report, fix M folding order, rewrite measure using `CALCULATE` + integer key filter) -> guardrail (CI BPA rule blocking high-cardinality GUID columns + `VertiPaq` size threshold check).
- **Stage 8 (Checklist & Interview Traps):** 7 tough follow-up questions (Storage Engine vs Formula Engine in DAX Studio, Context Transition inside `SUMX` vs `CALCULATE`, why Bi-Directional cross-filtering causes ambiguity/perf collapse, Import vs DirectQuery vs Direct Lake framing/fallback, how Query Folding breaks in Power Query M, why `.pbip` + TMDL beats monolithic `.pbix` in Git, Dynamic RLS performance pitfall with `MANY-TO-MANY`).

- [ ] **Step 2: Run validation tests on Task 7**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: All structural, Mermaid, link, and artifact assertions pass for `05_powerbi_production_story.md`.

- [ ] **Step 3: Commit Task 7**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/05_powerbi_production_story.md
git commit -m "docs(chronicles): add chapter 05 Power BI production lifecycle story"
```

---

### Task 8: Chapter 06 — Microsoft Fabric (`06_microsoft_fabric_production_story.md`)

**Files:**
- Create: `production-chronicles/06_microsoft_fabric_production_story.md`

**Interfaces:**
- Consumes: `00_platform_spine_and_architecture.md`, `../assets/whiteboards/fabric_onelake_architecture.webp`, `../assets/whiteboards/powerbi_direct_lake_vertipaq.webp`.
- Produces: Complete 9-section Microsoft Fabric lifecycle story matching `REQUIRED_CHAPTER_HEADINGS`.

- [ ] **Step 1: Author `production-chronicles/06_microsoft_fabric_production_story.md` covering all 9 required H2 sections**

Must include concrete technical depth and artifacts:
- **Framing:** 60s + 3m interview pitches (unified OneLake SaaS lakehouse bridging Azure Databricks Gold Delta tables via zero-copy Shortcuts into Fabric Lakehouse/Warehouse + Direct Lake Power BI under strict Capacity Unit governance).
- **Stage 1 (Config):** Fabric Capacity (`F64`+ prod vs `F8`/`F16` dev/pauseable), Tenant & Domain governance (`Finance`, `Risk`), Workspace isolation (`finscale-fabric-dev`/`uat`/`prod` separated from capacity admin), OneLake **Shortcuts** to ADLS Gen2 (`Unity Catalog` / Databricks Gold Delta tables) using Managed Identity / Trusted Workspace Access, Spark Runtime & Starter Pools vs Custom Environments (`.whl`/conda), Git integration per workspace.
- **Stage 2 (Dev):** Choosing **Fabric Lakehouse** (Spark/Delta + SQL Analytics Endpoint) vs **Fabric Warehouse** (full multi-table T-SQL `CREATE TABLE`, `COPY INTO`, ACID `MERGE`, cross-database queries) vs **Dataflow Gen2** vs **Fabric Data Pipelines** vs **Eventhouse (KQL)**; **V-Order** write optimization + Delta Liquid Clustering/Compaction; **Bad vs. Good** (duplicating 10TB from Databricks ADLS into Fabric via Dataflow Gen2 vs zero-copy OneLake Shortcuts + lightweight Fabric Notebook/Warehouse Gold views + Direct Lake semantic model).
- **Stage 3 (Testing):** Fabric Notebook unit testing (`pytest` / `unittest` + mock/local Spark), Warehouse T-SQL validation tests (`SqlPackage` / `pytest` via pyodbc), verifying Direct Lake guardrails (checking Parquet row-group count, column count, and no unsupported SQL views triggering DirectQuery fallback), Capacity Metrics App stress-testing CU burn before `PROD`.
- **Stage 4 (CI/CD Prod):** Workspace Git integration (`Azure DevOps` repo) + **`fabric-cicd`** Python library / Fabric Deployment Pipelines + REST APIs inside Azure DevOps YAML, parameterizing Lakehouse/Warehouse connection IDs and Shortcut target paths across `DEV` -> `UAT` -> `PROD`, handling SQL Analytics Endpoint metadata sync lag cleanly, rollback via Git branch revert + `fabric-cicd` redeploy.
- **Stage 5 (Security):** OneLake RBAC (`Workspace Roles`, `OneLake Data Access Roles` / folder-level security), Workspace-level Private Link & Trusted Workspace Access to ADLS Gen2 behind firewall, SQL Analytics Endpoint / Warehouse `RLS` + `CLS` + `DDM` (understanding how Direct Lake honors OneLake vs SQL endpoint security via **Fixed Identity** vs **SSO**), Sensitivity Labels, Audit Logs via Purview/Fabric Admin API.
- **Stage 6 (Performance & FinOps):** Direct Lake internals (`framing`, `V-Order` compression, Delta `OPTIMIZE` sizing `1M+` rows per Parquet row group, preventing **Fallback to DirectQuery**), **Capacity Unit (CU) Smoothing & Throttling** mechanics (Interactive vs Background smoothing, Bursting, `100%` Overload -> Delay -> Rejection states), Chargeback & Surge Protection (separate Spark/Dev capacity from `PROD` BI/Direct Lake capacity so one bad notebook never freezes executive Power BI!).
- **Stage 7 (`SEV-1` War Story):** `PROD` Power BI Direct Lake dashboards suddenly slow down (`10x` latency) AND interactive reports start failing with `Capacity exceeded` -> triage via **Microsoft Fabric Capacity Metrics App** (Timepoint detail: Background Spark CU spike from `320%` smoothing debt) + **DMV / DAX Studio** (confirming Direct Lake silently fell back to `DirectQuery`) -> root cause (1. Unbounded `OPTIMIZE` / unthrottled ad-hoc Spark job ran on the same `F64` capacity as `PROD` BI, triggering CU throttling; 2. A SQL view + `12,000` tiny Parquet files exceeded Direct Lake row-group/fallback limits, forcing `DirectQuery` through SQL Analytics Endpoint) -> fix (isolate heavy Spark ETL to dedicated `F-SKU` / Databricks, run Delta compaction with `V-Order` to reduce files from `12,000` to `45`, materialize SQL view into Delta table, set Direct Lake `Behavior = DirectLakeOnly`) -> guardrail.
- **Stage 8 (Checklist & Interview Traps):** 7 tough follow-up questions (Fabric Lakehouse vs Fabric Warehouse vs Synapse Dedicated, how OneLake Shortcuts work with Databricks Unity Catalog without copying bytes, what triggers Direct Lake fallback to DirectQuery and how `DirectLakeOnly` exposes it, Fabric CU Smoothing & Throttling math, V-Order vs Z-Order/Liquid Clustering, `fabric-cicd` vs Fabric Deployment Pipelines, OneLake security vs SQL Endpoint RLS under SSO vs Fixed Identity).

- [ ] **Step 2: Run validation tests on Task 8**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: All structural, Mermaid, link, and artifact assertions pass for `06_microsoft_fabric_production_story.md`.

- [ ] **Step 3: Commit Task 8**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/06_microsoft_fabric_production_story.md
git commit -m "docs(chronicles): add chapter 06 Microsoft Fabric production lifecycle story"
```

---

### Task 9: Chapter 07 — Azure Synapse Analytics (`07_azure_synapse_production_story.md`)

**Files:**
- Create: `production-chronicles/07_azure_synapse_production_story.md`

**Interfaces:**
- Consumes: `00_platform_spine_and_architecture.md`.
- Produces: Complete 9-section Azure Synapse Analytics lifecycle story matching `REQUIRED_CHAPTER_HEADINGS`.

- [ ] **Step 1: Author `production-chronicles/07_azure_synapse_production_story.md` covering all 9 required H2 sections**

Must include concrete technical depth and artifacts:
- **Framing:** 60s + 3m interview pitches (managing & tuning legacy Dedicated SQL Pools (`DWU`) and Serverless SQL Pools (`OPENROWSET`/Lakehouse SQL), plus executing an orderly cutover/coexistence migration to Databricks & Fabric without breaking BI SLAs).
- **Stage 1 (Config):** Synapse Workspace provisioning with **Managed Virtual Network** + **Data Exfiltration Protection** (approved Entra tenants only), Managed Private Endpoints to ADLS Gen2 / Key Vault, Dedicated SQL Pool (`DW100c`–`DW1000c` MPP 60-distribution architecture) vs Serverless SQL Pool (pay-per-TB scanned, `5 TB` min billing/query awareness), Workload Groups & Importance (`xlargerc` / `staticrc` / Classifier rules), Synapse Studio Git integration.
- **Stage 2 (Dev):** Dedicated SQL Pool MPP modeling (`HASH(customer_id)` on large facts, `REPLICATE` on small `< 2GB` dims, `ROUND_ROBIN` on staging), `CTAS` (`CREATE TABLE AS SELECT`) over `INSERT`/`UPDATE` for non-logged minimal overhead, `COPY INTO` high-throughput Parquet ingestion, Serverless SQL `OPENROWSET(BULK ..., FORMAT='DELTA')` + CETAS; **Bad vs. Good** (`ROUND_ROBIN` / `NULL`-skewed `HASH` distribution + row-by-row `MERGE` + `SELECT *` on Parquet in Serverless vs `HASH` on high-cardinality join key + `CTAS` partition-swap + column-pruned `DELTA` Serverless views).
- **Stage 3 (Testing):** Dedicated SQL `.sqlproj` (`DSP` target) build & `tSQLt`/query validation in `DEV`, `DBCC PDW_SHOWSPACEUSED` skew inspection (`<= 10%` variance across 60 distributions), `EXPLAIN` checking for `ShuffleMoveOperation` / `BroadcastMoveOperation` regressions, Serverless query bytes-processed budget tests.
- **Stage 4 (CI/CD Prod):** Synapse Workspace Git (`collaboration` + `workspace_publish`) + Azure DevOps `Synapse workspace deployment` task (`TemplateForWorkspace.json` + override parameters) + separate Dedicated SQL Pool `.dacpac` `SqlPackage` deploy, pausing/scaling DWU safely around deployments, dual-run shadow cutover strategy for Synapse → Databricks/Fabric migration (parity reconciliation checksums before redirecting Power BI).
- **Stage 5 (Security):** Managed VNet + Data Exfiltration Protection (blocking unauthorized outbound exfil targets), Synapse RBAC (`Synapse SQL Administrator`, `Synapse Artifact User`) vs Azure RBAC vs SQL granular permissions, Managed Identity for `COPY INTO` / Serverless `CREDENTIAL`, Dynamic Data Masking, Row-Level Security, TDE with CMK.
- **Stage 6 (Performance & FinOps):** Fixing **Distribution Data Skew** (`DBCC PDW_SHOWSPACEUSED`), eliminating **Data Movement Services (`DMS`)** shuffles by aligning join distribution keys, **Clustered Columnstore Index (`CCI`)** health (`>= 1M` rows per rowgroup across 60 distributions = `60M+` rows before CCI pays off, avoiding tiny compressed/deltastore rowgroups from small micro-batches), `AUTO_CREATE_STATISTICS` + explicit `UPDATE STATISTICS` after `CTAS`/`COPY INTO`, DWU pause/auto-scale schedules + Serverless cost caps (`sp_set_data_processed_limit`).
- **Stage 7 (`SEV-1` War Story):** Nightly Dedicated SQL Pool (`DW500c`) batch stalls with `30+` queued queries & BI morning SLA breach -> triage via `sys.dm_pdw_exec_requests`, `sys.dm_pdw_dms_workers`, `sys.dm_pdw_waits`, and `DBCC PDW_SHOWSPACEUSED` -> root cause (1. A new `FactPayments` table was hashed on `batch_status` (`3` distinct values), cramming 94% of rows onto 2 of 60 distributions; 2. Hourly micro-loads created `4,000+` fragmented CCI deltastore rowgroups; 3. Concurrent `xlargerc` sessions exhausted concurrency slots (`max 32` / memory allocation), queuing BI queries) -> immediate fix (kill runaway `DMS` shuffle, scale temporarily to `DW1000c` to clear queue, `CTAS` rebuild onto `HASH(account_id)` + `ALTER INDEX ... REORGANIZE`) -> permanent guardrail (CI check requiring `DBCC PDW_SHOWSPACEUSED` skew < 15%, dedicated `ETL` vs `BI` Workload Isolation Groups, and batching micro-loads via ADLS/Databricks before `COPY INTO`).
- **Stage 8 (Checklist & Interview Traps):** 7 tough follow-up questions (why Synapse Dedicated always has `60` distributions and what happens to a `10M`-row CCI table, `HASH` vs `REPLICATE` vs `ROUND_ROBIN` & `REPLICATE` cache rebuild penalty, `DMS` `ShuffleMove` vs `BroadcastMove`, `CTAS` vs `INSERT INTO` logging, Serverless SQL `OPENROWSET` pitfalls (`VARCHAR(8000)` overhead & `DELTA` predicate pushdown), Resource Classes vs Workload Management Groups, when to migrate Synapse → Databricks vs Fabric Warehouse).

- [ ] **Step 2: Run validation tests on Task 9**

Run: `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
Expected: ALL tests in `tests/test_chronicles.py` PASS (`0` failures across `README.md`, `00`–`07`).

- [ ] **Step 3: Commit Task 9**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add production-chronicles/07_azure_synapse_production_story.md
git commit -m "docs(chronicles): add chapter 07 Azure Synapse production lifecycle story"
```

---

### Task 10: Root Handbook Wiring, CI Integration & Full Ecosystem Verification

**Files:**
- Modify: `README.md` (add `Production Chronicles` to `Start Here`, `Structured Study & Interview Plans`, and `Repository Structure`)
- Modify: `INTERVIEW_AND_ARCHITECTURE_TALKING_POINTS.md` (add cross-link banner to `production-chronicles/README.md`)
- Modify: `.github/workflows/ci.yml` (add `(cd production-chronicles && python3 scripts/run_tests.py)` to `Run Stdlib Track Test Suites`)

**Interfaces:**
- Consumes: Validated `production-chronicles/` sub-track (`README.md`, `00`–`07`, `scripts/run_tests.py`).
- Produces: Integrated monorepo navigation + automated CI coverage on every push/PR.

- [ ] **Step 1: Wire `production-chronicles/` into `data-engineering-handbook/README.md`**

Add a prominent row in `Start Here — Choose Your Goal` (around lines 13–22), add `production-chronicles/` in `Repository Structure` (around lines 98–119), and add `(cd production-chronicles && python3 scripts/run_tests.py)` in `Quickstart — Local Validation & Testing` (around lines 142–154).

- [ ] **Step 2: Cross-link `production-chronicles/` from `INTERVIEW_AND_ARCHITECTURE_TALKING_POINTS.md`**

Add a concise note at the top (lines 1–7) linking to [`production-chronicles/README.md`](https://github.com/santoshjammi29/data-engineering-handbook/blob/main/production-chronicles/README.md) for full end-to-end operational lifecycle narratives (Config → Dev → Test → CI/CD → Security → Tuning → `SEV-1` War Stories).

- [ ] **Step 3: Register `production-chronicles` in `.github/workflows/ci.yml`**

Append `(cd production-chronicles && python3 scripts/run_tests.py)` to the `Run Stdlib Track Test Suites` step (after line 54).

- [ ] **Step 4: Run full local verification across `data-engineering-handbook` and `moderndataengineer` ecosystem check**

Run:
1. `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook && ruff check --select E,F,W,B,UP --ignore E501 .)`
2. `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook/production-chronicles && python3 scripts/run_tests.py)`
3. `(cd /Users/santosh/Documents/antigravity/data-engineering-handbook && for d in sql sql/dbt data-system-design data-system-design/streaming dataops-cicd dataops-cicd/security databricks/azure-reference databricks/projects/blueprints databricks/projects/banking-risk pyspark/experiments python-fullstack-engineering production-chronicles; do (cd "$d" && python3 scripts/run_tests.py) || exit 1; done)`
4. `python3 /Users/santosh/Documents/antigravity/moderndataengineer/scripts/verify_ecosystem_ci.py`
5. `command -v gitleaks >/dev/null && (cd /Users/santosh/Documents/antigravity/data-engineering-handbook && gitleaks detect --source . --no-git) || echo "gitleaks not installed; secret regex check ran in test_chronicles.py"`

Expected: All suites PASS with 0 errors.

- [ ] **Step 5: Commit Task 10**

```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook
git add README.md INTERVIEW_AND_ARCHITECTURE_TALKING_POINTS.md .github/workflows/ci.yml
git commit -m "docs(handbook): wire production-chronicles into root README, talking points, and CI"
```

---

## Self-Review Notes
- **Spec Coverage:** All 7 tool stacks (`ADF`, `SSMS & T-SQL`, `Databricks [Spark/PySpark/Spark SQL/Python]`, `Azure DevOps YAML`, `Power BI`, `Microsoft Fabric`, `Azure Synapse`) + unified spine (`00`) + `README.md` + 9-section template + `data-engineering-handbook` root/CI wiring are mapped 1:1 to Tasks 1–10. Phase B (`moderndataengineer` / `SantoshJammiProfile`) remains cleanly excluded.
- **Step Scan:** Every task has explicit files, exact H2 heading contract, concrete technical coverage, runnable verification command, and git commit step.
- **Consistency:** File names (`00_platform_spine_and_architecture.md` .. `07_azure_synapse_production_story.md`), `EXPECTED_CHAPTERS`, `REQUIRED_CHAPTER_HEADINGS`, and `../assets/whiteboards/` paths match across all tasks and Review Focus.
- **Review Focus Coverage:** All 5 Review Focus risks are explicitly tested by `tests/test_chronicles.py` in Task 1 and exercised on every chapter in Tasks 2–9.
