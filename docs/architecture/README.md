# Architecture Blueprints & Technical Deep-Dive Library

<p align="center">
  <a href="https://moderndataengineer.uk/architecture"><img src="https://img.shields.io/badge/Live_Hub-/architecture-blueviolet?style=flat-square" alt="Architecture Hub"></a>
  <a href="https://moderndataengineer.uk/whiteboards"><img src="https://img.shields.io/badge/Whiteboards-55_Blueprints-emerald?style=flat-square" alt="55 Blueprints"></a>
  <a href="https://moderndataengineer.uk/modern-stack"><img src="https://img.shields.io/badge/Simulators-6_Dynamic_Engines-blue?style=flat-square" alt="6 Simulators"></a>
</p>

> **Authoritative Technical Guides & Enterprise Blueprints for Modern Lakehouse Systems**  
> Covering Azure Synapse, Microsoft Fabric, Modern NoSQL/Vector Databases, Streaming ETL, Lakehouse FinOps, Open Storage Formats, 42 Whiteboard Blueprints, and Delta Lake Performance Optimization.

> [!NOTE]
> **2026 Production Standards**: Architectural recommendations in this library align with current enterprise lakehouse specifications: Apache Spark 3.5+ AQE runtime skew splitting, Delta Lake 3.2 Liquid Clustering & Roaring Bitmap Deletion Vectors, Apache Iceberg v2/v3 REST Catalogs, AWS S3 Express One Zone sub-10ms directory buckets, NIST SP 800-207 Zero Trust, and OWASP Top 10 for LLMs.

---

## 📚 Architectural Modules Directory

| Module | Title | Core Technologies | Focus & Key Takeaways | Direct Link |
| :---: | :--- | :--- | :--- | :--- |
| **01** | **Azure Synapse Architecture Deep-Dive** | Dedicated SQL Pools, Serverless SQL, Managed VNet | MPP architecture, 60 hash distributions, Workload Management (WLM), HTAP Synapse Link. | [`01_azure_synapse.md`](./01_azure_synapse.md) |
| **02** | **Microsoft Fabric Architecture Mastery** | OneLake, Direct Lake, Shortcuts, F-SKU Capacity | SaaS lakehouse convergence, VertiPaq memory mapping, capacity smoothing, and bursting curves. | [`02_microsoft_fabric.md`](./02_microsoft_fabric.md) |
| **03** | **Modern NoSQL & Vector Databases** | Cosmos DB, ScyllaDB, pgvector, Qdrant, Milvus | RU/s optimization, multi-region writes, vector embeddings, semantic search, and RAG architectures. | [`03_nosql_vector_db.md`](./03_nosql_vector_db.md) |
| **04** | **Modern ETL/ELT & Stream Processing** | Spark, Flink, DuckDB, Polars, Delta UniForm | In-process analytical de-clustering, Apache Arrow zero-copy memory, real-time CEP vs micro-batching. | [`04_etl_stream_proc.md`](./04_etl_stream_proc.md) |
| **05** | **Lakehouse FinOps & Cloud Cost Optimization** | Databricks System Tables, Storage Lifecycle, Spot VMs | TCO models, Serverless SQL auto-scaling, Spot instance arbitrage, and cold data lifecycle policies. | [`05_lakehouse_finops.md`](./05_lakehouse_finops.md) |
| **06** | **Enterprise Blueprints & Failure Playbooks** | End-to-End Enterprise Lakehouse Blueprints | 6 production walkthroughs + 55 Whiteboard Blueprints across 7 domains with Mermaid flows. | [`06_enterprise_blueprints.md`](./06_enterprise_blueprints.md) |
| **07** | **Open Format Storage Types Reference** | Delta Lake, Apache Iceberg, Apache Hudi, Paimon | Lakehouse metadata snapshot trees, ACID OCC, hidden partitioning, Parquet/ORC/Avro physical layouts. | [`07_open_storage_formats.md`](./07_open_storage_formats.md) |
| **08** | **6 Delta Lake Optimization Levers** | Liquid Clustering, Z-Order, OPTIMIZE, VACUUM | Benchmarking 6 Delta Lake performance and storage hygiene levers across a 50M-row dataset. | [`08_delta_optimization.md`](./08_delta_optimization.md) |
| **09** | **Databricks Technical Manual (Level 1–4)** | Split-Plane, Delta Lake, Unity Catalog, Photon, DABs | Authoritative 20-page curriculum covering foundational infrastructure to principal production architecture. | [`09_databricks_intelligence_platform_manual.md`](./09_databricks_intelligence_platform_manual.md) |
| **10** | **Production Databricks Medallion Blueprint & Triage** | Auto Loader, DLT Liquid Clustering, Unity Catalog, Spark UI Triage | Complete end-to-end Medallion design with DDL, selective salting, and step-by-step skew/spill triage. | [`10_production_databricks_medallion_blueprint_and_runbook.md`](./10_production_databricks_medallion_blueprint_and_runbook.md) |
| **Data** | **Unified Machine-Readable JSON Export** | Full Dataset JSON (`knowledge_base_export.json`) | Machine-readable export with metadata, schema tags, questions, and code snippets for SSGs and RAG. | [`knowledge_base_export.json`](./knowledge_base_export.json) |

---

## 🎨 Enterprise Whiteboards (55 Architect Blueprints across 7 Domains)

