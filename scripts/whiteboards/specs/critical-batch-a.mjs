const WB = (name) => `assets/whiteboards/${name}.webp`;
const CS = (name) => `assets/cheatsheets/${name}.webp`;

export const SPECS = [
  // 0. Static Spark Cheatsheet (last remaining of 3)
  {
    file: "spark_performance_skew_spill_triage",
    outPath: CS("spark_performance_skew_spill_triage"),
    title: "Spark Performance Triage: Data Skew, Shuffle Spill & OOM (Exit 137)",
    subtitle: "Production Symptoms, Root Causes & Verified Spark 3.5+ / DBR 15.4+ Remediation Configs",
    hideLegend: true,
    boxes: [
      {
        x: 34, y: 100, w: 492, h: 745, color: "yellow",
        title: "1. Data Skew Triage",
        subtitle: "Single straggler task stalls entire stage",
        bullets: [
          "Symptom: 99% of tasks finish in 5s; 1 straggler runs 45m and spills GBs to disk.",
          "Root Cause: Hot join or groupBy keys (NULLs, default IDs, top merchants) concentrate into 1 partition.",
          "Diagnosis: Check Spark UI Stage Summary (Max vs Median task duration & Shuffle Read Size).",
        ],
        code: [
          "-- Verified AQE Skew Remediation (Spark 3.5+)",
          "SET spark.sql.adaptive.enabled = true;",
          "SET spark.sql.adaptive.skewJoin.enabled = true;",
          "SET spark.sql.adaptive.skewJoin",
          "    .skewedPartitionFactor = 3;",
          "SET spark.sql.adaptive.skewJoin",
          "    .skewedPartitionThresholdInBytes = 256m;",
          "",
          "# Manual Salting (Non-AQE / GroupBy Skew)",
          "df.withColumn('salt', (rand() * 16).cast('int'))",
        ],
        badges: [{ text: "AQE Skew Join", color: "yellow" }, { text: "Isolate NULL Keys", color: "orange" }],
      },
      {
        x: 554, y: 100, w: 492, h: 745, color: "red",
        title: "2. Shuffle Spill Triage",
        subtitle: "Execution memory exceeded during sort/hash",
        bullets: [
          "Symptom: Spark UI reports high Spill (Memory) & Spill (Disk) plus long JVM GC pause spikes.",
          "Root Cause: Partition size exceeds per-core Execution Memory (e.g. > 2 GB/partition).",
          "Diagnosis: Compare Shuffle Write Size vs target 128 MB - 256 MB per partition.",
        ],
        code: [
          "-- Verified Shuffle Coalescing & Sizing",
          "SET spark.sql.adaptive.coalescePartitions.enabled = true;",
          "SET spark.sql.adaptive.advisoryPartitionSizeInBytes = 128m;",
          "SET spark.sql.shuffle.partitions = auto; -- DBR 15.4+",
          "",
          "-- Reduce Shuffle Payload Before Exchange",
          "# 1. Prune unused columns & filter early",
          "# 2. Broadcast small dims (<= 100MB - 512MB)",
          "# 3. Enable Photon / Tungsten Off-Heap",
        ],
        badges: [{ text: "Target 128-256MB/Part", color: "red" }, { text: "AQE Coalesce", color: "blue" }],
      },
      {
        x: 1074, y: 100, w: 492, h: 745, color: "purple",
        title: "3. Executor & Driver OOM (Exit 137)",
        subtitle: "OS OOM-killer terminates container",
        bullets: [
          "Symptom: Container killed by YARN/K8s (Exit Code 137) or java.lang.OutOfMemoryError.",
          "Root Cause: JVM Heap + Python/Arrow/Netty native overhead exceeds container RAM limit.",
          "Driver OOM: Caused by .collect(), .toPandas(), or oversized Broadcast tables.",
        ],
        code: [
          "-- Verified Memory Overhead Config (Valid Syntax)",
          "spark.executor.memoryOverheadFactor = 0.25",
          "# Or explicit size: spark.executor.memoryOverhead = 4g",
          "",
          "-- Safe 32 GB Container Budget (Zero Exit 137)",
          "--executor-memory 26g",
          "--conf spark.executor.memoryOverhead=4g",
          "--conf spark.memory.offHeap.size=2g  # Total = 32g",
          "",
          "# Replace row Python UDFs with Arrow pandas_udf",
        ],
        badges: [{ text: "Exit Code 137", color: "purple" }, { text: "Arrow pandas_udf", color: "green" }],
      },
    ],
    arrows: [],
  },

  // 1. apache_airflow_architecture.webp (CRITICAL)
  {
    file: "apache_airflow_architecture",
    outPath: WB("apache_airflow_architecture"),
    title: "Apache Airflow Distributed Production Architecture",
    subtitle: "HA Multi-Process Schedulers, PgBouncer Metadata DB, Triggerer (Deferrable) & Celery / K8s Workers",
    legend: {
      solid: "Task Dispatch & Execution Flow",
      dashed: "Metadata Sync, Heartbeats & DAG Parsing",
    },
    sections: [
      { x: 34, y: 92, w: 320, title: "Source & Control Plane" },
      { x: 404, y: 92, w: 720, title: "Scheduling, State & Web UI" },
      { x: 1174, y: 92, w: 392, title: "Async Deferral & Dispatch" },
    ],
    boxes: [
      {
        x: 34, y: 128, w: 320, h: 190, color: "yellow",
        title: "Git DAG Repository & CI/CD",
        bullets: [
          "Git-Sync / Shared EFS / Blob Sync",
          "DAG Processor parses Python DAGs",
          "Writes Serialized DAGs to Metadata DB",
        ],
      },
      {
        x: 404, y: 128, w: 340, h: 190, color: "blue",
        title: "Webserver / API Server",
        bullets: [
          "Reads ONLY from Metadata DB (stateless)",
          "Never executes user DAG code",
          "RBAC Auth, Web UI & REST API",
        ],
      },
      {
        x: 784, y: 128, w: 350, h: 190, color: "red",
        title: "HA Schedulers (Multi-Master)",
        bullets: [
          "Active-Active (SELECT FOR UPDATE SKIP LOCKED)",
          "Evaluates dependencies & Dynamic Mapping",
          "Transitions tasks: Scheduled -> Queued",
        ],
      },
      {
        x: 1174, y: 128, w: 392, h: 190, color: "purple",
        title: "Triggerer (Asyncio Event Loop)",
        bullets: [
          "Runs Deferrable Operators (0 worker slots)",
          "Polls Databricks / ADF / S3 async",
          "Resumes tasks via Metadata DB events",
        ],
      },
      {
        x: 404, y: 380, w: 500, h: 175, color: "purple",
        title: "PgBouncer + PostgreSQL Metadata DB",
        bullets: [
          "Single Source of Truth: TaskInstance states, DAG Runs, Pools, Locks",
          "PgBouncer transaction pooling prevents connection exhaustion",
          "Serialized DAG JSON & XCom metadata pointers",
        ],
      },
      {
        x: 980, y: 380, w: 586, h: 175, color: "blue",
        title: "Executor & Message Broker / K8s API",
        bullets: [
          "CeleryExecutor: Redis / RabbitMQ task queue for fast dispatch",
          "KubernetesExecutor: Spins isolated per-task pods via K8s API",
          "Hybrid CeleryKubernetesExecutor for mixed workloads",
        ],
      },
      {
        x: 404, y: 615, w: 660, h: 185, color: "green",
        title: "Distributed Worker Fleet (Celery Workers / K8s Pods)",
        bullets: [
          "Pulls queued TaskInstances and runs Databricks / Spark / dbt operators",
          "Reports heartbeats & Running -> Success / Up_for_Retry / Failed states",
          "Streams logs to Object Storage (S3 / ADLS) & remote XCom backend",
        ],
      },
      {
        x: 1134, y: 615, w: 432, h: 185, color: "slate",
        title: "Remote Logs, XCom & Observability",
        bullets: [
          "Custom Object Storage XCom Backend (S3 / ADLS)",
          "StatsD / OpenTelemetry -> Prometheus & Grafana",
          "Zero local disk state on ephemeral workers",
        ],
      },
    ],
    arrows: [
      { points: [[194, 318], [194, 468], [404, 468]], dashed: true, label: "Parse DAGs", lx: 295, ly: 454 },
      { x1: 574, y1: 318, x2: 574, y2: 380, dashed: true, label: "Read DB", lx: 528, ly: 354 },
      { points: [[860, 318], [860, 380]], dashed: true, label: "Lock & State", lx: 800, ly: 354 },
      { points: [[1040, 318], [1040, 380]], label: "Enqueue Task", lx: 1105, ly: 368 },
      { points: [[1370, 318], [1370, 342], [904, 342], [904, 420]], dashed: true, color: "#2B5B84", label: "Resume Event", lx: 1255, ly: 333 },
      { points: [[1270, 555], [1270, 585], [960, 585], [960, 615]], label: "Dispatch Task", lx: 1120, ly: 575 },
      { x1: 650, y1: 615, x2: 650, y2: 555, dashed: true, label: "State & Heartbeat", lx: 565, ly: 590 },
      { x1: 1064, y1: 708, x2: 1134, y2: 708, label: "Logs & XCom" },
    ],
  },

  // 2. data_ingestion_strategy_matrix_architecture.webp (CRITICAL)
  {
    file: "data_ingestion_strategy_matrix_architecture",
    outPath: WB("data_ingestion_strategy_matrix_architecture"),
    title: "Enterprise Data Ingestion Strategy — Decision Matrix",
    subtitle: "Latency SLAs, OLTP Source Impact, Egress Cost & Complexity Across 5 Production Patterns",
    hideLegend: true,
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 520, color: "white", pad: "14px 16px",
        title: "5 Production Ingestion Archetypes — Accurate Trade-Off Matrix",
        table: {
          headers: ["Ingestion Pattern", "End-to-End Latency", "OLTP Source Impact", "Compute & Egress Cost", "Operational Complexity", "Best Production Fit"],
          rows: [
            [
              { text: "1. Real-Time Streaming (Kafka + Flink / Spark)", color: "red" },
              { text: "Sub-second (< 1s)", color: "green" },
              "None (Event Push)",
              { text: "High (24/7 Compute)", color: "red" },
              { text: "High (State + Watermarks)", color: "red" },
              "Fraud detection, payments, clickstreams",
            ],
            [
              { text: "2. Log-Based CDC (Debezium / Lakeflow Connect)", color: "orange" },
              { text: "Seconds to Minutes", color: "green" },
              { text: "Very Low (WAL / Binlog)", color: "green" },
              "Medium (CDC Connectors)",
              { text: "Medium-High (Schema Drift)", color: "orange" },
              "OLTP replication (Postgres, SQL Server, Oracle)",
            ],
            [
              { text: "3. Incremental File Micro-Batch (Auto Loader)", color: "blue" },
              { text: "1 - 15 Minutes", color: "blue" },
              "None (Object Storage)",
              { text: "Low-Medium (Serverless)", color: "green" },
              { text: "Low (Managed Checkpoints)", color: "green" },
              "Cloud landing zones (JSON, Parquet, CSV on ADLS/S3)",
            ],
            [
              { text: "4. Scheduled Batch ELT (ADF / Airflow / dbt)", color: "yellow" },
              { text: "Hourly / Daily", color: "yellow" },
              { text: "Medium-High (JDBC Pull)", color: "orange" },
              { text: "Lowest (On-Demand Jobs)", color: "green" },
              { text: "Low (SQL / Standard DAG)", color: "green" },
              "ERP snapshots, SaaS APIs, nightly reporting",
            ],
            [
              { text: "5. Zero-Copy Shortcuts & Federation (OneLake / UC)", color: "green" },
              { text: "Real-Time (Metadata)", color: "green" },
              "None (No Copy)",
              { text: "Zero Storage / Egress*", color: "green" },
              { text: "Lowest (Metadata Pointer)", color: "green" },
              "Cross-cloud sharing, federated analytics (*same-region)",
            ],
          ],
        },
      },
      {
        x: 34, y: 650, w: 492, h: 195, color: "green",
        title: "Rule 1: Never Over-Engineer Latency",
        bullets: [
          "Default to Incremental Micro-Batch (Auto Loader) or Batch ELT unless a business SLA strictly requires < 1 minute.",
          "24/7 streaming clusters cost 5x-10x more than triggered serverless micro-batches.",
        ],
      },
      {
        x: 554, y: 650, w: 492, h: 195, color: "blue",
        title: "Rule 2: Protect Production OLTP",
        bullets: [
          "Replace heavy JDBC full-table SELECTs with Log-Based CDC (Debezium WAL/Binlog) to avoid lock contention.",
          "Always capture deletes via tombstones and sequence LSNs for idempotent MERGE.",
        ],
      },
      {
        x: 1074, y: 650, w: 492, h: 195, color: "purple",
        title: "Rule 3: Prefer Zero-Copy When Co-Located",
        bullets: [
          "Use OneLake Shortcuts, Delta Sharing, or Unity Catalog Lakehouse Federation to avoid redundant ETL copies.",
          "Watch cross-region cloud egress fees when federating across AWS / Azure / GCP.",
        ],
      },
    ],
    arrows: [],
  },

  // 3. data_vault_enterprise_architecture.webp (CRITICAL)
  {
    file: "data_vault_enterprise_architecture",
    outPath: WB("data_vault_enterprise_architecture"),
    title: "Data Vault 2.0 Architecture & Parallel Lakehouse Modeling",
    subtitle: "Hash-Key Parallel Loading of Raw Vault (Hubs, Links, Insert-Only Satellites) -> Business Vault -> Marts",
    legend: {
      solid: "Parallel Hash-Key Data Flow",
      dashed: "Foreign-Key Structural Association (No Load Dependency)",
    },
    boxes: [
      {
        x: 34, y: 120, w: 290, h: 610, color: "yellow",
        title: "1. Raw Staging (PSA)",
        subtitle: "Deterministic Hash Keys",
        bullets: [
          "Ingests raw source feeds as-is (Zero business logic)",
          "Computes SHA-256 / MD5 Business Hash Keys (HK_Customer, HK_Order)",
          "Computes HashDiff over tracked descriptive attributes",
          "Stamps Load_DTS & Record_Source metadata",
          "Enables 100% PARALLEL loading of Hubs, Links & Satellites!",
        ],
      },
      {
        x: 390, y: 120, w: 380, h: 185, color: "blue",
        title: "Hub_Customer (Business Key)",
        bullets: [
          "PK: HK_Customer (Hash of Customer_BK)",
          "Customer_BK, Load_DTS, Record_Source",
          "Insert-only unique business keys (zero attributes)",
        ],
      },
      {
        x: 390, y: 332, w: 380, h: 185, color: "purple",
        title: "Sat_Customer_Details (Insert-Only)",
        bullets: [
          "PK: (HK_Customer, Load_DTS) — Attached to Hub!",
          "HashDiff, Name, Tier, Region, Record_Source",
          "NO Load_End_DTS stored in Raw Vault (insert-only!)",
        ],
      },
      {
        x: 390, y: 545, w: 380, h: 185, color: "red",
        title: "Link_Customer_Order (Many-to-Many)",
        bullets: [
          "PK: HK_Customer_Order (Hash of HK_Cust + HK_Ord)",
          "FKs: HK_Customer, HK_Order, Load_DTS, Record_Source",
          "Loaded in PARALLEL with Hubs (zero FK wait!)",
        ],
      },
      {
        x: 845, y: 170, w: 340, h: 510, color: "orange",
        title: "2. Business Vault",
        subtitle: "Query-Acceleration & Rules",
        bullets: [
          "Point-in-Time (PIT) Tables: Pre-joined snapshot keys across multiple Satellites for fast O(1) as-of queries",
          "Bridge Tables: Flatten multi-hop Hub-Link-Hub traversals",
          "Computed Business Satellites: Soft business rules, FX normalization, derived KPIs",
          "End-dates derived dynamically via LEAD(Load_DTS) in views/PITs",
        ],
      },
      {
        x: 1255, y: 170, w: 310, h: 510, color: "green",
        title: "3. Information Marts",
        subtitle: "Kimball Star Schemas",
        bullets: [
          "Virtual or Materialized Gold Views on Delta / Iceberg",
          "Dim_Customer (SCD Type 2 via PIT + Sat)",
          "Fact_Orders (via Bridge + Link + Effectivity Sat)",
          "Serves Power BI, DBSQL, and ML Feature Stores",
        ],
      },
    ],
    arrows: [
      { x1: 324, y1: 210, x2: 390, y2: 210, label: "Parallel" },
      { x1: 324, y1: 425, x2: 390, y2: 425, label: "Parallel" },
      { x1: 324, y1: 635, x2: 390, y2: 635, label: "Parallel" },
      { x1: 580, y1: 332, x2: 580, y2: 305, dashed: true, label: "Describes Hub" },
      { x1: 770, y1: 210, x2: 845, y2: 280, label: "Hub Keys" },
      { x1: 770, y1: 425, x2: 845, y2: 425, label: "Context History" },
      { x1: 770, y1: 635, x2: 845, y2: 560, label: "Relationships" },
      { x1: 1185, y1: 425, x2: 1255, y2: 425, label: "Star Views" },
    ],
  },

  // 4. databricks_dlt_pipeline.webp (CRITICAL)
  {
    file: "databricks_dlt_pipeline",
    outPath: WB("databricks_dlt_pipeline"),
    title: "Lakeflow Declarative Pipelines (DLT) Architecture",
    subtitle: "Auto Loader Streaming Tables, Data Quality Expectations, APPLY CHANGES CDC & Materialized Views",
    legend: {
      solid: "Streaming & Incremental Delta Data Flow",
      dashed: "Declarative DAG Control, Expectations & Event Log",
    },
    boxes: [
      {
        x: 34, y: 102, w: 1532, h: 110, color: "purple",
        title: "Lakeflow Control Plane — Declarative DAG Resolution, Autoscaling & Event Log",
        bullets: [
          "Automatically infers execution dependency graph, manages RocksDB checkpoints, enforces Data Quality Expectations (WARN / DROP / FAIL), and writes audit telemetry to event_log.",
        ],
      },
      {
        x: 34, y: 280, w: 328, h: 430, color: "yellow",
        title: "1. Cloud Landing Zone",
        subtitle: "ADLS Gen2 / S3 / Kafka",
        bullets: [
          "Raw JSON / Parquet / CDC events",
          "Auto Loader (cloudFiles) incremental file discovery",
          "Schema inference + _rescued_data column",
        ],
        code: [
          "spark.readStream",
          "  .format('cloudFiles')",
          "  .option('cloudFiles.format', 'json')",
          "  .load('/Volumes/raw/orders')",
        ],
      },
      {
        x: 434, y: 280, w: 334, h: 430, color: "orange",
        title: "2. Bronze: STREAMING TABLE",
        subtitle: "Append-Only Raw Ingestion",
        bullets: [
          "Processes each source file/offset exactly once",
          "Preserves immutable raw payload & ingestion timestamp",
          "Invalid rows routed to quarantine expectations",
        ],
        code: [
          "CREATE OR REFRESH STREAMING TABLE",
          "  bronze_orders AS",
          "SELECT *, current_timestamp() AS ts",
          "FROM STREAM read_files('/Volumes/raw')",
        ],
      },
      {
        x: 840, y: 280, w: 346, h: 430, color: "blue",
        title: "3. Silver: STREAMING TABLE (CDC)",
        subtitle: "APPLY CHANGES INTO (SCD 1 / 2)",
        bullets: [
          "CDC target MUST be a STREAMING TABLE (not MV!)",
          "Expectations: CONSTRAINT valid_amt EXPECT (amt > 0) ON VIOLATION DROP ROW",
          "Handles out-of-order updates via SEQUENCE BY",
        ],
        code: [
          "CREATE OR REFRESH STREAMING TABLE silver_clean;",
          "APPLY CHANGES INTO LIVE.silver_clean",
          "FROM STREAM(LIVE.bronze_orders)",
          "KEYS (order_id) SEQUENCE BY updated_at",
          "STORED AS SCD TYPE 2;",
        ],
      },
      {
        x: 1258, y: 280, w: 308, h: 430, color: "green",
        title: "4. Gold: MATERIALIZED VIEW",
        subtitle: "Incremental Enzyme Aggregations",
        bullets: [
          "Replaces legacy LIVE TABLE syntax",
          "Enzyme engine computes incremental delta refreshes",
          "Liquid Clustered for sub-second DBSQL & BI serving",
        ],
        code: [
          "CREATE OR REFRESH",
          "  MATERIALIZED VIEW gold_kpi_summary",
          "AS SELECT region, SUM(amt) AS rev",
          "FROM LIVE.silver_clean",
          "GROUP BY region;",
        ],
      },
    ],
    arrows: [
      { x1: 362, y1: 495, x2: 434, y2: 495, label: "Stream" },
      { x1: 768, y1: 495, x2: 840, y2: 495, label: "CDC" },
      { x1: 1186, y1: 495, x2: 1258, y2: 495, label: "Aggregate" },
      { x1: 601, y1: 212, x2: 601, y2: 280, dashed: true, label: "Checkpoints", lx: 601, ly: 248 },
      { x1: 1013, y1: 212, x2: 1013, y2: 280, dashed: true, label: "Expectations", lx: 1013, ly: 248 },
      { x1: 1412, y1: 212, x2: 1412, y2: 280, dashed: true, label: "Enzyme Refresh", lx: 1412, ly: 248 },
    ],
  },

  // 5. dbt_analytics_engineering_dag.webp (CRITICAL)
  {
    file: "dbt_analytics_engineering_dag",
    outPath: WB("dbt_analytics_engineering_dag"),
    title: "dbt (Data Build Tool) Modern Analytics Engineering DAG",
    subtitle: "Source Freshness, Snapshots (SCD2), Staging -> Intermediate -> Marts, Data Tests & Semantic Layer",
    legend: {
      solid: "SQL Model Transformation DAG (ref() / source())",
      dashed: "Freshness Checks, Data Tests & Governance Contracts",
    },
    boxes: [
      {
        x: 34, y: 100, w: 310, h: 150, color: "yellow",
        title: "dbt source freshness",
        bullets: [
          "Checks loaded_at_field SLA on Raw Sources",
          "Warns / errors before downstream models run",
        ],
      },
      {
        x: 420, y: 100, w: 320, h: 150, color: "orange",
        title: "dbt snapshot (SCD Type 2)",
        bullets: [
          "Captures mutable Raw Source history",
          "Adds dbt_valid_from & dbt_valid_to",
        ],
      },
      {
        x: 820, y: 100, w: 340, h: 150, color: "purple",
        title: "dbt test & Model Contracts",
        bullets: [
          "not_null, unique, accepted_values, relationships",
          "Enforces column data types & unit tests in CI",
        ],
      },
      {
        x: 1230, y: 100, w: 336, h: 150, color: "green",
        title: "dbt Semantic Layer (MetricFlow)",
        bullets: [
          "Centralized governed KPI definitions on Marts",
          "Consistent metrics across BI, SQL & AI",
        ],
      },
      {
        x: 34, y: 330, w: 310, h: 420, color: "yellow",
        title: "Raw Sources (Bronze)",
        subtitle: "sources.yml declarations",
        bullets: [
          "raw.orders, raw.customers, raw.payments",
          "Loaded by Auto Loader / Fivetran / Debezium",
          "Referenced via {{ source('raw', 'orders') }}",
        ],
      },
      {
        x: 420, y: 330, w: 320, h: 420, color: "blue",
        title: "Staging (stg_*)",
        subtitle: "1:1 Clean Views",
        bullets: [
          "Renaming, type casting, UTC timestamps",
          "Zero joins or aggregations",
          "Lightweight view materialization",
        ],
        code: [
          "{{ config(materialized='view') }}",
          "SELECT id AS order_id,",
          "  CAST(amt AS DECIMAL(18,2)) AS amt",
          "FROM {{ source('raw', 'orders') }}",
        ],
      },
      {
        x: 820, y: 330, w: 340, h: 420, color: "purple",
        title: "Intermediate (int_*)",
        subtitle: "Business Logic & Ephemeral CTEs",
        bullets: [
          "Multi-source joins, deduplication, pivoting",
          "Materialized as ephemeral or incremental",
          "Encapsulates reusable domain rules",
        ],
        code: [
          "{{ config(materialized='ephemeral') }}",
          "SELECT o.*, p.payment_method",
          "FROM {{ ref('stg_orders') }} o",
          "LEFT JOIN {{ ref('stg_payments') }} p",
          "  ON o.order_id = p.order_id",
        ],
      },
      {
        x: 1230, y: 330, w: 336, h: 420, color: "green",
        title: "Marts (fct_* / dim_*)",
        subtitle: "Incremental & Microbatch Tables",
        bullets: [
          "Star schema facts & dimensions for BI",
          "Atomic MERGE via unique_key='order_id'",
          "Versioned public model contracts (dbt Mesh)",
        ],
        code: [
          "{{ config(",
          "  materialized='incremental',",
          "  unique_key='order_id'",
          ") }}",
          "{% if is_incremental() %}",
          "WHERE updated_at > (SELECT max(updated_at) FROM {{ this }})",
          "{% endif %}",
        ],
      },
    ],
    arrows: [
      { x1: 189, y1: 250, x2: 189, y2: 330, dashed: true, label: "SLA Check" },
      { x1: 260, y1: 330, x2: 490, y2: 250, label: "Capture History" },
      { x1: 344, y1: 540, x2: 420, y2: 540, label: "source()" },
      { x1: 740, y1: 540, x2: 820, y2: 540, label: "ref()" },
      { x1: 1160, y1: 540, x2: 1230, y2: 540, label: "ref()" },
      { x1: 940, y1: 250, x2: 580, y2: 330, dashed: true },
      { x1: 990, y1: 250, x2: 990, y2: 330, dashed: true, label: "Assert" },
      { x1: 1050, y1: 250, x2: 1310, y2: 330, dashed: true },
      { x1: 1398, y1: 330, x2: 1398, y2: 250, label: "Governed Metrics" },
    ],
  },

  // 6. distributed_systems_resilience_architecture.webp (CRITICAL)
  {
    file: "distributed_systems_resilience_architecture",
    outPath: WB("distributed_systems_resilience_architecture"),
    title: "Distributed Systems Design: High-Throughput & Resilient Architecture",
    subtitle: "Rate Limiting, Circuit Breaker State Machine, Bulkheads, Transactional Outbox CDC, SAGA & DLQ",
    legend: {
      solid: "Request, Outbox Event & Compensation Data Flow",
      dashed: "Rate-Limit Checks, Backoff Retries & Circuit Control",
    },
    boxes: [
      {
        x: 34, y: 105, w: 300, h: 220, color: "blue",
        title: "API Gateway & Rate Limiter",
        bullets: [
          "Token Bucket / Sliding Window in Redis",
          "Idempotency-Key header deduplication",
          "Returns HTTP 429 + Retry-After on burst",
        ],
      },
      {
        x: 400, y: 105, w: 370, h: 220, color: "red",
        title: "Circuit Breaker & Bulkheads",
        bullets: [
          "3-State Machine: CLOSED -> OPEN -> HALF-OPEN",
          "Bulkhead thread/connection pool isolation",
          "Exponential Backoff + Full Jitter prevents thundering herd",
        ],
      },
      {
        x: 836, y: 105, w: 340, h: 220, color: "yellow",
        title: "Primary Service & Outbox DB",
        bullets: [
          "Atomic local TX writes business row + Outbox event row",
          "Eliminates dual-write race between DB and Kafka",
          "Idempotent write guards on Idempotency-Key",
        ],
      },
      {
        x: 1242, y: 105, w: 324, h: 220, color: "green",
        title: "Debezium CDC -> Event Bus",
        bullets: [
          "Tails DB WAL / Binlog (zero DB polling)",
          "Publishes Outbox events to Kafka topics",
          "At-least-once delivery with partition key ordering",
        ],
      },
      {
        x: 400, y: 405, w: 470, h: 250, color: "purple",
        title: "SAGA Orchestrator / Choreography",
        bullets: [
          "Coordinates multi-service workflows (Payment -> Inventory -> Ledger)",
          "Each step executes a local ACID transaction",
          "On downstream failure, emits Compensating Transactions to undo prior steps",
          "Zero distributed 2PC locks across microservices",
        ],
      },
      {
        x: 940, y: 405, w: 626, h: 250, color: "orange",
        title: "Downstream Consumers & Dead-Letter Queue (DLQ)",
        bullets: [
          "Consumers deduplicate via Idempotency Store before applying side effects",
          "Transient errors: retry with Exponential Backoff + Full Jitter",
          "Poison pills: isolate into Dead-Letter Queue (DLQ) for inspection & controlled replay",
          "Alerts on DLQ depth & consumer lag SLO breaches",
        ],
      },
      {
        x: 400, y: 710, w: 1166, h: 135, color: "slate",
        title: "Resilience Invariants: Fail Fast, Isolate Blast Radius & Recover Deterministically",
        bullets: [
          "Never retry non-idempotent writes without an Idempotency-Key • Always bound timeouts & queues • Keep Circuit Breakers per downstream dependency.",
        ],
      },
    ],
    arrows: [
      { x1: 334, y1: 195, x2: 400, y2: 195, label: "Allow" },
      { x1: 400, y1: 245, x2: 334, y2: 245, dashed: true, label: "429 / Open" },
      { x1: 770, y1: 215, x2: 836, y2: 215, label: "Local TX" },
      { x1: 1176, y1: 215, x2: 1242, y2: 215, label: "Outbox CDC" },
      { x1: 1404, y1: 325, x2: 1404, y2: 405, label: "Publish Event" },
      { x1: 940, y1: 510, x2: 870, y2: 510, label: "Fail Event" },
      { x1: 870, y1: 560, x2: 940, y2: 560, dashed: true, label: "Compensate" },
      { x1: 635, y1: 405, x2: 960, y2: 325, dashed: true, label: "Execute Local TX" },
    ],
  },
];
