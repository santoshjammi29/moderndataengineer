# Modern Data Engineer

Use the [learning portal](https://moderndataengineer.uk) to practice data engineering and study architecture decisions. To work on the portal itself, start with the [contributor guide](CONTRIBUTING.md).

<a id="start-here"></a>

## Topics Directory at a Glance

| Learning progression | What you’ll find |
| --- | --- |
| **Foundations** · [Follow a learning path](https://moderndataengineer.uk/guided-learning) | Choose a level and work through concepts in order. |
| **Practice** · [Practice a skill](https://moderndataengineer.uk/code-practice) | Open drills and operational exercises for your topic. |
| **Visual atlas** · [Explore technology maps](https://moderndataengineer.uk/explore/visual-atlas) | Trace a mechanism, open its existing whiteboard, and test it in the proposed banking platform sequence. |
| [Study an architecture](https://moderndataengineer.uk/architecture) | Compare scenarios and trace design decisions. |
| **Interview** · [Work through Spark problems and answers](docs/interview_prep/100_spark_data_issues_problems_and_answers.md) | Explain the diagnosis before reading the answer. |
| **Design** · [Rehearse a whiteboard walkthrough](docs/whiteboard_diagrams/handbook_whiteboard_blueprints.md) | Sketch the data flow and discuss failure points. |
| **Advanced** · [Run the skew and spill lab](docs/engineering/synthetic_skew_and_spill_lab.md) | Connect uneven partitions to runtime evidence. |
| [Find the companion repositories](ecosystem-manifest.json) | Find the repository responsible for each technical domain. |
| [Contribute to the platform](docs/README.md) | Find development instructions, architecture decisions, and content conventions. |

<a id="-1-quick-start--developer-guide"></a>

<details>
<summary>Quickstart — run and validate the portal locally</summary>

### Prerequisites
- **Node.js**: `v22.x` or higher (Managed via `.nvmrc` or `nvm use`)
- **Python**: `3.10+` (Required for content sharding and vector PDF compilation)

```bash
# 1. Clone repository and install dependencies
git clone https://github.com/santoshjammi29/moderndataengineer.git
cd moderndataengineer
npm ci

# 2. Run local Next.js development server
npm run dev
# Open http://localhost:3000

# 3. Validate and shard content, then run tests
npm run content:validate
npm run content:shard
npm test

# 4. Production build check (Cloudflare OpenNext build)
npm run build:cf

```

</details>

---

<details>
<summary><strong>Publish the site (Cloudflare Workers &amp; R2)</strong></summary>

After validating the build, maintainers with Cloudflare credentials can run `npm run deploy:cf`. See the [deployment workflow](.github/workflows/deploy-cloudflare.yml) for asset synchronization and the deployment environment. Companion tracks live in the public [`data-engineering-handbook`](https://github.com/santoshjammi29/data-engineering-handbook) monorepo and are indexed in [`ecosystem-manifest.json`](ecosystem-manifest.json).

</details>

## 🏛️ 2. Edge-Native System Architecture

Built on a **Zero-Bundle, Zero-Egress, Edge-Native Architecture**: massive datasets stay strictly server-side within React 19 `cache()` Data Access Layers (DAL), serving zero-bundle lightweight JSON payloads to 60 FPS virtualized client surfaces (`@tanstack/react-virtual` + HTML5 `<canvas>`). Large dataset shards are persistently cached in the browser's IndexedDB (`idb`), guaranteeing **0 bytes of repeat network egress** across tab switches and page reloads:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       GLOBAL EDGE NETWORK (Cloudflare)                      │
│        Reverse Proxy, SSL Termination, Bot Management & SWR Caching         │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
        ┌──────────────────────────────┴──────────────────────────────┐
        ▼                                                             ▼
┌───────────────────────────────────────┐   ┌───────────────────────────────────────┐
│     EDGE RUNTIME (Cloudflare OpenNext)│   │       OBJECT STORAGE TIER (R2)        │
│  - React 19 Server Components (RSC)   │   │  - 106+ Pre-Sharded JSON Partitions   │
│  - Strict Data Access Layer (DAL)     │◀──│  - 55 High-Res Whiteboard WebP Assets │
│  - Google-Grade BM25F Search Ranking  │   │  - High-Res Cheatsheet WebP Posters   │
│  - Zero-Bundle Client JSON Payloads   │   │  - Automated Cache-Control Headers    │
└───────────────────┬───────────────────┘   └───────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     CLIENT BROWSING ENGINE (Next.js 16)                     │
│  - 0 KB JSON bundled into Initial JS Chunk                                  │
│  - Client-Side Persistent IndexedDB Cache (idb) with ETag Invalidation      │
│  - TanStack Virtual DOM Engine (10,000+ DOM Nodes with Sub-Millisecond Jank)│
│  - Interactive HTML5 Canvas Simulators (Catalyst & Photon @ 60 FPS)         │
│  - Web Workers Offload for Client-Side Search Tokenization & Filtering       │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 3. Curated Knowledge Inventory (11,368+ Validated Assets · 12,218+ Search Records)

The knowledge base is continuously validated via strict Zod schemas in CI/CD, guaranteeing data integrity across all 14 pillars:

| Category | Count | Canonical Location | Description |
|:---|:---:|:---|:---|
| **Core Concepts** | **921** | `src/data/json/data_concepts.json` | Theoretical principles, internal engine mechanisms, and architectural definitions |
| **Architecture Scenarios** | **3,307** | `src/data/json/data_architecture.json` | Real-world lakehouse design dilemmas, cross-cloud trade-offs, and failure recovery |
| **QA Bank Items** | **7,140** | `src/data/json/questions.json` | Deep-dive interview questions, staff-level architectural defense, and code snippets |
| **Whiteboard Blueprints** | **55** | `assets/whiteboards/` | High-resolution architectural schematics covering enterprise ingestion and Medallion flows |
| **Technical Manuals (PDF)** | **11** | `docs/pdf/` *(Git Repository Only)* | Vector A4 printable technical reference manuals and 91 incident runbooks |
| **Total Validated Assets** | **11,368** | Verified in CI | 100% compliant with automated Zod schemas (`content:validate`) |

---

## 🧠 4. Master Knowledge Base: 14 Pillars & Curriculum Overview

> 💡 **Curriculum Scope**: **921 Production Topics** verified against real-world lakehouse internals, query engines, and distributed architectures.  
> 📑 **Full Topic Directory**: Explore the complete topic-by-topic breakdowns, definitions, and difficulty tiers in [`topics/README.md`](topics/README.md) and live at [`moderndataengineer.uk/concepts`](https://moderndataengineer.uk/concepts).

| Pillar # | Domain Category | Topic Count | Primary Sister Repository | Key Architectural Primitives Covered | Status |
|:---:|:---|:---:|:---|:---|:---:|
| 1 | **Apache Spark & Distributed Compute** | **135** | [The PySpark Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark) | Catalyst, Tungsten, AQE, Salting, RDD, DataFrame, Spark UI, Memory Triage | ✅ Live |
| 2 | **Databricks Platform & Lakehouse** | **132** | [The Databricks Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks) | Unity Catalog, Delta Lake 3.x, Lakeflow, Photon, DABs, Serverless, Mosaic AI | ✅ Live |
| 3 | **Relational SQL & Query Engine** | **91** | [The SQL Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql) | Indexing, S-F-W-G-H-O Execution Order, Locking, RCSI, Join Algorithms | ✅ Live |
| 4 | **Database Architecture & Distributed MPP** | **79** | [The SQL Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql) | Vitess Sharding, Concurrency Admission, Read-After-Write, Synapse MPP, SSI | ✅ Live |
| 5 | **Modern Lakehouse & Streaming Formats** | **76** | [The Streaming Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/streaming) | Paimon, Debezium CDC, Watermarking, Iceberg REST, UniForm, Polaris, Liquid Clustering | ✅ Live |
| 6 | **Distributed System Design** | **68** | [Data System Design Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design) | CAP/PACELC, Consistent Hashing, Cache-Aside, Rate Limiting, Outbox, Circuit Breaker | ✅ Live |
| 7 | **General Data Engineering & Modeling** | **63** | [DataOps & CI/CD Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd) | Kimball Dimensional Modeling, SCD Type 2, CDC, ODCS Data Contracts, Idempotency | ✅ Live |
| 8 | **dbt & Analytics Engineering** | **57** | [The dbt Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/dbt) | Models, ref(), Generic Tests, Snapshots, Semantic Layer, MetricFlow, Slim CI | ✅ Live |
| 9 | **Data Lake Architecture & Formats** | **55** | [Data System Design Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design) | HDFS, Parquet, Avro, ORC, Medallion Layer Invariants, Object Storage Lifecycle | ✅ Live |
| 10 | **Apache Airflow & Orchestration** | **52** | [DataOps & CI/CD Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd) | DAGs, Tasks, Operators, Dynamic Task Mapping, Schedulers, Airflow 3.0 Datasets | ✅ Live |
| 11 | **Microsoft Fabric & OneLake** | **39** | [Azure Enterprise Cheat Sheet](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference) | OneLake, Shortcuts, Direct Lake, Capacities F-SKUs, Eventhouse, KQL Database | ✅ Live |
| 12 | **Azure Data Factory (ADF)** | **27** | [Azure Enterprise Cheat Sheet](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference) | Linked Services, Pipelines, Self-Hosted IR, Tumbling Windows, REST Pagination | ✅ Live |
| 13 | **Power BI & Semantic Layer** | **25** | [Azure Enterprise Cheat Sheet](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference) | Import Mode, DirectQuery, DAX Context Transition, Aggregations, TMDL Modeling | ✅ Live |
| 14 | **Python for Data Engineering** | **22** | [The PySpark Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark) | Generators, GIL, Arrow PyCapsule IPC, Polars LazyFrames, Pydantic Contracts | ✅ Live |
| | **TOTAL KNOWLEDGE BASE TOPICS** | **921** | **[`data-engineering-handbook`](https://github.com/santoshjammi29/data-engineering-handbook)** | **100% Comprehensive Coverage Across All Consolidated Handbook Tracks** | 🚀 **Complete** |

---

## 🎨 5. Enterprise Whiteboard Blueprints (55 Blueprints)

Architect-grade visual blueprints modeled after Staff/Principal system design interview standards. Explore interactively on the web at [`moderndataengineer.uk/whiteboards`](https://moderndataengineer.uk/whiteboards):

```
├── 1. Distributed Storage & Formats (11 Blueprints)
│   ├── delta_lake_mechanism.webp                   # Delta ACID, Parquet, CRC, and Checkpoint mechanics
│   ├── delta_lake_vs_iceberg_architecture.webp     # Table format internals: Puffin, Pos-Delete vs Deletion Vectors
│   ├── apache_iceberg_open_table_format.webp       # Manifest Lists, Manifest Files, Snapshot Isolation
│   └── open_file_formats_storage.webp              # Parquet Thrift, Dictionary Encoding, Snappy vs ZSTD
├── 2. Compute Engines & Optimizers (12 Blueprints)
│   ├── catalyst_photon_engine.webp                 # Catalyst Rule-Based & Cost-Based Optimizer pipeline
│   ├── spark_memory_management_spill_diagram.webp  # Execution vs Storage memory, Tungsten off-heap, Spill to disk
│   ├── spark_data_skew_aqe_optimization.webp       # Two-phase key salting, AQE skew join splitting
│   └── photon_engine_vs_jvm.webp                   # Vectorized C++ SIMD instruction sets vs Java JIT bytecode
├── 3. Enterprise Lakehouse Platforms (15 Blueprints)
│   ├── databricks_medallion_architecture.webp      # Bronze (raw) -> Silver (cleansed) -> Gold (aggregated)
│   ├── fabric_onelake_architecture.webp            # OneLake shortcuts, Delta Lake storage, Cross-cloud federation
│   ├── fabric_onelake_direct_lake_architecture.webp# Direct Lake bypass of DAX/VertiPaq query pipeline
│   └── unity_catalog_architecture.webp             # 3-tier namespace (catalog.schema.table) & data isolation
└── 4. Streaming, CDC & Resilience (14 Blueprints)
    ├── cdc_debezium_lakehouse_pipeline.webp        # Transaction log mining (Postgres WAL / MySQL binlog)
    ├── kafka_event_streaming_pipeline.webp         # KRaft consensus, partition leaders, zero-copy socket transfers
    ├── lakehouse_bcdr_failover_architecture.webp   # RPO/RTO active-passive multi-region disaster recovery
    └── streaming_dlq_recovery_flow_architecture.webp# Dead Letter Queue (DLQ) circuit-breakers and backpressure
```

---

## ⚡ 6. Dynamic Simulators & Interactive Execution Engines

Explore real-time interactive browser simulations directly on the web platform:

- **Spark Catalyst Optimizer Simulator** ([`/spark-engine/catalyst`](https://moderndataengineer.uk/spark-engine/catalyst)): Visual step-by-step trace of how an Unresolved Logical Plan transforms through Analyzed, Optimized, Physical, and Cost-Based execution plans into native RDD code.
- **Photon Vectorized C++ Engine Simulator** ([`/spark-engine`](https://moderndataengineer.uk/spark-engine)): Real-time comparison between row-at-a-time JVM iterator loops and column-at-a-time SIMD hardware acceleration.
- **Delta Lake ACID Transaction Log Simulator** ([`/architecture`](https://moderndataengineer.uk/architecture)): Interactive demonstration of Optimistic Concurrency Control (OCC), mutual exclusion conflict resolution, and atomic commit protocol.

---

## 📜 7. Central Documentation Hub & Vector Reference Manuals

All technical manuals, architecture decision records (ADRs), and research plans are maintained in [`docs/`](docs/README.md):

| Documentation Pillar | Scope & Focus Areas | Direct Links |
| :--- | :--- | :--- |
| **[Architecture & Blueprints](docs/architecture/README.md)** | Lakehouse systems, storage internals, and engine blueprints | [`01_azure_synapse.md`](docs/architecture/01_azure_synapse.md)<br>• [`02_microsoft_fabric.md`](docs/architecture/02_microsoft_fabric.md)<br>• [`05_lakehouse_finops.md`](docs/architecture/05_lakehouse_finops.md)<br>• [`06_enterprise_blueprints.md`](docs/architecture/06_enterprise_blueprints.md)<br>• [`07_open_storage_formats.md`](docs/architecture/07_open_storage_formats.md)<br>• [`08_delta_optimization.md`](docs/architecture/08_delta_optimization.md) |
| **[Databricks Operations & Triage](docs/databricks_master_operations_and_triage_guide.md)** | Operational reference: DBFS, Volumes, PySpark, SQL & OOM Triage | [`Master Operations & Triage Guide`](docs/databricks_master_operations_and_triage_guide.md) |
| **[Standardized Architecture](docs/STANDARDIZED_ARCHITECTURE.md)** | Server/Client boundaries, DAL, SEO, and architectural invariants | [`STANDARDIZED_ARCHITECTURE.md`](docs/STANDARDIZED_ARCHITECTURE.md) |
| **[Production Audits](docs/audits/README.md)** | Edge benchmarks, theme contrast, design system & accessibility | [`2026-11-industry_grade_audit_and_remediation_plan.md`](docs/audits/2026-11-industry_grade_audit_and_remediation_plan.md)<br>• [`production_audit.md`](docs/audits/production_audit.md)<br>• [`theme_audit.md`](docs/audits/theme_audit.md) |
| **[Design System](docs/design-system/README.md)** | Fluid tokens, typography scale & motion specifications | [`tokens_and_primitives.md`](docs/design-system/tokens_and_primitives.md) |
| **[Engineering & Operations](docs/engineering/README.md)** | App Router DAL, deployment guide & platform roadmap | [`development_guide.md`](docs/engineering/development_guide.md)<br>• [`workers-for-platforms.md`](docs/engineering/workers-for-platforms.md)<br>• [`roadmap.md`](docs/engineering/roadmap.md) |

---

<details>
<summary><strong>Verification &amp; Quality Guardrails (67 Test Files · 547 Tests)</strong></summary>

Automated quality gates validate data schemas, bundle hygiene, accessibility, and search indexing:

- **547 Tests across 67 Test Files**: 100% passing across unit, integration, and UI component tests spanning BM25F ranking, virtual scroll limits, SIMD worker offloads, responsive layout constraints, 55 blueprint persona structures, whiteboard asset integrity verification, and dynamic font scaling.
- **Zero-Bundle Enforcement**: Automated tests verify that no raw JSON data leaks into client JavaScript bundles.
- **Strict TypeScript & ESLint**: `tsc --noEmit` and `eslint` pass with 0 errors.

</details>

---

## 🌐 9. Ecosystem Interlinking & Sister Repositories

The Modern Data Engineering ecosystem is intentionally partitioned into specialized, tightly coupled reference repositories anchored by **[Modern Data Engineer Platform (`moderndataengineer.uk`)](https://github.com/santoshjammi29/moderndataengineer)**. Use this cross-reference matrix to navigate directly between complementary implementations across our repositories:

| Core Engineering Focus | Flagship Repository | Direct Deep-Link Topics & Implementations in Sister Repositories |
| :--- | :--- | :--- |
| **Apache Spark & PySpark Core** | **[The PySpark Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark)** | • **Delta Lake ACID & Liquid Clustering**: [Databricks Handbook Mod 03 & 04](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks)<br>• **SQL Windowing Equivalents**: [SQL Handbook Mod 04](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql)<br>• **Azure VNet Injection & Fabric Spark**: [Azure Cheat Sheet](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference) |
| **Databricks Data Intelligence Platform** | **[The Databricks Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks)** | • **Core PyArrow UDFs & Higher-Order Functions**: [PySpark Handbook Mod 01 & 02](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark)<br>• **Databricks SQL vs ANSI Rosetta Stone**: [SQL Handbook Runbook 05](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql)<br>• **Azure Databricks Landing Zones & Bicep IaC**: [Azure Cheat Sheet](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference) |
| **Relational & Cloud MPP SQL** | **[The SQL Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql)** | • **Distributed Data Movement & Skew Salting**: [PySpark Runbook 03](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark)<br>• **Serverless SQL Warehouse Spill Tuning**: [Databricks Runbook 05](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks)<br>• **Synapse & Fabric OneLake Direct Lake SQL**: [Azure Architecture 01](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference) |
| **Enterprise Cloud Architecture & Fabric** | **[Azure Enterprise Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference)** | • **Databricks Asset Bundles (DABs) & Lakeflow**: [Databricks Handbook Mod 07](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks)<br>• **Structured Streaming & RocksDB State**: [PySpark Handbook Mod 06](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark)<br>• **Cloud Warehouse Cost Hardening**: [SQL Handbook Runbook 06](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql) |
| **dbt & Analytics Engineering** | **[The dbt Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/dbt)** | • **dbt-databricks Adapter & Unity Catalog**: [Databricks Handbook Mod 05](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks)<br>• **Dynamic Incremental Models & State**: [SQL Handbook Mod 06](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql)<br>• **Slim CI & Production Orchestration**: [DataOps CI/CD Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd) |
| **Real-Time Streaming & Ingestion** | **[The Streaming Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/streaming)** | • **PySpark Structured Streaming & Watermarks**: [PySpark Handbook Mod 06](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark)<br>• **Event Hubs & Kafka Stream Analytics**: [Azure Cheat Sheet](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference)<br>• **Delta Lake Streaming ACID Ingestion**: [Databricks Handbook Mod 06](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks) |
| **Lakehouse System Design** | **[Data System Design Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design)** | • **Medallion & Dual-Storage Lakehouse**: [Architecture 01](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design)<br>• **Cross-Cloud Disaster Recovery**: [Azure Architecture 03](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference)<br>• **Photon Vectorized Engine Tuning**: [Databricks Runbook 04](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks) |
| **DataOps, IaC & CI/CD** | **[DataOps & CI/CD Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd)** | • **Databricks Asset Bundles (DABs) Pipeline**: [Databricks Handbook Mod 07](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks)<br>• **Bicep Cloud Platform IaC**: [Azure Cheat Sheet](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference)<br>• **dbt-checkpoint & Pre-commit Gates**: [dbt Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/dbt) |
| **Databricks Project Blueprints** | **[Azure Databricks Blueprints](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/blueprints)** | • **Omnichannel Retail & Real-Time Fraud**: [Scenario 01 & 02](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/blueprints)<br>• **Warehouse Modernization Cutover**: [Scenario 03](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/blueprints)<br>• **Declarative Pipelines & DABs**: [databricks.yml](https://github.com/santoshjammi29/data-engineering-handbook/blob/main/databricks/projects/blueprints/databricks.yml) |
| **Banking Risk Lakehouse** | **[Banking Risk & ALM Lakehouse](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/banking-risk)** | • **European Banking Regulations**: [BCBS 239 & IFRS 9 ECL Architecture](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/banking-risk)<br>• **Vectorized Treasury Cash Flows**: [ALM IRRBB Simulation](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/banking-risk)<br>• **Credit Early Warning Streaming**: [Agri Lending EWS](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/banking-risk) |
| **Spark Experiments Lab** | **[Spark Experiments](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark/experiments)** | • **1M+ Row Synthetic Skew Lab**: [1_data_skew/](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark/experiments/spark/1_data_skew)<br>• **Query Execution Plan Triage**: [2_reading_query_plans.ipynb](https://github.com/santoshjammi29/data-engineering-handbook/blob/main/pyspark/experiments/spark/2_reading_query_plans.ipynb)<br>• **Dynamic Partition Pruning**: [5_1_dynamic_partition_pruning.ipynb](https://github.com/santoshjammi29/data-engineering-handbook/blob/main/pyspark/experiments/spark/5_1_dynamic_partition_pruning.ipynb) |
| **Architectural Defense Guide** | **[Interview Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/interview-preparation)** | • **20 Knowledge Pillars**: [all_20_pillars_master_guide.md](https://github.com/santoshjammi29/data-engineering-handbook/blob/main/data-system-design/interview-preparation/pillars/all_20_pillars_master_guide.md)<br>• **100 Databricks Defense Questions**: [100_databricks_interview_defense_playbook.md](https://github.com/santoshjammi29/data-engineering-handbook/blob/main/data-system-design/interview-preparation/playbooks/100_databricks_interview_defense_playbook.md)<br>• **100 Spark Issues & Solutions**: [100_spark_data_issues_problems_and_answers.md](https://github.com/santoshjammi29/data-engineering-handbook/blob/main/data-system-design/interview-preparation/playbooks/100_spark_data_issues_problems_and_answers.md) |
| **Enterprise Cloud Security & Zero Trust** | **[The Security Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/security)** | • **Zero Trust Lakehouse Perimeter**: [Security Handbook](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/security)<br>• **Workload Identity Federation**: [Keyless OIDC CI/CD](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/security)<br>• **Unity Catalog Dynamic Masking**: [Dynamic Data Masking & RLS](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/security) |

---

<details>
<summary><strong>Contributing &amp; Quality Standards (Code-Test-Doc Triad)</strong></summary>

Every drill, exercise, notebook, and architecture guide in this repository must satisfy the **Code-Test-Doc Triad**:

1. **Theory & Mental Model**: Intuitive architectural explanation, ASCII/Mermaid flow, and production trade-offs.
2. **Executable Implementation**: 100% production-clean, runnable code with zero missing imports or broken pseudocode.
3. **Automated Assertion**: Unit test or contract assertion checking happy paths and edge cases.

Explore our 16-week structured mastery path in [`ROADMAP.md`](ROADMAP.md) and review our **Code-Test-Doc Triad** authoring rules in [`CONTRIBUTING.md`](CONTRIBUTING.md).

</details>

Licensed under the [MIT License](LICENSE).