The platform provides 55 architect-grade digital whiteboard schematics across 7 domains with 5 persona perspectives (Lead Architect, Senior DE, DE, Steward, BI Analyst), available in Markdown with full details at:  
👉 **[`docs/whiteboard_diagrams/README.md`](../whiteboard_diagrams/README.md)**

1. **Compute & Optimization (11 blueprints)**: Catalyst Optimizer & Photon Engine, Shuffle & Memory Architecture, Data Skew & AQE, SaveMode Handling, Join Strategy Decision Matrix, Tungsten Spill Mechanics, Structured Streaming State Store (RocksDB), Photon vs. JVM, Broadcast & Accumulators, SQL Server Engine Internals.
2. **Storage Engines & Formats (9 blueprints)**: Delta Lake ACID Under the Hood, Apache Iceberg Open Table Format, Open Table Formats, Open File Formats, 6 Delta Optimization Levers, Lakehouse ACID Concurrency Matrix, SCD Types 1–6 in Medallion, Delta vs. Iceberg Architecture, Table Maintenance Compaction & VACUUM.
3. **Pipelines & Ingestion (12 blueprints)**: Apache Airflow Distributed Architecture, dbt Analytics Engineering DAG, Azure Data Factory Hybrid IR, Kafka Event Streaming, CDC with Debezium, Databricks Medallion Architecture, Delta Live Tables (DLT), Databricks Asset Bundles (DABs) & Serverless CI/CD, Auto Loader Ingestion, Ingestion Strategy Matrix, Streaming DLQ Recovery, Orchestration Backfill.
4. **Platform Landscape & AI (7 blueprints)**: Databricks Unified Platform Master, Enterprise RAG & Vector Data Pipelines, Governed Agentic RAG (Unity Catalog), Modern Python Data (Arrow, Polars, DuckDB), FinOps & Cloud Cost Optimization, Enterprise Edge & IoT Architecture, Multi-Region Lakehouse BCDR.
5. **Microsoft Fabric & Power BI (4 blueprints)**: Fabric Unified Architecture & OneLake, Power BI Direct Lake & VertiPaq, Power BI DAX Engine Mechanics, Fabric OneLake Shortcuts & Direct Lake Mode.
6. **Data Modeling & Architecture (4 blueprints)**: Kimball Dimensional Modeling & Star Schema, Data Vault 2.0 Enterprise Modeling, Distributed Systems Resilience & Consensus, Enterprise Data Mesh & Data Products.
7. **Governance & Security (5 blueprints)**: Unity Catalog Unified Governance & 3-Level Namespace, Microsoft Purview Unified Metadata & Catalog, Zero-Trust Access (Row Filters & Column Masks), Write-Audit-Publish (WAP) Quarantine, Enterprise CI/CD Promotion Lifecycle.

---

## 🧭 Architectural Decision Tree: Format & Engine Selection

```mermaid
flowchart TD
    Start["New Analytical Workload<br/>Specification"]

    Start --> Vol{"Data Volume & Concurrency?"}
    Vol -- "&lt; 100 GB & Single User" --> InProc["Use &lt;b>DuckDB + Polars&lt;/b><br/>(In-process, zero cluster spinup,<br/>sub-second queries)"]
    Vol -- "&gt; 1 TB & High Concurrency" --> Distributed{"Workload Pattern?"}

    Distributed -- "Batch ETL & ML Feature Prep" --> SparkEngine["Use &lt;b>Apache Spark /<br/>Databricks&lt;/b><br/>(Catalyst, Photon, Liquid<br/>Clustering, AQE Skew Split)"]
    Distributed -- "Interactive BI over Lakehouse" --> DirectLake["Use &lt;b>Fabric Direct Lake /<br/>Trino&lt;/b><br/>(In-memory VertiPaq, sub-second<br/>DAX, OneLake Shortcuts)"]
    Distributed -- "Sub-second Streaming CDC /<br/>Fraud" --> FlinkEngine["Use &lt;b>Apache Flink / Spark<br/>Structured Streaming&lt;/b><br/>(Stateful RocksDB on NVMe,<br/>continuous event processing)"]
    Distributed -- "Vector Retrieval & Agentic<br/>Context" --> VectorStore["Use &lt;b>LanceDB / pgvector /<br/>Qdrant&lt;/b><br/>(HNSW indexing, OWASP LLM<br/>sandboxed execution)"]
```

---

## 📦 Dedicated Engineering Handbooks & Sister Repositories

- ⚡ **[The PySpark Handbook (105 Production Recipes)](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark)**: 105 battle-tested PySpark & Delta Lake notebooks with Databricks Asset Bundles (DABs) IaC.
- ⚡ **[The SQL Handbook (105 Production Exercises)](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql)**: 105 production SQL exercises, MPP architectures, query tuning recipes, and incident runbooks.
- ⚡ **[The Databricks Handbook (105 Production Recipes)](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks)**: Complete Databricks Data Intelligence Platform reference covering Unity Catalog, Delta Lake 3.x, Lakeflow Jobs & DLT, DBSQL, DABs, Databricks Apps, Mosaic AI, and FinOps System Tables.
- ⚡ **[Azure Databricks Project Blueprints](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/blueprints)**: Production-grade interview and enterprise design blueprints covering Omnichannel Retail, Real-Time Fraud & AML, and Warehouse Modernization.
- ☁️ **[Azure Enterprise Cheat Sheet](https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference)**: Enterprise Azure architecture, networking, security, and governance.

---

[← Back to Central Documentation Hub](../README.md)
