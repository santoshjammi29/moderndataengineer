const WB = (name) => `assets/whiteboards/${name}.webp`;

export const SPECS = [
  // 14. lakehouse_finops_cost_optimization.webp
  {
    file: "lakehouse_finops_cost_optimization",
    outPath: WB("lakehouse_finops_cost_optimization"),
    title: "Lakehouse FinOps & Cloud Compute Cost Optimization Architecture",
    subtitle: "Dual Billing (DBU + VM), Auto-Termination, Serverless SQL, VM Family Alignment & Storage Lifecycle",
    legend: {
      solid: "Billing Telemetry & Automated Storage Tiering",
      dashed: "FinOps Policy Enforcement & Auto-Shutdown Control",
    },
    boxes: [
      {
        x: 34, y: 105, w: 492, h: 315, color: "red",
        title: "1. Compute Right-Sizing & Policies",
        bullets: [
          "Dual Billing: Minimize BOTH Databricks DBUs AND Cloud VM / Disk IOPS costs",
          "Enforce 15-20 min cluster auto-termination via Cluster Policies",
          "Use Jobs Compute (not All-Purpose) for scheduled ELT (saves ~50-60% DBU)",
          "VM Family Alignment: Memory (E-series), Storage NVMe (L-series for shuffle), Compute (F-series)",
        ],
      },
      {
        x: 554, y: 105, w: 492, h: 315, color: "blue",
        title: "2. Serverless & Spot / Capacity Smoothing",
        bullets: [
          "Serverless SQL Warehouses: 5-second cold start & instant idle auto-stop",
          "Spot / Preemptible Worker VMs (On-Demand Driver) cut batch VM cost 60-80%",
          "Fabric F-SKU Smoothing: spreads burst peaks over 24h (bg) / 5m (interactive)",
          "Photon C++: evaluate net cost (faster wall-clock vs DBU uplift)",
        ],
      },
      {
        x: 1074, y: 105, w: 492, h: 315, color: "green",
        title: "3. Storage Lifecycle & Hygiene",
        bullets: [
          "Cloud Object Storage Lifecycle Policies (ADLS / S3) automatically tier cold data: Hot -> Cool -> Archive",
          "Scheduled VACUUM RETAIN 168 HOURS purges stale unreferenced Parquet files",
          "Liquid Clustering & OPTIMIZE eliminate small-file API LIST/GET charges",
          "Keep cross-region egress at zero by co-locating compute & storage",
        ],
      },
      {
        x: 34, y: 485, w: 1532, h: 250, color: "purple",
        title: "4. FinOps Chargeback, Mandatory Tagging & Anomaly Alerting (system.billing.usage)",
        bullets: [
          "Enforce mandatory tags (cost_center, domain, env, pipeline_id) on every Cluster Policy & SQL Warehouse.",
          "Untagged interactive clusters receive automated one-way Auto-Shutdown signals & owner notifications.",
          "Daily FinOps dashboard queries system.billing.usage + system.billing.list_prices to alert on >20% daily spend anomalies.",
        ],
        badges: [{ text: "system.billing.usage", color: "purple" }, { text: "Mandatory Tags", color: "blue" }, { text: "Auto-Termination", color: "red" }],
      },
    ],
    arrows: [
      { x1: 280, y1: 485, x2: 280, y2: 420, dashed: true, label: "Auto-Shutdown Signal" },
      { x1: 800, y1: 420, x2: 800, y2: 485, label: "DBU / CU Usage" },
      { x1: 1320, y1: 420, x2: 1320, y2: 485, label: "Storage Cost" },
    ],
  },

  // 15. lakehouse_ingestion_autoloader_architecture.webp
  {
    file: "lakehouse_ingestion_autoloader_architecture",
    outPath: WB("lakehouse_ingestion_autoloader_architecture"),
    title: "Enterprise Incremental Ingestion: Databricks Auto Loader (cloudFiles)",
    subtitle: "Two Independent Discovery Modes (Directory Listing vs File Notification), RocksDB State & Schema Evolution",
    legend: {
      solid: "Incremental File Discovery & Bronze Delta Write Flow",
      dashed: "RocksDB Checkpoint & Schema Tracking Metadata",
    },
    boxes: [
      {
        x: 34, y: 110, w: 340, h: 250, color: "yellow",
        title: "Mode A: Directory Listing",
        subtitle: "Default (Zero Cloud Infra Setup)",
        bullets: [
          "Incrementally lists cloud storage prefixes",
          "Lexical file ordering avoids full bucket scans",
          "Best for < 1M files/day & rapid onboarding",
        ],
      },
      {
        x: 34, y: 410, w: 340, h: 280, color: "orange",
        title: "Mode B: File Notification Queue",
        subtitle: "Event-Driven (SQS / Azure Queue)",
        bullets: [
          "Mutually exclusive with Directory Listing!",
          "Storage events (Event Grid / SNS) push new file paths to Queue",
          "Scales to billions of files with zero LIST API cost",
        ],
      },
      {
        x: 444, y: 155, w: 480, h: 490, color: "blue",
        title: "Databricks Auto Loader (cloudFiles)",
        subtitle: "Exactly-Once Stateful Micro-Batch Engine",
        bullets: [
          "Deduplicates already-ingested file paths via scalable RocksDB state store in checkpointLocation",
          "Schema Inference + Evolution: addNewColumns, rescue, failOnNewColumns",
          "Captures unexpected/malformed columns into _rescued_data JSON column (zero data loss!)",
          "Supports Trigger.AvailableNow() for cost-effective scheduled batch runs",
        ],
        code: [
          "spark.readStream.format('cloudFiles')",
          "  .option('cloudFiles.format', 'json')",
          "  .option('cloudFiles.schemaLocation', chk)",
          "  .option('cloudFiles.schemaEvolutionMode',",
          "          'addNewColumns')",
          "  .load('/Volumes/prod/raw/events')",
        ],
      },
      {
        x: 994, y: 155, w: 572, h: 215, color: "purple",
        title: "Checkpoint & Schema Location (ADLS / S3)",
        bullets: [
          "Persists RocksDB ingested-file state & inferred schema versions",
          "Guarantees exactly-once file ingestion across cluster restarts",
        ],
      },
      {
        x: 994, y: 425, w: 572, h: 220, color: "green",
        title: "Bronze Delta Table (Unity Catalog)",
        bullets: [
          "Appends clean typed rows + _rescued_data + _metadata.file_path",
          "Atomic Delta commits with optional mergeSchema=true",
          "Feeds Silver Lakeflow DLT / dbt transformations cleanly",
        ],
      },
    ],
    arrows: [
      { x1: 374, y1: 235, x2: 444, y2: 290, label: "LIST Paths" },
      { x1: 374, y1: 550, x2: 444, y2: 495, label: "Queue Events" },
      { x1: 924, y1: 260, x2: 994, y2: 260, dashed: true, label: "RocksDB State" },
      { x1: 924, y1: 535, x2: 994, y2: 535, label: "Write Bronze" },
    ],
  },

  // 16. open_file_formats_storage_architecture.webp
  {
    file: "open_file_formats_storage_architecture",
    outPath: WB("open_file_formats_storage_architecture"),
    title: "Open File Formats Blueprint: Parquet vs ORC vs Avro",
    subtitle: "Physical Storage Layouts, Column Projection, Compression Codecs & Engine Specialization",
    hideLegend: true,
    boxes: [
      {
        x: 34, y: 100, w: 492, h: 550, color: "blue",
        title: "Apache Parquet (Columnar — Lakehouse Default)",
        subtitle: "Row Groups -> Column Chunks -> Pages + Footer",
        bullets: [
          "Layout: Columnar storage with 128MB-512MB Row Groups and footer min/max/null statistics",
          "Pruning: Column Projection reads ONLY queried columns; Predicate Pushdown skips entire Row Groups",
          "Encoding: Dictionary, RLE, Bit-Packing + Snappy / Zstd compression",
          "Ecosystem: Default format for Delta Lake, Iceberg, Spark, Photon, DuckDB, Polars & Fabric",
        ],
        badges: [{ text: "Column Projection", color: "blue" }, { text: "High Compression", color: "green" }, { text: "OLAP / Lakehouse", color: "purple" }],
      },
      {
        x: 554, y: 100, w: 492, h: 550, color: "purple",
        title: "Apache ORC (Optimized Row Columnar)",
        subtitle: "Stripes (64MB-256MB) + Lightweight Indexes",
        bullets: [
          "Layout: Stripes with built-in 10,000-row stride indexes & Bloom filters",
          "Pruning: Strong column projection & predicate pushdown with aggressive Zlib / Zstd compression",
          "Ecosystem: Deeply optimized for Apache Hive (including Hive ACID transactional delta files), Presto & Trino",
          "Best for: Legacy Hive/Hadoop estates & write-once analytical warehouses",
        ],
        badges: [{ text: "Column Projection", color: "purple" }, { text: "Hive ACID", color: "blue" }, { text: "Bloom Indexes", color: "green" }],
      },
      {
        x: 1074, y: 100, w: 492, h: 550, color: "yellow",
        title: "Apache Avro (Row-Oriented Binary)",
        subtitle: "Self-Describing JSON Schema + Compact Binary Rows",
        bullets: [
          "Layout: Row-oriented (NO column projection — reads full records sequentially)",
          "Strength: Ultra-fast write throughput, compact wire serialization & rich Schema Evolution (forward/backward compatibility)",
          "Ecosystem: Kafka Schema Registry payloads, Debezium CDC events, Iceberg Manifest & Manifest-List metadata files",
          "Best for: Streaming ingestion, RPC messaging & metadata logs",
        ],
        badges: [{ text: "Row-Oriented", color: "yellow" }, { text: "Schema Evolution", color: "orange" }, { text: "Kafka & Manifests", color: "red" }],
      },
      {
        x: 34, y: 680, w: 1532, h: 165, color: "slate",
        title: "Color & Selection Guide: Blue/Purple = Columnar Analytical Scans (Parquet/ORC) | Yellow = Row-Oriented Streaming (Avro)",
        bullets: [
          "Rule of Thumb: Use Avro on Kafka/CDC wire & Iceberg manifests; land and query all analytical Bronze/Silver/Gold lakehouse tables in Parquet (Zstd/Snappy) under Delta Lake or Iceberg.",
        ],
      },
    ],
    arrows: [],
  },

  // 17. powerbi_dax_engine_context.webp
  {
    file: "powerbi_dax_engine_context",
    outPath: WB("powerbi_dax_engine_context"),
    title: "Power BI DAX Engine & Evaluation Context Architecture",
    subtitle: "C++ Formula Engine (FE) -> xmSQL -> VertiPaq Storage Engine (SE) + Filter/Row Context Transition",
    legend: {
      solid: "DAX Query, xmSQL & Subcube Result Flow",
      dashed: "Context Transition (CALCULATE) & CallbackDataID Warning",
    },
    boxes: [
      {
        x: 34, y: 110, w: 280, h: 250, color: "yellow",
        title: "1. DAX Query",
        subtitle: "Visual / Report Request",
        bullets: [
          "Generated by Power BI visuals, slicers & cross-filters",
          "Carries Initial Filter Context into the Formula Engine",
        ],
      },
      {
        x: 384, y: 110, w: 560, h: 420, color: "blue",
        title: "2. Formula Engine (FE — Single-Threaded C++)",
        subtitle: "Complex DAX Logic, Iterators & Evaluation Contexts",
        bullets: [
          "Parses DAX & builds Logical + Physical Query Plan",
          "Evaluates Filter Context (active slicers/tables) & Row Context (SUMX/FILTER iterators)",
          "Context Transition: CALCULATE() converts current Row Context into an equivalent Filter Context on Expanded Tables",
          "Translates simple aggregations into xmSQL requests for VertiPaq SE",
          "CallbackDataID Warning: Complex expressions inside SE scan force FE callbacks (uncached & slow!)",
        ],
      },
      {
        x: 1014, y: 110, w: 552, h: 420, color: "green",
        title: "3. VertiPaq Storage Engine (SE — Multi-Threaded C++)",
        subtitle: "In-Memory Columnar Compression & Data Cache",
        bullets: [
          "Executes xmSQL queries in parallel across all CPU cores",
          "Scans Dictionary, Value & Run-Length Encoded (RLE) column segments",
          "Maintains uncompressed Data Cache (Subcubes) for instant repeat queries",
          "Returns compact materialized Subcube Results directly to Formula Engine",
          "Direct Lake reads V-Order Delta Parquet straight into VertiPaq segments",
        ],
      },
      {
        x: 34, y: 580, w: 1532, h: 165, color: "slate",
        title: "DAX Performance Engineering Rules (Inspect in DAX Studio -> Server Timings)",
        bullets: [
          "Aim for >80% Storage Engine (SE) time and minimal Formula Engine (FE) time • Eliminate CallbackDataID • Filter columns (FILTER(VALUES(Col), ...)), NEVER entire tables (FILTER(FactSales, ...)).",
        ],
      },
    ],
    arrows: [
      { x1: 314, y1: 235, x2: 384, y2: 235, label: "DAX Query" },
      { x1: 944, y1: 255, x2: 1014, y2: 255, label: "xmSQL" },
      { x1: 1014, y1: 365, x2: 944, y2: 365, label: "Subcube" },
      { x1: 1014, y1: 455, x2: 944, y2: 455, dashed: true, label: "CallbackDataID" },
    ],
  },

  // 18. purview_governance_catalog.webp
  {
    file: "purview_governance_catalog",
    outPath: WB("purview_governance_catalog"),
    title: "Microsoft Purview Enterprise Multi-Cloud Governance & Data Map",
    subtitle: "Apache Atlas Data Map, Multi-Cloud Scanners, Business Glossary, Lineage & OneLake/SQL Policy Enforcement",
    legend: {
      solid: "Metadata Scanning, Lineage & Asset Discovery",
      dashed: "Sensitivity Labels, ABAC & Dynamic Masking Enforcement",
    },
    boxes: [
      {
        x: 34, y: 105, w: 340, h: 630, color: "yellow",
        title: "1. Multi-Cloud Data Estate",
        subtitle: "Heterogeneous Sources",
        bullets: [
          "Microsoft Fabric OneLake & SQL Warehouses",
          "Azure ADLS Gen2, SQL DB & Databricks Unity Catalog",
          "AWS S3 / Redshift, GCP BigQuery, Snowflake & SAP",
          "On-Premises SQL Server & Oracle via SHIR",
        ],
      },
      {
        x: 440, y: 105, w: 540, h: 300, color: "purple",
        title: "2. Unified Data Map (Apache Atlas Graph)",
        bullets: [
          "Automated Metadata & Schema Scanners crawl multi-cloud assets",
          "Automated PII Classification Engine tags SSN, IBAN, Email & applies Microsoft Information Protection (MIP) Sensitivity Labels",
          "OpenLineage / Atlas REST API ingests end-to-end column lineage",
        ],
      },
      {
        x: 440, y: 445, w: 540, h: 290, color: "blue",
        title: "3. Unified Catalog & Business Glossary",
        bullets: [
          "Enterprise Business Glossary maps certified KPIs to physical tables",
          "Data Quality Scorecards & Data Estate Insights (governance posture)",
          "Self-service Data Access Requests with automated owner approval",
        ],
      },
      {
        x: 1046, y: 105, w: 520, h: 630, color: "green",
        title: "4. Policy Enforcement & Consumption",
        subtitle: "Enforced at Storage, SQL & BI Layers",
        bullets: [
          "OneLake Lakehouses & SQL Warehouses: Enforces ABAC access policies & Dynamic Data Masking directly at the data/SQL layer",
          "Power BI Reports & Exports: Inherits MIP Sensitivity Labels (Confidential / Highly Confidential) downstream to Excel & PDF",
          "Compliance Audit Trail: Unified visibility across GDPR, HIPAA & BCBS 239 regulatory reviews",
        ],
        badges: [{ text: "Data-Layer Masking", color: "green" }, { text: "MIP Labels", color: "purple" }, { text: "Multi-Cloud", color: "blue" }],
      },
    ],
    arrows: [
      { x1: 374, y1: 255, x2: 440, y2: 255, label: "Scan & Lineage" },
      { x1: 710, y1: 405, x2: 710, y2: 445, label: "Curate" },
      { x1: 980, y1: 255, x2: 1046, y2: 255, dashed: true, label: "ABAC & Masking" },
      { x1: 980, y1: 585, x2: 1046, y2: 585, dashed: true, label: "MIP Labels" },
    ],
  },

  // 19. python_arrow_polars_architecture.webp
  {
    file: "python_arrow_polars_architecture",
    outPath: WB("python_arrow_polars_architecture"),
    title: "Modern Python Data Stack: Apache Arrow, Polars & DuckDB Architecture",
    subtitle: "In-Process Zero-Copy Arrow C Data Interface (PyCapsule), Lazy Pushdown & Multi-Threaded Rust/C++ Execution",
    legend: {
      solid: "Columnar Memory & Scan Pushdown Flow",
      dashed: "Zero-Copy PyCapsule Hand-Off (No Serialization)",
    },
    boxes: [
      {
        x: 34, y: 110, w: 330, h: 480, color: "yellow",
        title: "1. Columnar Storage",
        subtitle: "Parquet / Delta / Iceberg",
        bullets: [
          "ADLS Gen2 / S3 / Local NVMe",
          "Receives Predicate & Projection Pushdown directly from Polars & DuckDB query optimizers!",
          "Reads ONLY required columns & row groups",
        ],
      },
      {
        x: 430, y: 110, w: 540, h: 225, color: "blue",
        title: "2. Apache Arrow Columnar Memory (In-Process)",
        bullets: [
          "Contiguous cache-aligned buffers (Zero Python object boxing!)",
          "Arrow C Data Interface (PyCapsule): Zero-copy pointer hand-off between Polars, DuckDB, PyArrow & PySpark Arrow UDFs",
          "Distinct from Arrow Flight (gRPC), which is used for cross-network IPC",
        ],
      },
      {
        x: 430, y: 365, w: 540, h: 225, color: "red",
        title: "3. Multi-Threaded Native Engines (GIL-Free)",
        bullets: [
          "Polars (Rust): LazyFrame query optimizer, SIMD vectorization, streaming out-of-core execution across all CPU cores",
          "DuckDB (C++): Vectorized in-process OLAP SQL engine directly querying Parquet, Delta & Arrow tables",
        ],
      },
      {
        x: 1036, y: 110, w: 530, h: 480, color: "green",
        title: "4. Validation, ML & Distributed Scale",
        bullets: [
          "Pydantic v2 (Rust) / Pandera: Contract validation at ingestion boundaries",
          "PySpark Arrow UDFs (pandas_udf / mapInArrow): Bridges single-node Python/NumPy/ML libraries to distributed Spark executors via Arrow batches",
          "Avoid row-by-row Python loops (GIL-bound) & legacy Pandas object-dtype strings",
        ],
        badges: [{ text: "Zero-Copy PyCapsule", color: "blue" }, { text: "GIL-Free Rust/C++", color: "red" }],
      },
      {
        x: 34, y: 635, w: 1532, h: 110, color: "slate",
        title: "When to Choose What: Single-Node (<100 GB) -> Polars / DuckDB | Multi-TB Distributed -> PySpark + Photon + Arrow UDFs",
        bullets: [],
      },
    ],
    arrows: [
      { x1: 430, y1: 460, x2: 364, y2: 460, dashed: true, label: "Pushdown" },
      { x1: 364, y1: 230, x2: 430, y2: 230, label: "Parquet Scan" },
      { x1: 700, y1: 335, x2: 700, y2: 365, dashed: true, label: "PyCapsule" },
      { x1: 970, y1: 230, x2: 1036, y2: 230, dashed: true, label: "Zero-Copy" },
      { x1: 970, y1: 470, x2: 1036, y2: 470, label: "Arrow Batches" },
    ],
  },

  // 20. rag_vector_search_data_pipeline.webp
  {
    file: "rag_vector_search_data_pipeline",
    outPath: WB("rag_vector_search_data_pipeline"),
    title: "Enterprise RAG & Hybrid Vector Search Data Pipeline",
    subtitle: "Offline Delta-to-Vector Streaming Sync + Online Hybrid Retrieval (BM25 + Dense RRF) -> Reranker -> LLM",
    legend: {
      solid: "Document Sync, Hybrid Retrieval & LLM Grounding Flow",
      dashed: "RAG Evaluation Telemetry (Faithfulness & Context Recall)",
    },
    boxes: [
      {
        x: 34, y: 105, w: 350, h: 255, color: "yellow",
        title: "1. Offline: Document Ingestion",
        bullets: [
          "PDFs, Docs, Code & Delta Lake tables",
          "Semantic chunking (512 tokens, 10% overlap)",
          "Delta Change Data Feed (CDF) tracks modified docs",
        ],
      },
      {
        x: 454, y: 105, w: 410, h: 255, color: "blue",
        title: "2. Offline: Embedding & Delta Sync",
        bullets: [
          "Embedding model encodes chunks into dense vectors",
          "Delta-to-Vector Streaming Sync upserts ONLY changed chunks",
          "Maintains metadata filters (doc_id, date, acl_groups)",
        ],
      },
      {
        x: 934, y: 105, w: 632, h: 255, color: "purple",
        title: "3. Hybrid Vector & Lexical Index (HNSW + BM25)",
        bullets: [
          "Stores dense semantic embeddings (ANN / HNSW graph) + sparse BM25 inverted keyword index",
          "Directly serves the Online Retrieval Engine with <20ms p99 latency!",
        ],
      },
      {
        x: 34, y: 440, w: 320, h: 295, color: "orange",
        title: "4. Online: User Query",
        bullets: [
          "User submits natural language question",
          "Embedded at runtime + tokenized for BM25 keyword match",
        ],
      },
      {
        x: 414, y: 440, w: 370, h: 295, color: "blue",
        title: "5. Hybrid Search + RRF",
        bullets: [
          "Queries Vector & BM25 Index in parallel",
          "Reciprocal Rank Fusion (RRF) merges dense semantic + exact keyword hits",
          "Returns Top-50 candidate passages",
        ],
      },
      {
        x: 844, y: 440, w: 330, h: 295, color: "red",
        title: "6. Cross-Encoder Reranker",
        bullets: [
          "Deeply scores (query, passage) pairs",
          "Prunes noise -> passes Top-5 highest-precision chunks to LLM",
        ],
      },
      {
        x: 1234, y: 440, w: 332, h: 295, color: "green",
        title: "7. Grounded LLM & Eval",
        bullets: [
          "Generates cited answer grounded in Top-5 chunks",
          "MLflow evaluates Faithfulness, Context Recall & Answer Relevance",
        ],
      },
    ],
    arrows: [
      { x1: 384, y1: 230, x2: 454, y2: 230, label: "CDF Chunks" },
      { x1: 864, y1: 230, x2: 934, y2: 230, label: "Delta Sync" },
      { x1: 1120, y1: 360, x2: 640, y2: 440, label: "Query Index (HNSW + BM25)" },
      { x1: 354, y1: 585, x2: 414, y2: 585, label: "Embed" },
      { x1: 784, y1: 585, x2: 844, y2: 585, label: "Top-50" },
      { x1: 1174, y1: 585, x2: 1234, y2: 585, label: "Top-5" },
    ],
  },

  // 21. spark_aqe_architecture_diagram.webp
  {
    file: "spark_aqe_architecture_diagram",
    outPath: WB("spark_aqe_architecture_diagram"),
    title: "Apache Spark Adaptive Query Execution (AQE) Runtime Mechanics",
    subtitle: "Post-Shuffle Statistics -> 1) Dynamic Coalescing, 2) Runtime SMJ -> BHJ Switch & 3) Skew Join Split",
    legend: {
      solid: "Runtime Physical Plan Re-Optimization Flow",
      dashed: "Actual Shuffle Map Statistics Feedback",
    },
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 120, color: "purple",
        title: "AQE Runtime Feedback Loop (spark.sql.adaptive.enabled = true)",
        bullets: [
          "After each shuffle stage completes, Spark inspects ACTUAL map output sizes & row counts (eliminating stale/missing table stats) and dynamically rewrites the remaining physical plan!",
        ],
      },
      {
        x: 34, y: 280, w: 492, h: 460, color: "blue",
        title: "1. Dynamically Coalesce Partitions",
        subtitle: "Eliminates Tiny-Task Overhead",
        bullets: [
          "Before AQE: 200 shuffle partitions with tiny scattered blocks (2MB, 5MB, 3MB...)",
          "AQE merges adjacent small partitions into target ~64MB-128MB blocks (advisoryPartitionSizeInBytes):",
          "Result: Cleanly coalesced Part 0, Part 1, Part 2 (distinct sequential partitions!)",
          "Dramatically reduces task scheduling & small-file output overhead",
        ],
      },
      {
        x: 554, y: 280, w: 492, h: 460, color: "green",
        title: "2. Dynamically Switch Join Strategy",
        subtitle: "SortMergeJoin -> BroadcastHashJoin",
        bullets: [
          "Static plan chose SortMergeJoin because table looked >10MB before filters.",
          "After filter executes, filtered table size drops to 8 MB (<= autoBroadcastJoinThreshold).",
          "AQE converts SortMergeJoin to BroadcastHashJoin (or Local Shuffle Reader) at runtime!",
          "Eliminates expensive sort & shuffle exchange on the large fact side",
        ],
      },
      {
        x: 1074, y: 280, w: 492, h: 460, color: "orange",
        title: "3. Dynamically Optimize Skew Joins",
        subtitle: "Split Skewed Side + Replicate Matching Side",
        bullets: [
          "Detects skewed partition P1 exceeding 5x median AND 256MB threshold.",
          "Splits P1 into 4 balanced sub-partitions: [P1-1, P1-2, P1-3, P1-4] (split sub-partitions!).",
          "Replicates ONLY the matching partition from the other join side across those 4 tasks.",
          "Eliminates long-tail straggler tasks and prevents spill OOMs",
        ],
      },
    ],
    arrows: [
      { x1: 280, y1: 220, x2: 280, y2: 280, dashed: true, label: "Actual Sizes" },
      { x1: 800, y1: 220, x2: 800, y2: 280, dashed: true, label: "Filtered 8MB" },
      { x1: 1320, y1: 220, x2: 1320, y2: 280, dashed: true, label: "Skew Detected" },
    ],
  },

  // 22. spark_broadcast_accumulators.webp
  {
    file: "spark_broadcast_accumulators",
    outPath: WB("spark_broadcast_accumulators"),
    title: "Apache Spark Broadcast Variables (TorrentBroadcast) & Distributed Accumulators",
    subtitle: "Read-Only P2P 4MB Chunk Distribution vs Write-Only Driver Counters (Retry Caveat)",
    legend: {
      solid: "TorrentBroadcast P2P Chunk & Accumulator Update Flow",
      dashed: "Driver Metadata & Task Control",
    },
    boxes: [
      {
        x: 34, y: 105, w: 740, h: 630, color: "blue",
        title: "1. Broadcast Variables (Read-Only Lookup Data)",
        subtitle: "BitTorrent-Style P2P Distribution (TorrentBroadcast)",
        bullets: [
          "Driver BlockManager serializes small lookup table (<=100MB) and splits it into 4MB chunks (Chunk 1, Chunk 2, Chunk 3...).",
          "Executors download different chunks from Driver and share chunks Peer-to-Peer (P2P), preventing Driver network bottleneck!",
          "Each Executor stores ONE private local copy in Storage Memory shared across all task threads on that executor.",
          "Zero per-task serialization overhead — ideal for BroadcastHashJoin & lookup dicts.",
        ],
        code: [
          "bc_rates = spark.sparkContext.broadcast(fx_dict)",
          "# Inside task: read-only lookup via bc_rates.value",
        ],
      },
      {
        x: 826, y: 105, w: 740, h: 630, color: "orange",
        title: "2. Distributed Accumulators (Write-Only Metrics)",
        subtitle: "Driver-Readable Only — Watch Speculation & Retry Double-Counting!",
        bullets: [
          "Executors can ONLY call acc.add(1) (calling acc.value inside an executor throws UnsupportedOperationException).",
          "Driver aggregates partial updates from completed tasks and reads final total via acc.value.",
          "CRITICAL CAVEAT: Inside Transformations (map/filter), task retries or speculative execution can DOUBLE-COUNT values! Only guaranteed exact inside Actions (foreach).",
          "Prefer Spark SQL aggregates or DLT Expectations for business-critical counts.",
        ],
        code: [
          "bad_rows = spark.sparkContext.accumulator(0)",
          "# Task: bad_rows.add(1)   (write-only on executor)",
          "# Driver: print(bad_rows.value)  (read on driver)",
        ],
      },
    ],
    arrows: [],
  },

  // 23. spark_savemode_architecture_diagram.webp
  {
    file: "spark_savemode_architecture_diagram",
    outPath: WB("spark_savemode_architecture_diagram"),
    title: "Apache Spark SaveMode Semantics & Delta Lake Atomic Overwrite Architecture",
    subtitle: "Append, Overwrite (Static vs Dynamic vs Delta Atomic replaceWhere), Ignore & ErrorIfExists (Default)",
    hideLegend: true,
    boxes: [
      {
        x: 34, y: 100, w: 365, h: 495, color: "green",
        title: "1. Append Mode",
        subtitle: "mode('append')",
        bullets: [
          "Adds new Parquet files to existing table/path without modifying existing files.",
          "Delta Lake: Appends AddFile actions atomically in _delta_log.",
          "Risk: Re-running without dedup creates duplicate rows (use MERGE for idempotency).",
        ],
      },
      {
        x: 423, y: 100, w: 420, h: 495, color: "red",
        title: "2. Overwrite Mode",
        subtitle: "Static vs Dynamic vs Delta Atomic",
        bullets: [
          "Plain Parquet (Static): Deletes old directory BEFORE writing — dangerous on mid-write crash!",
          "Dynamic Partition Overwrite: Stages new partition files first, then atomically swaps touched partitions.",
          "Delta Lake Atomic Overwrite: Writes new Parquet files FIRST, then commits RemoveFile + AddFile in ONE atomic JSON commit (zero downtime & Time Travel safe!).",
        ],
      },
      {
        x: 867, y: 100, w: 335, h: 495, color: "yellow",
        title: "3. Ignore Mode",
        subtitle: "mode('ignore')",
        bullets: [
          "If target table/path already exists, silently skips write (SQL CREATE TABLE IF NOT EXISTS semantics).",
          "Zero error thrown, zero data modified.",
          "Useful for one-time seed / bootstrap tables.",
        ],
      },
      {
        x: 1226, y: 100, w: 340, h: 495, color: "purple",
        title: "4. ErrorIfExists Mode (Default)",
        subtitle: "mode('errorifexists')",
        bullets: [
          "Spark's built-in default SaveMode.",
          "Throws AnalysisException immediately if target path or table already exists.",
          "Safety guard preventing accidental production data wipes.",
        ],
      },
      {
        x: 34, y: 625, w: 1532, h: 215, color: "blue",
        title: "Production Best Practice: Use Delta Lake Atomic replaceWhere Instead of Plain Parquet FileOutputCommitter",
        code: [
          "-- Atomic partition-scoped overwrite (safe under concurrent readers & crash-resilient)",
          "df.write.format('delta').mode('overwrite').option('replaceWhere', \"event_date = '2026-11-15'\").saveAsTable('silver.events')",
        ],
      },
    ],
    arrows: [],
  },

  // 24. spark_streaming_state_store.webp
  {
    file: "spark_streaming_state_store",
    outPath: WB("spark_streaming_state_store"),
    title: "Spark Structured Streaming Stateful Processing, Watermarks & RocksDB",
    subtitle: "Event-Time Watermark Formula, Exact Late-Data Boundary, RocksDB State Store & Output Modes",
    legend: {
      solid: "Streaming Micro-Batch, Watermark & Output Flow",
      dashed: "RocksDB Incremental State Snapshot to Checkpoint Store",
    },
    boxes: [
      {
        x: 34, y: 105, w: 490, h: 325, color: "yellow",
        title: "1. Event-Time Watermark Engine",
        subtitle: "Bounds Stateful Memory Growth",
        bullets: [
          "Formula: Watermark = max(event_time) - delay_threshold (e.g., 10 mins)",
          "Exact Boundary Rule (Spark Semantics):",
          "  • Accepted: event_time > Watermark (updates state)",
          "  • Dropped: event_time <= Watermark (late event discarded, expired state evicted!)",
        ],
      },
      {
        x: 584, y: 105, w: 500, h: 325, color: "purple",
        title: "2. RocksDB State Store Provider",
        subtitle: "Millions of Keys Without JVM Heap OOM",
        bullets: [
          "Moves stateful operator state (window aggs, stream-stream joins, dropDuplicates) off JVM heap into native C++ RocksDB on local NVMe SSD.",
          "Asynchronously uploads incremental SST changelog deltas to checkpointLocation/state/ on ADLS/S3.",
        ],
        code: [
          "spark.conf.set(",
          "  'spark.sql.streaming.stateStore.providerClass',",
          "  'com.databricks.sql.streaming.state.RocksDBStateStoreProvider')",
        ],
      },
      {
        x: 1144, y: 105, w: 422, h: 325, color: "blue",
        title: "3. Durable Checkpoint Store",
        subtitle: "checkpointLocation/ (ADLS / S3)",
        bullets: [
          "offsets/ : Kafka/Auto Loader batch offsets",
          "commits/ : Exactly-once committed batch IDs",
          "state/ : RocksDB incremental SST snapshots",
          "Enables zero-data-loss failover recovery",
        ],
      },
      {
        x: 34, y: 490, w: 492, h: 250, color: "green",
        title: "Output Mode: Append",
        bullets: [
          "Emits each finalized window row ONCE after Watermark passes window end.",
          "Requires Watermark for stateful aggregations; ideal for Delta Lake Silver/Gold.",
        ],
      },
      {
        x: 554, y: 490, w: 492, h: 250, color: "orange",
        title: "Output Mode: Update",
        bullets: [
          "Emits ONLY rows modified in the current micro-batch.",
          "Ideal for low-latency upsert sinks (foreachBatch + Delta MERGE).",
        ],
      },
      {
        x: 1074, y: 490, w: 492, h: 250, color: "red",
        title: "Output Mode: Complete",
        bullets: [
          "Re-emits the ENTIRE result table every micro-batch.",
          "Only safe for small bounded aggregations (no watermark state eviction!).",
        ],
      },
    ],
    arrows: [
      { x1: 524, y1: 265, x2: 584, y2: 265, label: "State Update" },
      { x1: 1084, y1: 265, x2: 1144, y2: 265, dashed: true, label: "Async SST" },
      { x1: 834, y1: 430, x2: 800, y2: 490, label: "Emit Micro-Batch" },
    ],
  },

  // 25. unity_catalog_architecture.webp
  {
    file: "unity_catalog_architecture",
    outPath: WB("unity_catalog_architecture"),
    title: "Databricks Unity Catalog — Unified Governance & 3-Level Namespace",
    subtitle: "Account-Level Metastore, catalog.schema.table / volume, External Locations & system.access.audit",
    legend: {
      solid: "Authorized Data Access & Cloud Storage I/O",
      dashed: "Metastore Grants, Credential Vending & Lineage Telemetry",
    },
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 120, color: "purple",
        title: "Account-Level Identity & Unity Catalog Metastore (1 Metastore per Cloud Region)",
        bullets: [
          "Synced via SCIM from Entra ID / Okta • Governs ALL workspaces in region centrally • Records audit, lineage & billing in system.access.audit, system.access.table_lineage & system.billing.usage.",
        ],
      },
      {
        x: 34, y: 280, w: 492, h: 245, color: "blue",
        title: "3-Level Namespace Hierarchy",
        bullets: [
          "1. Catalog: 'prod_analytics', 'dev_sandbox' (env/domain isolation)",
          "2. Schema: 'bronze', 'silver', 'gold' (logical grouping)",
          "3. Securable Objects: Managed/External Tables, Views, Volumes (unstructured files), Functions & AI Models",
        ],
      },
      {
        x: 554, y: 280, w: 492, h: 245, color: "red",
        title: "Authorized Compute Workspaces",
        bullets: [
          "Databricks SQL Warehouses, Lakeflow Jobs & Interactive Clusters",
          "Receives short-lived vended storage tokens from UC (zero storage keys on clusters!)",
          "Enforces Row Filters, Column Masks & ABAC at query plan time",
        ],
      },
      {
        x: 1074, y: 280, w: 492, h: 245, color: "slate",
        title: "System Tables & Data Lineage",
        bullets: [
          "system.access.audit : Every grant, query & login event",
          "system.access.column_lineage : Automated column-level graph",
          "system.billing.usage : Per-workspace & tagged FinOps cost tracking",
        ],
      },
      {
        x: 34, y: 585, w: 1532, h: 165, color: "green",
        title: "Cloud Object Storage (ADLS Gen2 / AWS S3 / GCS) via Storage Credentials & External Locations",
        bullets: [
          "Managed Identity / IAM Role encapsulated in UC Storage Credential • External Locations bind storage paths to RBAC grants • Compute reads/writes Parquet & Delta tables directly via vended tokens.",
        ],
      },
    ],
    arrows: [
      { x1: 280, y1: 220, x2: 280, y2: 280, dashed: true, label: "Catalog Grants" },
      { x1: 800, y1: 220, x2: 800, y2: 280, dashed: true, label: "Vended Tokens" },
      { x1: 1320, y1: 280, x2: 1320, y2: 220, dashed: true, label: "Audit & Lineage" },
      { x1: 800, y1: 525, x2: 800, y2: 585, label: "Direct Delta / Parquet I/O" },
    ],
  },
];
