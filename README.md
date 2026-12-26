<div align="center">

# Modern Data Engineer

**Interactive study workspace, architecture reference & production lab platform for Senior/Staff Data Engineers and Lakehouse Architects.**

[![Live Site](https://img.shields.io/badge/Live-moderndataengineer.uk-0ea5e9?style=for-the-badge&logo=cloudflare&logoColor=white)](https://moderndataengineer.uk)
[![CI/CD](https://github.com/santoshjammi29/moderndataengineer/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/santoshjammi29/moderndataengineer/actions/workflows/ci-cd.yml)
[![Security](https://github.com/santoshjammi29/moderndataengineer/actions/workflows/security.yml/badge.svg)](https://github.com/santoshjammi29/moderndataengineer/actions/workflows/security.yml)
[![Whiteboards](https://img.shields.io/badge/Whiteboards-116_Unique_/_256_Synced-10b981?style=flat-square)](https://moderndataengineer.uk/whiteboards)
[![PDF Manuals](https://img.shields.io/badge/Vector_PDFs-27-6366f1?style=flat-square)](docs/pdf/)
[![Interactive Labs](https://img.shields.io/badge/Interactive_Labs-11-f59e0b?style=flat-square)](https://moderndataengineer.uk/labs)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate?style=flat-square)](LICENSE)

[Live Portal](https://moderndataengineer.uk) · [Interactive Labs](https://moderndataengineer.uk/labs) · [Whiteboards](https://moderndataengineer.uk/whiteboards) · [Quickstart](#quickstart) · [Architecture](#system-architecture) · [Ecosystem](#companion-ecosystem) · [Contributing](CONTRIBUTING.md)

</div>

---

## Why This Exists

Data engineering prep is usually split across scattered blog posts, paywalled courses, and stale slides. **Modern Data Engineer** brings **14,300 searchable assets**, **95 hand-drawn architecture whiteboards**, **24 dedicated engineering hubs**, and **11 client-side calculators/simulators** into one fast, offline-first, edge-native web platform backed by the [`data-engineering-handbook`](https://github.com/santoshjammi29/data-engineering-handbook) monorepo.

---

## Verified Knowledge Inventory

> Live counts generated from [`src/data/content-counts.json`](src/data/content-counts.json) and enforced in CI via `npm run content:validate` and `scripts/check_ecosystem_counts.py`.

| Asset Class | Count | Canonical Source | Highlights |
| :--- | :---: | :--- | :--- |
| **Searchable Records** | **14,300** | `src/data/json/search_catalog.json` | MiniSearch BM25F inverted index with Web Worker offload |
| **Core Concepts** | **2,147** | `src/data/json/data_concepts.json` | Engine internals, distributed theory, and mental models |
| **Architecture Scenarios** | **3,591** | `src/data/json/data_architecture.json` | Real-world design trade-offs, failure modes, and recovery |
| **Q&A Bank Items** | **7,566** | `src/data/json/questions.json` | Role-tiered interview questions (`Junior` → `Distinguished`) |
| **Code Drills** | **481** | `src/data/json/` | `182` PySpark · `172` Spark SQL · `69` MSSQL · `58` Python |
| **Whiteboard Blueprints** | **116** *(256 total WebPs)* | `assets/whiteboards/` *(light + dark + ecosystem)* | `1376×768` WebP diagrams synced 1:1 with the handbook |
| **Vector A4 PDFs** | **27** | `docs/pdf/` *(repo-only, 0 in `public/`)* | Printable technical manuals, cheat sheets & runbooks |
| **Incident Runbooks** | **119** | `docs/` & track runbooks | `SEV-1` triage matrices, OOM, DLQ & FinOps recovery |
| **Company Profiles** | **156** | `src/data/json/company_profiles.json` | GCC & enterprise tech stack profiles |

---

## Start Here — 24 Engineering Hubs & 11 Interactive Labs

| Area | Direct Hubs (Live on [`moderndataengineer.uk`](https://moderndataengineer.uk)) |
| :--- | :--- |
| **Lakehouse & Compute** | [`/databricks`](https://moderndataengineer.uk/databricks) · [`/spark-engine`](https://moderndataengineer.uk/spark-engine) · [`/table-formats`](https://moderndataengineer.uk/table-formats) · [`/sql`](https://moderndataengineer.uk/sql) · [`/python`](https://moderndataengineer.uk/python) |
| **Cloud & BI** | [`/azure`](https://moderndataengineer.uk/azure) · [`/fabric`](https://moderndataengineer.uk/fabric) · [`/powerbi`](https://moderndataengineer.uk/powerbi) · [`/dbt`](https://moderndataengineer.uk/dbt) · [`/data-modeling`](https://moderndataengineer.uk/data-modeling) |
| **Pipelines & Ops** | [`/streaming`](https://moderndataengineer.uk/streaming) · [`/airflow`](https://moderndataengineer.uk/airflow) · [`/data-quality`](https://moderndataengineer.uk/data-quality) · [`/iac`](https://moderndataengineer.uk/iac) · [`/git-devops`](https://moderndataengineer.uk/git-devops) · [`/dataops`](https://moderndataengineer.uk/dataops) |
| **Governance, Risk & AI** | [`/governance`](https://moderndataengineer.uk/governance) · [`/security`](https://moderndataengineer.uk/security) · [`/banking`](https://moderndataengineer.uk/banking) · [`/finops`](https://moderndataengineer.uk/finops) · [`/resilience`](https://moderndataengineer.uk/resilience) · [`/ai-rag`](https://moderndataengineer.uk/ai-rag) |
| **Career & Interactive** | [`/interview`](https://moderndataengineer.uk/interview) · [`/system-design`](https://moderndataengineer.uk/system-design) · [`/labs`](https://moderndataengineer.uk/labs) · [`/studio`](https://moderndataengineer.uk/studio) *(live mastery spider web)* · [`/whiteboards`](https://moderndataengineer.uk/whiteboards) |

### 11 Client-Side Calculators & Simulators ([`/labs`](https://moderndataengineer.uk/labs))
Deep-link directly to any tool with `/labs?tool=<id>`:
`finops` (Photon break-even) · `spark` (Wave sizing) · `sql` (Sargability checker) · `streaming` (Queue drain) · `cdc` (Replay & tombstone dedupe) · `contracts` (Schema v1→v2 gate) · `bcdr` (RPO/RTO tiers) · `fabric` (F-SKU CU sizing) · `powerbi` (VertiPaq RAM) · `dbt` (Slim CI savings) · `git` (Disaster recovery).

---

## System Architecture

Built on a **Zero-Bundle, Edge-Native Architecture** (Next.js 16 + React 19 + Cloudflare OpenNext + R2):

```mermaid
flowchart LR
  User["Browser (IndexedDB + Web Worker Search)"] --> Edge["Cloudflare Edge (OpenNext Worker)"]
  Edge --> RSC["React 19 Server Components & DAL"]
  Edge --> R2["Cloudflare R2 (Sharded JSON + Assets)"]
  CI["GitHub Actions (Zod · Vitest · Playwright · CodeQL)"] --> Edge
```

- **Zero raw JSON in client JS bundles** — enforced by automated tests.
- **Repo-only PDFs & WebPs** — `scripts/check-no-public-pdfs.ts` guarantees `0` PDFs or `.webp` atlas files leak into `public/`.
- **Accessible by default** — WCAG 2.2 AA contrast tested across all 4 themes (including E-Ink mode) via Playwright E2E.

---

## Quickstart

**Prerequisites:** Node.js `22+` · Python `3.10+`

```bash
git clone https://github.com/santoshjammi29/moderndataengineer.git
cd moderndataengineer
npm ci
npm run dev
# Open http://localhost:3000
```

### Verification & Quality Gates

```bash
npm run lint              # ESLint (0 errors; warnings tracked)
npm run typecheck         # TypeScript strict check (tsc --noEmit)
npm run content:validate  # Zod schema validation across all content JSONs
npm test                  # 72 Vitest suites
npm run check:no-pdfs     # Asset exposure guard (0 PDFs/webps in public/)
npm run build:next        # Static + dynamic production build check
npm run test:e2e          # 13 Playwright E2E checks (themes, a11y, nav, lightbox)
python3 scripts/check_ecosystem_counts.py  # Cross-repo parity check (3 repos)
```

<details>
<summary><strong>Deployment (Cloudflare Workers &amp; R2)</strong></summary>

Maintainers with Cloudflare credentials can deploy via:

```bash
NODE_OPTIONS="--max-old-space-size=4096" npm run deploy:cf
```

See [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) and [`docs/engineering/development_guide.md`](docs/engineering/development_guide.md) for binding configuration and R2 artifact sync.

</details>

---

## Companion Ecosystem

| Repository | Role | Highlights |
| :--- | :--- | :--- |
| **[`moderndataengineer`](https://github.com/santoshjammi29/moderndataengineer)** | Interactive Web Platform | Next.js 16 portal ([moderndataengineer.uk](https://moderndataengineer.uk)), 24 hubs, 11 labs, 27 PDFs |
| **[`data-engineering-handbook`](https://github.com/santoshjammi29/data-engineering-handbook)** | Open Learning Monorepo | `2,004` files, 6 core tracks, E2E labs, CI-verified tests & `shellcheck` |
| **[`SantoshJammiProfile`](https://github.com/santoshjammi29/SantoshJammiProfile)** | Portfolio & Case Studies | Cloudflare & GitHub Pages portfolio, 9 executive role PDFs & 8 verified synthetic case studies |

---

## Documentation, Contributing & Security

- **Docs Hub**: [`docs/README.md`](docs/README.md) · **Architecture**: [`docs/STANDARDIZED_ARCHITECTURE.md`](docs/STANDARDIZED_ARCHITECTURE.md) · **Roadmap**: [`ROADMAP.md`](ROADMAP.md)
- **Contributing**: Every drill/guide follows the **Code-Test-Doc Triad** — see [`CONTRIBUTING.md`](CONTRIBUTING.md).
- **Security**: Automated CodeQL + `gitleaks` scanning — report issues via [`SECURITY.md`](SECURITY.md).
- **License**: [MIT](LICENSE).
