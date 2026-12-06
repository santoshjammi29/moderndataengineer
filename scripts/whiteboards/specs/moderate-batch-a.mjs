const WB = (name) => `assets/whiteboards/${name}.webp`;

export const SPECS = [
  // 1. adf_hybrid_architecture.webp
  {
    file: "adf_hybrid_architecture",
    outPath: WB("adf_hybrid_architecture"),
    title: "Azure Data Factory Enterprise Hybrid Ingestion Architecture",
    subtitle: "Self-Hosted IR (Outbound TLS 443 to Service Bus), Managed VNet Private Endpoints & Key Vault Auth",
    legend: {
      solid: "Hybrid Data Copy & Staging Flow",
      dashed: "Outbound TLS 443 Control Relay & Managed Identity Auth",
    },
    boxes: [
      {
        x: 34, y: 105, w: 340, h: 250, color: "purple",
        title: "Azure Key Vault & Managed Identity",
        bullets: [
          "System-Assigned Managed Identity authenticates ADF",
          "Zero hardcoded connection strings or storage keys",
          "Secrets fetched at runtime via Private Endpoint",
        ],
      },
      {
        x: 440, y: 105, w: 580, h: 250, color: "blue",
        title: "ADF Control Plane & Azure Service Bus Relay",
        bullets: [
          "Orchestrates pipelines, tumbling windows & triggers",
          "Dispatches Copy Activity commands via Service Bus Relay",
          "Zero inbound firewall ports required on corporate network!",
        ],
      },
      {
        x: 1086, y: 105, w: 480, h: 250, color: "slate",
        title: "Azure Monitor & Log Analytics",
        bullets: [
          "Tracks DIU utilization, throughput (MB/s) & pipeline SLAs",
          "Alerts on SHIR node CPU/RAM saturation or copy retries",
        ],
      },
      {
        x: 34, y: 420, w: 340, h: 315, color: "yellow",
        title: "1. On-Premises Sources",
        subtitle: "Corporate Private Network",
        bullets: [
          "SQL Server, Oracle, SAP, SFTP & File Shares",
          "Accessed over local DB ports (1433 / 1521 / 22)",
          "Never exposed to public internet",
        ],
      },
      {
        x: 440, y: 420, w: 360, h: 315, color: "orange",
        title: "2. Self-Hosted IR (SHIR HA Cluster)",
        subtitle: "Active-Active On-Prem Nodes (2-4 VMs)",
        bullets: [
          "Pulls jobs UPWARD via Outbound TLS 443 to Service Bus",
          "Encrypts & compresses chunks before cloud uplink",
          "High-Availability automatic node failover",
        ],
      },
      {
        x: 866, y: 420, w: 340, h: 315, color: "red",
        title: "3. Azure IR (Managed VNet)",
        subtitle: "Private Endpoints + DIU Auto-Scale",
        bullets: [
          "Isolated Managed Virtual Network compute",
          "Data Integration Units (4 - 256 DIUs) scale copy throughput",
          "Private Link to ADLS Gen2, Synapse & Databricks",
        ],
      },
      {
        x: 1272, y: 420, w: 294, h: 315, color: "green",
        title: "4. ADLS Gen2 & Lakehouse",
        subtitle: "Bronze Landing Zone",
        bullets: [
          "Parquet / Delta Bronze ingestion tables",
          "Triggers downstream Databricks / Fabric notebooks",
          "Full Private Endpoint network isolation",
        ],
      },
    ],
    arrows: [
      { x1: 374, y1: 575, x2: 440, y2: 575, label: "Local DB Port" },
      { x1: 620, y1: 420, x2: 620, y2: 355, dashed: true, label: "Outbound TLS 443" },
      { x1: 374, y1: 230, x2: 440, y2: 230, dashed: true, label: "MI Secrets" },
      { x1: 1020, y1: 230, x2: 1086, y2: 230, dashed: true, label: "Metrics" },
      { x1: 800, y1: 575, x2: 866, y2: 575, label: "TLS 443" },
      { x1: 1206, y1: 575, x2: 1272, y2: 575, label: "Private Link" },
    ],
  },

  // 2. catalyst_photon_engine.webp
  {
    file: "catalyst_photon_engine",
    outPath: WB("catalyst_photon_engine"),
    title: "Apache Spark Catalyst Optimizer, AQE & Databricks Photon Engine",
    subtitle: "4-Phase Compilation (Analysis -> RBO -> CBO Physical Plan), Runtime AQE Re-Optimization & C++ Vectorization",
    legend: {
      solid: "Logical & Physical Plan Compilation Flow",
      dashed: "Runtime AQE Shuffle Stats Feedback & Operator Fallback",
    },
    boxes: [
      {
        x: 34, y: 110, w: 340, h: 255, color: "yellow",
        title: "1. Unresolved -> Resolved Plan",
        subtitle: "Analyzer + Unity Catalog",
        bullets: [
          "Parses SQL / DataFrame AST into Unresolved Logical Plan",
          "Resolves table names, column types & permissions against Catalog",
          "Outputs verified Resolved Logical Plan",
        ],
      },
      {
        x: 430, y: 110, w: 355, h: 255, color: "blue",
        title: "2. Optimized Logical Plan",
        subtitle: "Rule-Based Optimizer (RBO)",
        bullets: [
          "Predicate Pushdown to Parquet/Delta min-max stats",
          "Column Pruning, Constant Folding & Boolean Simplification",
          "Dynamic Partition Pruning (DPP) & Bloom Filters",
        ],
      },
      {
        x: 840, y: 110, w: 355, h: 255, color: "purple",
        title: "3. Physical Plan Selection",
        subtitle: "Cost-Based Optimizer (CBO)",
        bullets: [
          "Uses table row counts & column histograms",
          "Selects BHJ vs SHJ vs SMJ join strategies",
          "Plans Exchange shuffle & aggregation boundaries",
        ],
      },
      {
        x: 1250, y: 110, w: 316, h: 255, color: "orange",
        title: "4. Adaptive Query Execution",
        subtitle: "Runtime Re-Optimization (AQE)",
        bullets: [
          "Coalesces tiny post-shuffle partitions",
          "Switches SMJ -> BHJ dynamically at runtime",
          "Splits skewed shuffle partitions automatically",
        ],
      },
      {
        x: 34, y: 445, w: 745, h: 290, color: "green",
        title: "Tungsten JVM Execution Engine (Standard Spark)",
        bullets: [
          "Whole-Stage Code Generation (Janino) fuses operators into tight Java bytecode loops",
          "Off-Heap UnsafeRow binary layout reduces JVM GC overhead",
          "Limitation: 64 KB JVM bytecode limit falls back to Volcano row-at-a-time execution",
          "Handles arbitrary Python/Scala UDFs & operators not yet supported in Photon",
        ],
      },
      {
        x: 830, y: 445, w: 736, h: 290, color: "red",
        title: "Databricks Photon Engine (Native C++ Vectorized)",
        bullets: [
          "Processes columnar batches (1024+ values) using CPU SIMD (AVX2 / AVX-512) instructions",
          "Zero JVM Garbage Collection pauses on memory-intensive joins & aggregations",
          "Operator Fallback: Unsupported UDFs or legacy types seamlessly fall back to JVM Tungsten per operator",
          "2x-5x faster on SQL Warehouses, Delta MERGE & large-scale analytical scans",
        ],
      },
    ],
    arrows: [
      { x1: 374, y1: 235, x2: 430, y2: 235, label: "Catalog" },
      { x1: 785, y1: 235, x2: 840, y2: 235, label: "RBO" },
      { x1: 1195, y1: 235, x2: 1250, y2: 235, label: "CBO" },
      { x1: 1408, y1: 365, x2: 1200, y2: 445, label: "Vectorized Ops" },
      { x1: 1017, y1: 365, x2: 406, y2: 445, label: "JVM CodeGen" },
      { x1: 830, y1: 590, x2: 779, y2: 590, dashed: true, label: "Fallback" },
    ],
  },

  // 3. data_mesh_enterprise_architecture.webp
  {
    file: "data_mesh_enterprise_architecture",
    outPath: WB("data_mesh_enterprise_architecture"),
    title: "Enterprise Data Mesh Architecture (4 Core Principles)",
    subtitle: "Domain Ownership, Data as a Product, Self-Serve Platform & Federated Computational Governance",
    legend: {
      solid: "Governed Data Product Consumption Flow",
      dashed: "Self-Serve Platform Provisioning, Contracts & Telemetry",
    },
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 115, color: "purple",
        title: "Federated Computational Governance — Unity Catalog / Purview Global Policies, Lineage & ODCS Contracts",
        bullets: [
          "Automated PII classification, global RBAC/ABAC, interoperability standards, and SLA enforcement evaluated computationally across every domain.",
        ],
      },
      {
        x: 34, y: 270, w: 480, h: 255, color: "yellow",
        title: "Domain 1: Orders Data Product",
        subtitle: "Owned by Orders Engineering Team",
        bullets: [
          "Input Ports: Debezium CDC + Payment Events",
          "Output Port: gold.orders_v2 (Delta + Data Contract)",
          "Published SLA: 99.9% freshness < 15m, zero null PKs",
        ],
      },
      {
        x: 560, y: 270, w: 480, h: 255, color: "blue",
        title: "Domain 2: Customer 360 Data Product",
        subtitle: "Owned by CRM / Identity Domain",
        bullets: [
          "Input Ports: CRM Events + KYC Master",
          "Output Port: gold.customer_360_v1 (SCD2 + PII Mask)",
          "Published SLA: Hourly refresh, GDPR delete compliance",
        ],
      },
      {
        x: 1086, y: 270, w: 480, h: 255, color: "green",
        title: "Domain 3: Executive Analytics & AI",
        subtitle: "Cross-Domain Consumer Product",
        bullets: [
          "Consumes Orders & Customer 360 via governed Output Ports",
          "Zero direct access to internal domain Bronze/Silver tables",
          "Serves BI dashboards, Risk marts & ML Feature Stores",
        ],
      },
      {
        x: 34, y: 590, w: 480, h: 165, color: "slate",
        title: "Self-Serve Storage & Compute Templates",
        bullets: [
          "Terraform / Bicep + DABs blueprints provision isolated domain catalogs & serverless compute in minutes",
        ],
      },
      {
        x: 560, y: 590, w: 480, h: 165, color: "orange",
        title: "CI/CD, Data Contracts & DQ Gate",
        bullets: [
          "Automated dbt / pytest / ODCS contract validation blocks breaking schema changes in PRs",
        ],
      },
      {
        x: 1086, y: 590, w: 480, h: 165, color: "red",
        title: "Observability & FinOps Telemetry",
        bullets: [
          "Centralized lineage, freshness SLO alerts & domain-level chargeback via system.billing.usage",
        ],
      },
    ],
    arrows: [
      { x1: 514, y1: 395, x2: 560, y2: 395, label: "Output Port" },
      { x1: 1040, y1: 395, x2: 1086, y2: 395, label: "Output Port" },
      { x1: 274, y1: 215, x2: 274, y2: 270, dashed: true, label: "Policies" },
      { x1: 800, y1: 215, x2: 800, y2: 270, dashed: true, label: "Catalog" },
      { x1: 1326, y1: 215, x2: 1326, y2: 270, dashed: true, label: "RBAC" },
      { x1: 274, y1: 590, x2: 274, y2: 525, dashed: true, label: "Provision Storage & Compute" },
      { x1: 800, y1: 590, x2: 800, y2: 525, dashed: true, label: "Run Contract & DQ Gates" },
      { x1: 1326, y1: 525, x2: 1326, y2: 590, dashed: true, label: "Emit FinOps & SLA Telemetry" },
    ],
  },

  // 4. databricks_dabs_devops_pipeline.webp
  {
    file: "databricks_dabs_devops_pipeline",
    outPath: WB("databricks_dabs_devops_pipeline"),
    title: "Databricks Asset Bundles (DABs) & Serverless CI/CD Architecture",
    subtitle: "Git Feature Branch -> Early Security/Secret Gate -> PR Validation -> Dev -> Staging -> Prod OIDC",
    legend: {
      solid: "Bundle Promotion & Deployment Pipeline",
      dashed: "OIDC Auth, Security Scanning & Catalog Isolation",
    },
    boxes: [
      {
        x: 34, y: 115, w: 300, h: 280, color: "yellow",
        title: "1. Git Feature Branch",
        subtitle: "databricks.yml + src/ + tests/",
        bullets: [
          "Author notebooks, Lakeflow pipelines & job specs as IaC",
          "Local validation: databricks bundle validate -t dev",
          "Open Pull Request to main branch",
        ],
      },
      {
        x: 394, y: 115, w: 370, h: 280, color: "red",
        title: "2. Early CI & Security Gate (PR)",
        subtitle: "Runs BEFORE Any Cloud Deploy",
        bullets: [
          "Gitleaks secret scan + Trivy IaC scan + Ruff lint",
          "Pytest unit tests (local PySpark / mock)",
          "databricks bundle validate across dev/staging/prod",
        ],
      },
      {
        x: 824, y: 115, w: 340, h: 280, color: "blue",
        title: "3. Dev & Staging Targets",
        subtitle: "Isolated UC Catalogs",
        bullets: [
          "databricks bundle deploy -t dev (isolated catalog dev_catalog)",
          "Integration & data quality tests in staging_catalog",
          "Keyless GitHub Actions OIDC -> Service Principal",
        ],
      },
      {
        x: 1224, y: 115, w: 342, h: 280, color: "green",
        title: "4. Production Target (Gated)",
        subtitle: "Manual Approval + OIDC",
        bullets: [
          "databricks bundle deploy -t prod (mode: production)",
          "Runs strictly as Production Service Principal (run_as)",
          "Immutable prod_catalog + instant Git revert rollback",
        ],
      },
      {
        x: 34, y: 465, w: 1532, h: 270, color: "slate",
        title: "Verified databricks.yml Multi-Environment Bundle Structure",
        code: [
          "bundle:",
          "  name: enterprise_lakehouse_pipeline",
          "targets:",
          "  dev:     { mode: development, default: true,  variables: { catalog: dev_catalog } }",
          "  staging: { mode: production,  run_as: { service_principal_name: sp-staging }, variables: { catalog: staging_catalog } }",
          "  prod:    { mode: production,  run_as: { service_principal_name: sp-prod },    variables: { catalog: prod_catalog } }",
        ],
      },
    ],
    arrows: [
      { x1: 334, y1: 255, x2: 394, y2: 255, label: "Open PR" },
      { x1: 764, y1: 255, x2: 824, y2: 255, label: "Merge -> CI" },
      { x1: 1164, y1: 255, x2: 1224, y2: 255, label: "Approval" },
      { x1: 994, y1: 395, x2: 994, y2: 465, dashed: true, label: "Target Vars" },
      { x1: 1395, y1: 395, x2: 1395, y2: 465, dashed: true, label: "run_as SP" },
    ],
  },

  // 5. databricks_ecosystem_landscape.webp
  {
    file: "databricks_ecosystem_landscape",
    outPath: WB("databricks_ecosystem_landscape"),
    title: "Databricks Data Intelligence Platform — Ecosystem Architecture",
    subtitle: "Delta Lake 3.x + Unity Catalog + Lakeflow + Photon SQL + Mosaic AI + System Tables",
    legend: {
      solid: "Lakehouse Ingestion, Compute & Serving Flow",
      dashed: "Unity Catalog Governance & System Tables Telemetry",
    },
    boxes: [
      {
        x: 34, y: 100, w: 492, h: 185, color: "green",
        title: "BI & Analytical Serving",
        bullets: [
          "Databricks AI/BI Dashboards & Genie",
          "Power BI / Tableau (via DBSQL DirectQuery)",
          "Delta Sharing (Open cross-cloud sharing)",
        ],
      },
      {
        x: 554, y: 100, w: 492, h: 185, color: "purple",
        title: "Mosaic AI & Feature Serving",
        bullets: [
          "Model Serving (Foundation & Custom LLMs)",
          "Vector Search (Delta Sync + ACLs) & MLflow",
          "Online Tables & Feature Engineering in UC",
        ],
      },
      {
        x: 1074, y: 100, w: 492, h: 185, color: "blue",
        title: "Databricks Apps & Lakebase",
        bullets: [
          "Serverless Streamlit / Dash / React Apps",
          "Lakebase managed OLTP Postgres sync",
          "Governed by Entra ID / Okta SSO",
        ],
      },
      {
        x: 34, y: 335, w: 492, h: 205, color: "red",
        title: "Compute Engines (Serverless + Photon)",
        bullets: [
          "Databricks SQL (DBSQL) Serverless Warehouses",
          "All-Purpose & Automated Job Clusters (DBR 15.4+)",
          "Photon C++ Vectorized Engine + Spark 3.5+/4.0",
        ],
      },
      {
        x: 554, y: 335, w: 492, h: 205, color: "purple",
        title: "Unity Catalog (Unified Governance)",
        bullets: [
          "3-Level Namespace: catalog.schema.table / volume",
          "Fine-grained RLS, Column Masking & Column Lineage",
          "System Tables: system.access.audit & system.billing.usage",
        ],
      },
      {
        x: 1074, y: 335, w: 492, h: 205, color: "orange",
        title: "Lakeflow (Ingestion, DLT & Jobs)",
        bullets: [
          "Lakeflow Connect (SaaS/OLTP CDC) & Auto Loader",
          "Lakeflow Declarative Pipelines (DLT) Streaming & MVs",
          "Lakeflow Jobs Orchestration & DABs CI/CD",
        ],
      },
      {
        x: 34, y: 590, w: 1532, h: 165, color: "yellow",
        title: "Open Storage Foundation — Delta Lake 3.2+ (Liquid Clustering, Deletion Vectors, UniForm) on ADLS Gen2 / S3 / GCS",
        bullets: [
          "All data lives in your own cloud object storage in open Parquet/Delta format • Zero proprietary lock-in • UniForm exposes Iceberg metadata automatically.",
        ],
      },
    ],
    arrows: [
      { x1: 280, y1: 590, x2: 280, y2: 540 },
      { x1: 800, y1: 540, x2: 800, y2: 590, dashed: true, label: "Govern" },
      { x1: 1320, y1: 540, x2: 1320, y2: 590, label: "Ingest" },
      { x1: 280, y1: 335, x2: 280, y2: 285, label: "DBSQL" },
      { x1: 800, y1: 335, x2: 800, y2: 285, dashed: true, label: "UC Grants" },
      { x1: 1320, y1: 335, x2: 1320, y2: 285, label: "Serve" },
    ],
  },

  // 6. databricks_medallion_architecture.webp
  {
    file: "databricks_medallion_architecture",
    outPath: WB("databricks_medallion_architecture"),
    title: "Databricks Medallion Lakehouse Architecture (Bronze -> Silver -> Gold)",
    subtitle: "Auto Loader Ingestion, Lakeflow Compute Across All 3 Tiers, Unity Catalog Governance & DBSQL Serving",
    legend: {
      solid: "Medallion Data Refinement & BI Serving Flow",
      dashed: "Unity Catalog Governance & Job Orchestration",
    },
    boxes: [
      {
        x: 34, y: 100, w: 740, h: 115, color: "red",
        title: "Lakeflow Jobs & Serverless Compute (Orchestrates Bronze, Silver & Gold)",
        bullets: ["Triggers Auto Loader ingestion, Silver MERGE/DLT transforms, and Gold aggregations with automated retries."],
      },
      {
        x: 826, y: 100, w: 740, h: 115, color: "purple",
        title: "Unity Catalog (3-Level Namespace, Lineage, RLS & Column Masking)",
        bullets: ["Governs Bronze, Silver & Gold schemas centrally; logs every access to system.access.audit."],
      },
      {
        x: 34, y: 285, w: 330, h: 455, color: "yellow",
        title: "1. Bronze (Raw Immutable)",
        subtitle: "Auto Loader / CDC Landing",
        bullets: [
          "Append-only raw source fidelity",
          "Preserves _rescued_data & ingestion metadata",
          "Enables full historical replay without hitting OLTP",
          "Delta Liquid Clustering on ingest_date",
        ],
      },
      {
        x: 416, y: 285, w: 350, h: 455, color: "blue",
        title: "2. Silver (Conformed & Clean)",
        subtitle: "Deduplicated Enterprise Model",
        bullets: [
          "Schema enforcement, type casting & null handling",
          "Deduplication & SCD Type 2 via Delta MERGE / DLT",
          "Quarantines invalid records via DQ expectations",
          "Deletion Vectors enabled for fast upserts",
        ],
      },
      {
        x: 818, y: 285, w: 350, h: 455, color: "green",
        title: "3. Gold (Business Marts)",
        subtitle: "Star Schema & Feature Tables",
        bullets: [
          "Pre-aggregated KPIs, dimensional facts & dims",
          "Liquid Clustered by high-frequency BI filter keys",
          "Data Contracts & versioned consumer SLAs",
          "Powers BI, Regulatory Reporting & Mosaic AI",
        ],
      },
      {
        x: 1220, y: 285, w: 346, h: 455, color: "slate",
        title: "4. Serving & Consumption",
        subtitle: "Databricks SQL & AI/BI",
        bullets: [
          "Serverless DBSQL Warehouses (Photon C++)",
          "Power BI / Tableau via DBSQL DirectQuery",
          "Databricks AI/BI Dashboards & Genie",
          "Delta Sharing & ML Model Serving",
        ],
      },
    ],
    arrows: [
      { x1: 364, y1: 510, x2: 416, y2: 510, label: "Cleanse" },
      { x1: 766, y1: 510, x2: 818, y2: 510, label: "Aggregate" },
      { x1: 1168, y1: 510, x2: 1220, y2: 510, label: "DBSQL" },
      { x1: 199, y1: 215, x2: 199, y2: 285, dashed: true, label: "Ingest" },
      { x1: 550, y1: 215, x2: 550, y2: 285, dashed: true, label: "Transform" },
      { x1: 680, y1: 215, x2: 940, y2: 285, dashed: true, label: "Publish" },
      { x1: 1030, y1: 215, x2: 1030, y2: 285, dashed: true, label: "UC Grants" },
      { x1: 1393, y1: 215, x2: 1393, y2: 285, dashed: true, label: "RLS/Audit" },
    ],
  },

  // 7. databricks_optimization_techniques_architecture.webp
  {
    file: "databricks_optimization_techniques_architecture",
    outPath: WB("databricks_optimization_techniques_architecture"),
    title: "6 Delta Lake 3.2+ Optimization Techniques: Performance & Storage Hygiene",
    subtitle: "Liquid Clustering, Deletion Vectors, OPTIMIZE Compaction, VACUUM, Data Skipping & Predictive Optimization",
    hideLegend: true,
    boxes: [
      {
        x: 34, y: 100, w: 492, h: 350, color: "blue",
        title: "1. Liquid Clustering (CLUSTER BY)",
        bullets: [
          "Replaces legacy Hive Partitioning + Z-ORDER BY",
          "Hilbert space-filling curves cluster data incrementally",
          "Metadata-only key evolution (ALTER TABLE ... CLUSTER BY) with zero full-table rewrite",
        ],
        code: ["CREATE TABLE silver.orders (...)", "CLUSTER BY (customer_id, order_date);"],
      },
      {
        x: 554, y: 100, w: 492, h: 350, color: "purple",
        title: "2. Deletion Vectors (Roaring Bitmaps)",
        bullets: [
          "Marks deleted/updated rows in tiny .bin files instead of rewriting 128MB Parquet files",
          "5x-10x faster MERGE, UPDATE & DELETE (Merge-on-Read)",
          "Enables Row-Level Concurrency; materialized during OPTIMIZE",
        ],
        code: ["ALTER TABLE silver.orders SET TBLPROPERTIES", "  ('delta.enableDeletionVectors' = 'true');"],
      },
      {
        x: 1074, y: 100, w: 492, h: 350, color: "green",
        title: "3. OPTIMIZE Bin-Packing Compaction",
        bullets: [
          "Merges thousands of small 1MB-10MB streaming files into optimal 128MB-1GB Parquet files",
          "Eliminates cloud object storage LIST/GET API overhead",
          "Physically purges soft-deleted Deletion Vector rows",
        ],
        code: ["OPTIMIZE silver.orders", "WHERE order_date >= current_date() - 7;"],
      },
      {
        x: 34, y: 480, w: 492, h: 350, color: "yellow",
        title: "4. VACUUM Storage Hygiene",
        bullets: [
          "Deletes unreferenced stale Parquet files older than retention threshold (default 168 hours / 7 days)",
          "Never run RETAIN 0 HOURS on active tables (corrupts concurrent readers & breaks Time Travel)",
          "Always preview first with VACUUM ... DRY RUN",
        ],
        code: ["VACUUM silver.orders RETAIN 168 HOURS DRY RUN;", "VACUUM silver.orders RETAIN 168 HOURS;"],
      },
      {
        x: 554, y: 480, w: 492, h: 350, color: "orange",
        title: "5. Data Skipping & Column Statistics",
        bullets: [
          "Delta automatically records min/max/null counts for first 32 columns per Parquet file in _delta_log",
          "Put high-selectivity filter keys in first 32 columns; avoid stats on wide JSON/TEXT blobs",
          "ANALYZE TABLE computes CBO table stats for Catalyst joins",
        ],
        code: ["ANALYZE TABLE silver.orders", "COMPUTE STATISTICS FOR ALL COLUMNS;"],
      },
      {
        x: 1074, y: 480, w: 492, h: 350, color: "red",
        title: "6. Predictive Optimization (Unity Catalog)",
        bullets: [
          "Autonomous serverless maintenance for UC Managed Tables",
          "Automatically schedules OPTIMIZE, Liquid Clustering, VACUUM & ANALYZE based on query workload",
          "Zero manual cron tuning; billed transparently in system.billing.usage",
        ],
        code: ["ALTER CATALOG prod_lakehouse", "ENABLE PREDICTIVE OPTIMIZATION;"],
      },
    ],
    arrows: [],
  },

  // 8. delta_lake_mechanism.webp
  {
    file: "delta_lake_mechanism",
    outPath: WB("delta_lake_mechanism"),
    title: "How Delta Lake Works Under the Hood",
    subtitle: "20-Digit Atomic Transaction Log, _last_checkpoint, Snapshot State Reconstruction, OCC & Time Travel",
    legend: {
      solid: "Atomic Write, State Reconstruction & Query Flow",
      dashed: "Checkpoint Pointer & Time Travel Snapshot Lookup",
    },
    boxes: [
      {
        x: 34, y: 110, w: 470, h: 625, color: "yellow",
        title: "1. Atomic Commit Protocol (OCC)",
        subtitle: "Zero Partial Writes on Object Storage",
        bullets: [
          "Step A: Writer writes new Parquet data files + optional Deletion Vector (.bin) files to cloud storage.",
          "Step B: Writer attempts atomic putIfAbsent / conditional write of next 20-digit commit JSON (000...00101.json).",
          "Step C: If another writer won v101, OCC checks conflict rules (WriteSerializable / Row-Level Concurrency) and retries as v102.",
          "Uncommitted orphan files are invisible to readers & cleaned by VACUUM.",
        ],
        code: [
          "_delta_log/",
          "  00000000000000000099.json",
          "  00000000000000000100.checkpoint.parquet",
          "  00000000000000000101.json",
          "  _last_checkpoint  -> { version: 100 }",
        ],
      },
      {
        x: 564, y: 110, w: 490, h: 625, color: "blue",
        title: "2. Snapshot State Reconstruction",
        subtitle: "Fast Metadata Replay (No Full Directory Scan)",
        bullets: [
          "Step 1: Reader reads tiny _last_checkpoint pointer (e.g., version 100; Delta 3.x default checkpoint interval = 100 commits).",
          "Step 2: Loads Parquet checkpoint (all active AddFile actions & min/max stats up to v100).",
          "Step 3: Replays only delta JSON commits after v100 (e.g. v101) to materialize exact current table state.",
          "Step 4: Applies min/max Data Skipping to prune 95%+ of Parquet files before opening a single byte of data!",
        ],
      },
      {
        x: 1114, y: 110, w: 452, h: 625, color: "green",
        title: "3. Time Travel & Instant Rollback",
        subtitle: "Immutable Historical Snapshots",
        bullets: [
          "Reconstructing state at any historical version N replays _delta_log only up to N.json.",
          "Enables reproducible ML training, regulatory audits & 1-second bad-deploy recovery.",
          "RESTORE TABLE appends a new commit restoring prior AddFile pointers (zero data copy!).",
        ],
        code: [
          "-- Audit historical snapshot",
          "SELECT * FROM silver.orders VERSION AS OF 95;",
          "SELECT * FROM silver.orders",
          "  TIMESTAMP AS OF '2026-11-01 00:00:00';",
          "",
          "-- Instant zero-copy rollback",
          "RESTORE TABLE silver.orders TO VERSION AS OF 95;",
        ],
      },
    ],
    arrows: [
      { x1: 504, y1: 420, x2: 564, y2: 420, label: "putIfAbsent" },
      { x1: 1054, y1: 420, x2: 1114, y2: 420, dashed: true, label: "Replay to vN" },
    ],
  },

  // 9. delta_lake_vs_iceberg_architecture.webp
  {
    file: "delta_lake_vs_iceberg_architecture",
    outPath: WB("delta_lake_vs_iceberg_architecture"),
    title: "Delta Lake 3.2+ vs Apache Iceberg 1.5+ — Metadata & Storage Architecture",
    subtitle: "Linear Transaction Log + Liquid Clustering + UniForm vs 3-Tier Snapshot Tree + Hidden Partitioning",
    hideLegend: true,
    boxes: [
      {
        x: 34, y: 100, w: 750, h: 520, color: "blue",
        title: "Delta Lake 3.2+ Architecture",
        subtitle: "Linear _delta_log + Liquid Clustering + Deletion Vectors",
        bullets: [
          "Pointer: _last_checkpoint points to latest checkpoint.parquet (every 100 commits in Delta 3.x)",
          "Commits: 20-digit JSON files (00000000000000000000.json) listing AddFile / RemoveFile actions",
          "Deletes: Deletion Vectors (compact .bin Roaring Bitmaps) for fast Merge-on-Read",
          "Layout Evolution: Liquid Clustering (CLUSTER BY) evolves keys in-place without full rewrite",
          "Interoperability: Delta UniForm auto-generates Iceberg metadata for Snowflake / Trino / BigQuery",
        ],
        badges: [{ text: "Liquid Clustering", color: "blue" }, { text: "Deletion Vectors", color: "purple" }, { text: "UniForm", color: "green" }],
      },
      {
        x: 816, y: 100, w: 750, h: 520, color: "purple",
        title: "Apache Iceberg 1.5+ Architecture",
        subtitle: "3-Tier Snapshot Tree + Hidden Partitioning + REST Catalog",
        bullets: [
          "Pointer: Catalog (REST / Glue / Unity Catalog) atomically swaps pointer to current metadata.json",
          "Metadata Tree: metadata.json -> Manifest List (Avro) -> Manifest Files (Avro) -> *.parquet data files",
          "Deletes: Positional & Equality Delete Files (Parquet/ORC/Avro, defaulting to Parquet)",
          "Schema & Partition Evolution: Field-ID based, 100% metadata-only (zero rewrite)",
          "Interoperability: Native multi-engine ecosystem (Spark, Trino, Flink, Snowflake, BigQuery, DuckDB)",
        ],
        badges: [{ text: "Hidden Partitioning", color: "purple" }, { text: "Field-ID Schema", color: "blue" }, { text: "REST Catalog", color: "green" }],
      },
      {
        x: 34, y: 650, w: 1532, h: 195, color: "green",
        title: "Convergence: Delta UniForm & Apache XTable — One Parquet Copy, Multiple Table Format Views",
        bullets: [
          "Both formats store open *.parquet files on ADLS Gen2 / S3 / GCS. Choose Delta Lake when Databricks/Photon/Fabric is primary (enable UniForm for Iceberg readers); choose Iceberg for heterogeneous Trino/Flink/Snowflake/BigQuery estates.",
        ],
      },
    ],
    arrows: [
      { x1: 409, y1: 620, x2: 409, y2: 650 },
      { x1: 1191, y1: 620, x2: 1191, y2: 650 },
    ],
  },

  // 10. fabric_onelake_architecture.webp
  {
    file: "fabric_onelake_architecture",
    outPath: WB("fabric_onelake_architecture"),
    title: "Microsoft Fabric & OneLake Unified Lakehouse Architecture",
    subtitle: "Single Delta-Parquet Copy, Cross-Cloud Shortcuts, Real-Time Eventhouse Sync & Capacity Governance",
    legend: {
      solid: "OneLake Delta-Parquet Data & Shortcut Flow",
      dashed: "Workspace RBAC, Purview Governance & Capacity CU Control",
    },
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 115, color: "purple",
        title: "Microsoft Purview & Workspace RBAC (Admin, Member, Contributor, Viewer) + Fabric Capacity Admin",
        bullets: [
          "Centralized sensitivity labels, lineage & endorsement • Capacity Admin governs F-SKU Capacity Units (CUs), burst smoothing & throttling independently of Workspace RBAC.",
        ],
      },
      {
        x: 34, y: 270, w: 340, h: 465, color: "yellow",
        title: "1. Ingestion & Shortcuts",
        bullets: [
          "Data Factory Pipelines & Dataflows Gen2",
          "OneLake Shortcuts (Zero-Copy virtual links to ADLS Gen2, AWS S3, GCS & Dataverse)",
          "Eventstreams ingest Kafka / Event Hubs real-time feeds",
        ],
      },
      {
        x: 428, y: 270, w: 370, h: 465, color: "blue",
        title: "2. OneLake Unified Storage",
        subtitle: "One Copy of Open Delta-Parquet",
        bullets: [
          "Tenant-wide ADLS Gen2-compatible virtual lake",
          "Lakehouse Tables (Delta + V-Order) & Unstructured Files",
          "Eventhouse OneLake Availability automatically syncs KQL telemetry INTO OneLake as Delta tables!",
        ],
      },
      {
        x: 852, y: 270, w: 350, h: 465, color: "red",
        title: "3. Multi-Engine Compute",
        subtitle: "Shared F-SKU Capacity Pool",
        bullets: [
          "Fabric Spark (Notebooks & Lakehouse ELT)",
          "Fabric Data Warehouse (T-SQL Polaris MPP engine)",
          "Real-Time Intelligence (KQL Eventhouse)",
          "CU Smoothing spreads burst peaks over 24h (bg) / 5m (interactive)",
        ],
      },
      {
        x: 1256, y: 270, w: 310, h: 465, color: "green",
        title: "4. Power BI Direct Lake",
        subtitle: "Zero Scheduled Import Refresh",
        bullets: [
          "Reads V-Order Delta Parquet straight from OneLake into VertiPaq RAM",
          "Eliminates scheduled Import refresh CUs & data duplication",
          "Falls back to DirectQuery only when guardrails or Lakehouse RLS apply",
        ],
      },
    ],
    arrows: [
      { x1: 374, y1: 500, x2: 428, y2: 500, label: "Zero-Copy" },
      { x1: 798, y1: 455, x2: 852, y2: 455, label: "Read/Write" },
      { x1: 852, y1: 545, x2: 798, y2: 545, label: "KQL -> Delta" },
      { x1: 1202, y1: 500, x2: 1256, y2: 500, label: "Direct Lake" },
      { x1: 613, y1: 215, x2: 613, y2: 270, dashed: true, label: "OneLake RBAC" },
      { x1: 1027, y1: 215, x2: 1027, y2: 270, dashed: true, label: "Capacity CUs" },
    ],
  },

  // 11. fabric_onelake_direct_lake_architecture.webp
  {
    file: "fabric_onelake_direct_lake_architecture",
    outPath: WB("fabric_onelake_direct_lake_architecture"),
    title: "Microsoft Fabric OneLake & Power BI Direct Lake Mode",
    subtitle: "Zero-Copy Shortcuts, V-Order Delta Parquet, Framing vs On-Demand VertiPaq Loading & Fallback",
    legend: {
      solid: "Data Flow",
      dashed: "Control Flow / Framing Sync / Fallback",
    },
    legendPos: { left: 52, bottom: 26, width: 390 },
    sections: [
      { x: 52, y: 128, w: 430, title: "Comparative Architectural Modes" },
      { x: 538, y: 128, w: 524, title: "Direct Lake Architecture" },
      { x: 1118, y: 128, w: 430, title: "FinOps & Operational Guardrails" },
    ],
    boxes: [
      {
        x: 52, y: 170, w: 430, h: 258, color: "red",
        title: "Import Mode (Legacy Semantic Copy)",
        bullets: [
          "Full data copy into Power BI cache",
          "High CU consumption during scheduled refresh",
          "Semantic-layer data duplication across stores",
          "Scheduled refresh latency lag",
        ],
      },
      {
        x: 52, y: 454, w: 430, h: 240, color: "yellow",
        title: "DirectQuery Mode (No Cache)",
        bullets: [
          "No data copy (queries push down to SQL)",
          "Slow DAX query translation to SQL",
          "High warehouse / SQL endpoint compute load",
          "Concurrency bottlenecks under BI load",
        ],
      },
      {
        x: 538, y: 170, w: 524, h: 696, color: "mint",
        title: "Direct Lake Mode (Gold Standard)",
        pad: "16px 22px",
      },
      {
        x: 572, y: 234, w: 456, h: 146, color: "green", center: true,
        title: "Zero-Copy OneLake Shortcuts",
        body: "Virtual symlinks to ADLS Gen2 / S3 / GCS Delta Parquet files (V-Order optimized) — no semantic copy; upstream Bronze -> Silver -> Gold ETL still runs in Spark/dbt",
      },
      {
        x: 572, y: 446, w: 456, h: 158, color: "green", center: true,
        title: "VertiPaq On-Demand Column Loading",
        body: "First DAX query transcodes ONLY referenced Delta Parquet columns into VertiPaq RAM on-demand, delivering Import-mode speed with near real-time freshness",
      },
      {
        x: 572, y: 672, w: 456, h: 164, color: "blue", center: true,
        title: "Metadata Framing Operation",
        body: "Lightweight metadata sync binds Semantic Model to latest Delta commit version in milliseconds (separate from column loading — does NOT load data into RAM)",
      },
      {
        x: 1118, y: 170, w: 430, h: 258, color: "purple",
        title: "Decoupled FinOps",
        bullets: [
          "OneLake storage costs remain constant per GB",
          "Decoupled from query-time compute Capacity Units (CUs)",
          "Eliminates duplicate semantic-model storage",
          "Predictable enterprise capacity budgeting",
        ],
      },
      {
        x: 1118, y: 454, w: 430, h: 244, color: "blue",
        title: "Automatic Fallback Guardrail",
        bullets: [
          "Graceful fallback to DirectQuery (SQL Endpoint)",
          "Triggers ONLY if F-SKU row/memory guardrails exceeded or SQL views queried",
          "Model-level RLS stays in Direct Lake; Lakehouse SQL RLS/OLS triggers fallback",
        ],
      },
    ],
    arrows: [
      { x1: 772, y1: 380, x2: 772, y2: 446 },
      { x1: 828, y1: 446, x2: 828, y2: 380 },
      { x1: 772, y1: 604, x2: 772, y2: 672, dashed: true, color: "#2B5B84" },
      { x1: 828, y1: 672, x2: 828, y2: 604, dashed: true, color: "#2B5B84" },
      { points: [[1333, 698], [1333, 754], [1028, 754]], dashed: true, color: "#2B5B84" },
    ],
  },

  // 12. kimball_dimensional_star_schema.webp
  {
    file: "kimball_dimensional_star_schema",
    outPath: WB("kimball_dimensional_star_schema"),
    title: "Kimball Dimensional Star Schema & Enterprise Bus Matrix in Lakehouses",
    subtitle: "4-Step Dimensional Design, Conformed Dimensions, FactSales (All FKs), SCD2 & Photon Star Joins",
    legend: {
      solid: "Foreign Key -> Surrogate Key Star Join",
      dashed: "Enterprise Bus Matrix Conformance",
    },
    boxes: [
      {
        x: 34, y: 105, w: 360, h: 255, color: "blue",
        title: "DimCustomer (SCD Type 2)",
        bullets: [
          "PK: CustomerSK (Surrogate Key)",
          "NK: CustomerID, Name, Segment, Region",
          "ValidFrom, ValidTo, IsCurrent",
          "Current-State View: WHERE IsCurrent = 1",
        ],
      },
      {
        x: 454, y: 105, w: 360, h: 255, color: "green",
        title: "DimProduct",
        bullets: [
          "PK: ProductSK (Surrogate Key)",
          "SKU, Category, Subcategory, Brand",
          "Broadcasted (<100MB) via Spark BHJ",
        ],
      },
      {
        x: 874, y: 105, w: 320, h: 255, color: "yellow",
        title: "DimDate (Conformed)",
        bullets: [
          "PK: DateSK (YYYYMMDD int)",
          "Calendar & Fiscal Year/Quarter/Month",
          "Drives Delta Partition / Liquid Pruning",
        ],
      },
      {
        x: 1244, y: 105, w: 322, h: 255, color: "orange",
        title: "DimStore (Conformed)",
        bullets: [
          "PK: StoreSK (Surrogate Key)",
          "StoreCode, City, Country, Channel",
          "Joins cleanly to FactSales.StoreSK!",
        ],
      },
      {
        x: 390, y: 425, w: 560, h: 300, color: "red",
        title: "FactSales (Transaction Grain: 1 Row = 1 Order Line)",
        subtitle: "All 4 Conformed Foreign Keys Explicitly Present",
        bullets: [
          "FKs: CustomerSK, ProductSK, DateSK, StoreSK (All 4 matched!)",
          "Degenerate Dimension: OrderNumber",
          "Additive Measures: Quantity, GrossAmount, Discount, NetRevenue",
          "Lakehouse Optimization: Liquid Clustered on (DateSK, StoreSK) + Bloom Filter / DPP pushdown",
        ],
      },
      {
        x: 1010, y: 425, w: 556, h: 300, color: "purple",
        title: "Kimball 4-Step Process & 3 Fact Archetypes",
        bullets: [
          "4 Steps: 1) Business Process -> 2) Declare Grain -> 3) Conformed Dimensions -> 4) Numeric Facts",
          "Transaction Fact (Orders), Periodic Snapshot (Daily Inventory), Accumulating Snapshot (Order Lifecycle)",
          "Enterprise Bus Matrix aligns conformed dims across Sales, Inventory & Finance marts",
        ],
      },
    ],
    arrows: [
      { x1: 214, y1: 360, x2: 460, y2: 425, label: "CustomerSK" },
      { x1: 634, y1: 360, x2: 634, y2: 425, label: "ProductSK" },
      { x1: 1034, y1: 360, x2: 810, y2: 425, label: "DateSK" },
      { x1: 1405, y1: 360, x2: 950, y2: 465, label: "StoreSK" },
      { x1: 950, y1: 575, x2: 1010, y2: 575, dashed: true, label: "Bus Matrix" },
    ],
  },

  // 13. lakehouse_cicd_promotion_lifecycle_architecture.webp
  {
    file: "lakehouse_cicd_promotion_lifecycle_architecture",
    outPath: WB("lakehouse_cicd_promotion_lifecycle_architecture"),
    title: "Enterprise Lakehouse CI/CD Multi-Environment Promotion & Rollback Flow",
    subtitle: "Git Feature Branch -> PR Validation & Secret Scan -> Staging Integration -> Prod Deploy & Dual Rollback",
    legend: {
      solid: "Code & Bundle Promotion Flow",
      dashed: "Validation Gates, Service Principal Auth & Rollback",
    },
    boxes: [
      {
        x: 34, y: 110, w: 340, h: 430, color: "yellow",
        title: "1. Local Dev & PR",
        subtitle: "Single Branch: feat/new-logic",
        bullets: [
          "1. Edit notebooks, dbt models & databricks.yml",
          "2. Run local check: databricks bundle validate -t dev",
          "3. Open Pull Request -> triggers GitHub Actions CI",
        ],
      },
      {
        x: 434, y: 110, w: 350, h: 430, color: "blue",
        title: "2. Automated CI Gate",
        subtitle: "Gitleaks + Pytest + dbt Slim CI",
        bullets: [
          "Secret scan (Gitleaks) + Ruff lint + SQLFluff",
          "Unit tests & ODCS schema contract checks",
          "dbt build --select state:modified+ --defer",
          "Blocks merge on any test or contract failure",
        ],
      },
      {
        x: 844, y: 110, w: 340, h: 430, color: "purple",
        title: "3. Staging Deployment",
        subtitle: "sp-staging Service Principal",
        bullets: [
          "databricks bundle deploy -t staging",
          "Runs end-to-end integration tests on staging_catalog",
          "Verifies data quality assertions & row-count bounds",
        ],
      },
      {
        x: 1244, y: 110, w: 322, h: 430, color: "green",
        title: "4. Production Release",
        subtitle: "Approval Gate + sp-prod",
        bullets: [
          "Manual release approval + OIDC short-lived token",
          "databricks bundle deploy -t prod (valid CLI flag!)",
          "Deploys to prod_catalog with automated smoke tests",
        ],
      },
      {
        x: 34, y: 590, w: 750, h: 155, color: "red",
        title: "Code Rollback: Instant Git Revert + Bundle Redeploy",
        bullets: [
          "Revert commit on main -> CI redeploys prior immutable artifact via databricks bundle deploy -t prod.",
        ],
      },
      {
        x: 816, y: 590, w: 750, h: 155, color: "orange",
        title: "Data Rollback (Distinct!): Delta RESTORE vs Blue/Green Alias Swap",
        bullets: [
          "In-place rollback: RESTORE TABLE prod.orders TO VERSION AS OF <good_ver> • Zero-downtime swap: Blue/Green table alias pointer switch.",
        ],
      },
    ],
    arrows: [
      { x1: 374, y1: 325, x2: 434, y2: 325, label: "PR Trigger" },
      { x1: 784, y1: 325, x2: 844, y2: 325, label: "Merge" },
      { x1: 1184, y1: 325, x2: 1244, y2: 325, label: "Promote" },
      { x1: 1405, y1: 540, x2: 1191, y2: 590, dashed: true, label: "Data Incident" },
      { x1: 1320, y1: 540, x2: 409, y2: 590, dashed: true, label: "Code Bug" },
    ],
  },
];
