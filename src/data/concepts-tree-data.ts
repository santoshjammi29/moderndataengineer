import { Concept } from "@/types/data";

// ============================================================================
// 1. Concept Map Hierarchy Types: Area → Domain → Topic → Concept
// ============================================================================

export type ConceptAreaId =
  | "queries-and-code"
  | "modelling-and-storage"
  | "pipelines-and-compute"
  | "analytics-and-bi"
  | "architecture-and-scale";

export interface ConceptAreaConfig {
  id: ConceptAreaId;
  title: string;
  shortTitle: string;
  description: string;
  accentHex: string;
  domainIds: string[];
}

export interface ConceptSubtopicPillar {
  id: string;
  title: string;
  description: string;
  match: string[];
  concepts: Concept[];
  isOther?: boolean;
}

export interface ConceptTopicPillar {
  id: string;
  areaId: ConceptAreaId;
  categoryKey: string;
  title: string;
  shortTitle: string;
  icon: string;
  badgeColor: string;
  colorHex: string;
  description: string;
  subtopics: ConceptSubtopicPillar[];
  totalCount: number;
}

export interface ConceptMapArea {
  id: ConceptAreaId;
  title: string;
  shortTitle: string;
  description: string;
  accentHex: string;
  domains: ConceptTopicPillar[];
  totalCount: number;
}

export type ConceptRelationKind = "requires" | "often confused with" | "used in";

export interface ConceptRelationLink {
  targetId: string;
  kind: ConceptRelationKind;
  note?: string;
}

export interface ConceptStudyEnrichment {
  plainMeaning?: string;
  workedExample?: string;
  commonMistake?: string;
  prerequisiteId?: string;
  nextConceptId?: string;
  problemLabel?: string;
  problemHref?: string;
  qaLabel?: string;
  qaHref?: string;
  diagramId?: string;
  diagramLabel?: string;
  aliases?: string[];
  symptoms?: string[];
  showMedallionFlow?: boolean;
}

export interface ConceptMapNodeIndex {
  concept: Concept;
  areaId: ConceptAreaId;
  areaTitle: string;
  domainId: string;
  domainTitle: string;
  topicId: string;
  topicTitle: string;
}

export interface ConceptMapHierarchy {
  areas: ConceptMapArea[];
  domains: ConceptTopicPillar[];
  totalUniqueConcepts: number;
  byId: Map<string, ConceptMapNodeIndex>;
}

// ============================================================================
// 2. Five Starting Areas (Independent of the 5 Site Navigation Sections)
// ============================================================================

export const CONCEPT_MAP_AREAS: ConceptAreaConfig[] = [
  {
    id: "queries-and-code",
    title: "Queries & code",
    shortTitle: "Queries & code",
    description: "SQL Server query semantics, window functions, indexing, and Python data engineering.",
    accentHex: "#4f46e5",
    domainIds: ["sql-server", "python"],
  },
  {
    id: "modelling-and-storage",
    title: "Modelling & storage",
    shortTitle: "Modelling & storage",
    description: "Dimensional modelling, grain, CDC, Parquet/Iceberg/Delta storage, and modern lakehouse.",
    accentHex: "#0891b2",
    domainIds: ["general-de", "datalake-storage", "modern-lakehouse"],
  },
  {
    id: "pipelines-and-compute",
    title: "Pipelines & compute",
    shortTitle: "Pipelines & compute",
    description: "ADF, Airflow, dbt, Apache Spark internals, and the Databricks platform (kept distinct).",
    accentHex: "#ea580c",
    domainIds: ["adf", "airflow", "dbt", "spark-core", "databricks-lakehouse"],
  },
  {
    id: "analytics-and-bi",
    title: "Analytics & BI",
    shortTitle: "Analytics & BI",
    description: "Microsoft Fabric capacities, OneLake, Direct Lake, and Power BI DAX & VertiPaq.",
    accentHex: "#2563eb",
    domainIds: ["fabric", "power-bi"],
  },
  {
    id: "architecture-and-scale",
    title: "Architecture & scale",
    shortTitle: "Architecture & scale",
    description: "Database storage engines, transactions, distributed systems, and scale design.",
    accentHex: "#7c3aed",
    domainIds: ["database-arch", "system-design"],
  },
];

// ============================================================================
// 3. Fourteen Preserved Domains & Structured Topics
// ============================================================================

export const TOPIC_PILLARS_CONFIG: Array<{
  id: string;
  areaId: ConceptAreaId;
  categoryKey: string;
  title: string;
  shortTitle: string;
  icon: string;
  badgeColor: string;
  colorHex: string;
  description: string;
  subtopics: Array<{
    id: string;
    title: string;
    description: string;
    match: string[];
  }>;
}> = [
  // ── Area 1: Queries & code ──
  {
    id: "sql-server",
    areaId: "queries-and-code",
    categoryKey: "SQL SERVER",
    title: "SQL Server",
    shortTitle: "SQL Server",
    icon: "sql",
    badgeColor: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    colorHex: "#4f46e5",
    description: "T-SQL query semantics, window functions, indexing, execution plans, and concurrency.",
    subtopics: [
      {
        id: "sql-window-functions-topic",
        title: "Window functions",
        description: "ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, tie-breaking, and ROWS vs RANGE frames.",
        match: ["window", "row_number", "rank", "dense_rank", "lag", "lead", "framing", "rows vs range", "cte", "recursive"],
      },
      {
        id: "sql-indexing-plans",
        title: "Indexing & execution plans",
        description: "Clustered vs non-clustered B-Trees, columnstore, SARGability, statistics, and parameter sniffing.",
        match: ["index", "columnstore", "sarg", "seek", "scan", "plan", "parameter", "statistics", "histogram", "query store", "join", "order by", "sort", "hash"],
      },
      {
        id: "sql-transactions-locking",
        title: "Transactions, isolation & deadlocks",
        description: "Isolation levels, RCSI, locking hierarchies, deadlocks, MERGE concurrency, and TempDB.",
        match: ["isolation", "lock", "deadlock", "rcsi", "snapshot", "transaction", "merge", "tempdb", "blocking", "acid"],
      },
      {
        id: "sql-ha-ops",
        title: "High availability & administration",
        description: "Always On Availability Groups, read replicas, backups, and storage management.",
        match: ["always on", "replica", "backup", "recovery", "log shipping", "partition", "compression", "filegroup"],
      },
    ],
  },
  {
    id: "python",
    areaId: "queries-and-code",
    categoryKey: "PYTHON",
    title: "Python",
    shortTitle: "Python",
    icon: "python",
    badgeColor: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    colorHex: "#2563eb",
    description: "Standard-library streaming iterators, memory efficiency, concurrency, Arrow, and Polars.",
    subtopics: [
      {
        id: "py-core-streaming",
        title: "Iterators, memory & contracts",
        description: "Generators, context managers, type hints, Pydantic validation, and bounded-RAM processing.",
        match: ["generator", "iterator", "memory", "gc", "tracemalloc", "context manager", "type hint", "pydantic", "comprehension", "decorator"],
      },
      {
        id: "py-concurrency",
        title: "Concurrency, GIL & AsyncIO",
        description: "CPython GIL trade-offs, multiprocessing, threading, and AsyncIO I/O-bound extractors.",
        match: ["gil", "async", "asyncio", "concurrency", "multiprocessing", "multithreading", "thread", "process"],
      },
      {
        id: "py-arrow-polars",
        title: "Vectorisation, Arrow & Polars",
        description: "Apache Arrow zero-copy memory, Flight IPC, Polars LazyFrame, Pandas vectorisation, and Rust PyO3.",
        match: ["polars", "arrow", "pandas", "vectoriz", "flight", "pyo3", "rust", "lazyframe"],
      },
    ],
  },

  // ── Area 2: Modelling & storage ──
  {
    id: "general-de",
    areaId: "modelling-and-storage",
    categoryKey: "GENERAL DE",
    title: "General Data Engineering",
    shortTitle: "General DE",
    icon: "general-de",
    badgeColor: "bg-teal-500/10 text-teal-500 border-teal-500/20",
    colorHex: "#0d9488",
    description: "Dimensional modelling, grain, SCDs, CDC, idempotency, streaming semantics, and contracts.",
    subtopics: [
      {
        id: "de-dimensional-modelling",
        title: "Dimensional modelling & grain",
        description: "Fact/dimension grain, SCD Types 1–6, conformed dimensions, bridges, and Data Vault.",
        match: ["dimension", "fact", "scd", "slowly changing", "star", "snowflake", "grain", "kimball", "vault", "surrogate", "bridge"],
      },
      {
        id: "de-ingestion-cdc",
        title: "CDC, idempotency & reliability",
        description: "Change Data Capture, replay-safe idempotency, ETL vs ELT, backfills, and reconciliation.",
        match: ["cdc", "change data", "idempoten", "etl", "elt", "backfill", "dedup", "replay", "reconcil"],
      },
      {
        id: "de-streaming-architecture",
        title: "Streaming & event-driven patterns",
        description: "Event time, watermarks, Kappa/Lambda patterns, Kafka partitioning, and delivery guarantees.",
        match: ["stream", "kafka", "event", "kappa", "lambda", "watermark", "exactly-once", "at-least-once", "outbox"],
      },
      {
        id: "de-governance-mesh",
        title: "Data contracts, quality & mesh",
        description: "Data contracts, observability, Data Mesh domains, and orchestration fundamentals.",
        match: ["contract", "mesh", "observability", "quality", "lineage", "orchestration", "catalog", "governance"],
      },
    ],
  },
  {
    id: "datalake-storage",
    areaId: "modelling-and-storage",
    categoryKey: "DATALAKE ARCHITECTURE",
    title: "Data Lake Architecture",
    shortTitle: "Data Lake",
    icon: "datalake",
    badgeColor: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
    colorHex: "#0891b2",
    description: "Object storage, Parquet/ORC/Avro formats, Delta/Iceberg/Hudi protocols, and file layout.",
    subtopics: [
      {
        id: "lake-open-formats",
        title: "Open table formats (Delta / Iceberg / Hudi)",
        description: "ACID transaction logs, snapshots, time travel, schema evolution, and UniForm interoperability.",
        match: ["delta", "iceberg", "hudi", "uniform", "time travel", "schema evolution", "schema enforcement", "acid", "sharing", "snapshot"],
      },
      {
        id: "lake-file-layouts",
        title: "Columnar formats & object storage",
        description: "Parquet, ORC, Avro, HDFS, ADLS/S3 object storage semantics, and encoding internals.",
        match: ["parquet", "orc", "avro", "hdfs", "object storage", "adls", "s3", "columnar", "compression"],
      },
      {
        id: "lake-compaction-clustering",
        title: "Partitioning, clustering & compaction",
        description: "Small files problem, Z-Ordering, Liquid Clustering, partitioning strategy, and Medallion layers.",
        match: ["small file", "partition", "z-order", "liquid", "compact", "vacuum", "medallion", "bronze", "silver", "gold"],
      },
    ],
  },
  {
    id: "modern-lakehouse",
    areaId: "modelling-and-storage",
    categoryKey: "MODERN LAKEHOUSE",
    title: "Modern Lakehouse",
    shortTitle: "Modern Lakehouse",
    icon: "lakehouse",
    badgeColor: "bg-sky-500/10 text-sky-500 border-sky-500/20",
    colorHex: "#0284c7",
    description: "Deletion Vectors, Iceberg hidden partitioning, FinOps, DataOps/DevSecOps, and AI/RAG serving.",
    subtopics: [
      {
        id: "mod-table-internals",
        title: "Lakehouse storage internals",
        description: "Deletion Vectors vs CoW, Iceberg hidden partitioning, vectorized Parquet decoding, and CAP/PACELC.",
        match: ["deletion vector", "iceberg", "parquet", "hidden partition", "manifest", "cap", "pacelc", "copy-on-write", "merge-on-read"],
      },
      {
        id: "mod-compute-streaming",
        title: "Modern compute, AQE & streaming",
        description: "Spark 4.0 AQE, serverless Photon, streaming watermarks, and Airflow 3 assets.",
        match: ["spark", "aqe", "photon", "serverless", "watermark", "streaming", "airflow", "fabric capacity", "smoothing"],
      },
      {
        id: "mod-governance-ai",
        title: "Governance, FinOps & AI serving",
        description: "Unity Catalog ABAC, ODCS data contracts, DBU/FinOps allocation, MCP, and RAG vector search.",
        match: ["unity catalog", "abac", "contract", "mesh", "mcp", "hnsw", "vector", "rag", "finops", "dbu", "lineage"],
      },
      {
        id: "mod-dataops-devsecops",
        title: "DataOps, CI/CD & DevSecOps",
        description: "DABs, Terraform OIDC, Write-Audit-Publish (WAP), Cosign/SBOM, and SEV-1 triage.",
        match: ["oidc", "terraform", "devsecops", "dataops", "write-audit-publish", "wap", "cosign", "sbom", "sev-1", "gitleaks", "dab", "asset bundle", "slim ci"],
      },
    ],
  },

  // ── Area 3: Pipelines & compute ──
  {
    id: "adf",
    areaId: "pipelines-and-compute",
    categoryKey: "ADF",
    title: "Azure Data Factory",
    shortTitle: "ADF",
    icon: "adf",
    badgeColor: "bg-sky-500/10 text-sky-500 border-sky-500/20",
    colorHex: "#0ea5e9",
    description: "Metadata-driven copy pipelines, integration runtimes, triggers, and incremental watermarks.",
    subtopics: [
      {
        id: "adf-pipelines-triggers",
        title: "Pipelines, triggers & incremental loads",
        description: "Tumbling window triggers, watermark patterns, idempotency, and concurrency controls.",
        match: ["trigger", "tumbling", "watermark", "incremental", "pipeline", "idempoten", "concurrency", "parameter", "foreach", "lookup"],
      },
      {
        id: "adf-runtimes-connectivity",
        title: "Integration runtimes & private connectivity",
        description: "Azure IR, Self-Hosted IR (SHIR), managed VNet, linked services, and Key Vault secrets.",
        match: ["integration runtime", "shir", "linked service", "dataset", "vnet", "private", "key vault", "managed identity"],
      },
      {
        id: "adf-dataflows-ops",
        title: "Mapping Data Flows & monitoring",
        description: "Spark-backed Mapping Data Flows, copy tuning (DIUs), alerts, and CI/CD ARM deployment.",
        match: ["data flow", "copy", "diu", "monitor", "alert", "arm", "ci/cd", "git"],
      },
    ],
  },
  {
    id: "airflow",
    areaId: "pipelines-and-compute",
    categoryKey: "APACHE AIRFLOW",
    title: "Apache Airflow",
    shortTitle: "Airflow",
    icon: "airflow",
    badgeColor: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    colorHex: "#10b981",
    description: "DAG scheduling, data intervals, executors, deferrable sensors, and safe backfills.",
    subtopics: [
      {
        id: "af-dags-intervals",
        title: "DAGs, data intervals & backfills",
        description: "Logical dates, catchup/backfills, dynamic task mapping, XComs, and TaskFlow API.",
        match: ["dag", "interval", "backfill", "catchup", "xcom", "taskflow", "dynamic", "mapping", "dataset", "asset", "schedule"],
      },
      {
        id: "af-executors-sensors",
        title: "Executors, scheduler & deferrable sensors",
        description: "Celery vs KubernetesExecutor, triggerer async sensors, pools, and scheduler heartbeats.",
        match: ["executor", "scheduler", "triggerer", "sensor", "deferrable", "celery", "kubernetes", "worker", "pool", "slot"],
      },
      {
        id: "af-ops-security",
        title: "Retries, SLAs & connections",
        description: "Idempotent retries, SLA misses, secrets backends, connections, and DAG parsing isolation.",
        match: ["retry", "sla", "secret", "connection", "hook", "operator", "variable", "parsing"],
      },
    ],
  },
  {
    id: "dbt",
    areaId: "pipelines-and-compute",
    categoryKey: "DBT",
    title: "dbt",
    shortTitle: "dbt",
    icon: "dbt",
    badgeColor: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    colorHex: "#f97316",
    description: "SQL transformation DAGs, incremental models, snapshots, contracts, and Slim CI.",
    subtopics: [
      {
        id: "dbt-materializations",
        title: "Materializations & incremental models",
        description: "Tables, views, ephemeral, incremental merge/delete+insert strategies, and snapshots (SCD2).",
        match: ["incremental", "materialization", "snapshot", "ephemeral", "view", "table", "merge", "insert_overwrite", "microbatch"],
      },
      {
        id: "dbt-testing-contracts",
        title: "Tests, contracts & freshness",
        description: "Model contracts, unit tests, schema/data tests, source freshness, and versions.",
        match: ["test", "contract", "freshness", "source", "seed", "unit", "version", "exposure"],
      },
      {
        id: "dbt-macros-ci",
        title: "Jinja macros, Slim CI & semantic layer",
        description: "State deferral (`state:modified+ --defer`), Jinja macros, packages, and MetricFlow.",
        match: ["jinja", "macro", "slim ci", "defer", "state", "semantic", "metricflow", "mesh", "package", "selector"],
      },
    ],
  },
  {
    id: "spark-core",
    areaId: "pipelines-and-compute",
    categoryKey: "SPARK & DATABRICKS",
    title: "Spark Internals",
    shortTitle: "Spark",
    icon: "spark",
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    colorHex: "#d97706",
    description: "Apache Spark execution engine: Catalyst, AQE, shuffle/memory, skew, and Structured Streaming.",
    subtopics: [
      {
        id: "spark-query-optimisation",
        title: "Query optimisation",
        description: "Catalyst Logical/Physical plans, Adaptive Query Execution (AQE), CBO, broadcast joins, and Whole-Stage CodeGen.",
        match: ["aqe", "adaptive", "catalyst", "broadcast", "plan", "cost-based", "cbo", "codegen", "predicate pushdown", "pruning", "join", "fan-out", "fanout", "grain"],
      },
      {
        id: "spark-shuffle-memory",
        title: "Shuffle, skew & memory",
        description: "Tungsten off-heap memory, execution vs storage pools, disk spill, GC pressure, skew, and partitioning.",
        match: ["shuffle", "skew", "salt", "spill", "tungsten", "memory", "oom", "gc", "partition", "coalesce", "repartition", "cache", "persist", "off-heap"],
      },
      {
        id: "spark-core-runtime",
        title: "Core execution & DataFrames",
        description: "Driver vs executor topology, RDDs, lazy evaluation, transformations vs actions, and Spark Connect.",
        match: ["session", "rdd", "dataframe", "dataset", "lazy", "driver", "executor", "stage", "task", "dag", "connect", "udf", "window"],
      },
      {
        id: "spark-streaming-engine",
        title: "Structured Streaming & state",
        description: "Event-time watermarking, late data, RocksDB state store, checkpoints, and output modes.",
        match: ["streaming", "watermark", "checkpoint", "micro-batch", "trigger", "stateful", "rocksdb", "late"],
      },
    ],
  },
  {
    id: "databricks-lakehouse",
    areaId: "pipelines-and-compute",
    categoryKey: "DATABRICKS",
    title: "Databricks Platform",
    shortTitle: "Databricks",
    icon: "databricks",
    badgeColor: "bg-red-500/10 text-red-500 border-red-500/20",
    colorHex: "#dc2626",
    description: "Databricks Workspace, Photon, Delta Lake operations, Lakeflow/DLT, Unity Catalog, and DABs.",
    subtopics: [
      {
        id: "dbx-delta-ops",
        title: "Delta Lake operations & layout",
        description: "Transaction log, MERGE, OPTIMIZE, Z-Order, Liquid Clustering, Deletion Vectors, CDF, and VACUUM.",
        match: ["delta", "merge", "optimize", "z-order", "liquid", "vacuum", "time travel", "cdf", "change data feed", "acid", "deletion vector"],
      },
      {
        id: "dbx-compute-photon",
        title: "Compute, clusters & Photon",
        description: "Job vs All-Purpose clusters, SQL Warehouses, Serverless compute, Photon C++ engine, and cluster policies.",
        match: ["cluster", "photon", "serverless", "warehouse", "runtime", "policy", "workspace", "notebook", "dbfs", "dbutils", "magic"],
      },
      {
        id: "dbx-ingestion-workflows",
        title: "Auto Loader, Lakeflow & Workflows",
        description: "Auto Loader (`cloudFiles`), Lakeflow / DLT expectations, Databricks Workflows, and Asset Bundles (DABs).",
        match: ["auto loader", "autoloader", "cloudfiles", "dlt", "live table", "lakeflow", "workflow", "job", "expectation", "bundle", "dab", "repos", "medallion"],
      },
      {
        id: "dbx-unity-governance",
        title: "Unity Catalog & governance",
        description: "3-level namespace, metastores, fine-grained ACLs, row/column masking, lineage, and Delta Sharing.",
        match: ["unity catalog", "metastore", "catalog", "privilege", "lineage", "sharing", "mask", "access control", "governance", "clean room", "explorer"],
      },
    ],
  },

  // ── Area 4: Analytics & BI ──
  {
    id: "fabric",
    areaId: "analytics-and-bi",
    categoryKey: "FABRIC",
    title: "Microsoft Fabric",
    shortTitle: "Fabric",
    icon: "fabric",
    badgeColor: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    colorHex: "#2563eb",
    description: "OneLake storage, shortcuts, F-SKU capacities, Direct Lake serving, and Purview governance.",
    subtopics: [
      {
        id: "fab-onelake-storage",
        title: "OneLake, shortcuts & Medallion",
        description: "Logical OneLake storage, cross-cloud shortcuts, V-Order Parquet, and Medallion Lakehouses.",
        match: ["onelake", "shortcut", "lakehouse", "v-order", "medallion", "mirroring", "storage"],
      },
      {
        id: "fab-compute-capacities",
        title: "Capacities, Warehouses & ingestion",
        description: "F-SKU smoothing/bursting, Fabric Data Warehouse, Dataflows Gen2, KQL, and Spark.",
        match: ["capacity", "sku", "f64", "warehouse", "dataflow", "kql", "pipeline", "notebook", "spark", "eventstream"],
      },
      {
        id: "fab-direct-lake-governance",
        title: "Direct Lake & workspace governance",
        description: "Direct Lake framing, Semantic Link, XMLA, workspace roles, Git integration, and Purview.",
        match: ["direct lake", "semantic", "xmla", "workspace", "purview", "git", "copilot", "role", "identity", "security"],
      },
    ],
  },
  {
    id: "power-bi",
    areaId: "analytics-and-bi",
    categoryKey: "POWER BI",
    title: "Power BI",
    shortTitle: "Power BI",
    icon: "powerbi",
    badgeColor: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    colorHex: "#eab308",
    description: "Star schemas, VertiPaq compression, DAX evaluation context, storage modes, and RLS.",
    subtopics: [
      {
        id: "pbi-dax-context",
        title: "DAX evaluation context & measures",
        description: "Row context, filter context, CALCULATE context transition, calculation groups, and time intelligence.",
        match: ["dax", "row context", "filter context", "calculate", "calculation group", "measure", "context", "iterator"],
      },
      {
        id: "pbi-storage-vertipaq",
        title: "VertiPaq & storage modes",
        description: "Import vs DirectQuery vs Composite vs Hybrid tables, VertiPaq encoding, and query folding.",
        match: ["import", "directquery", "vertipaq", "composite", "hybrid", "folding", "incremental refresh", "aggregation", "star schema"],
      },
      {
        id: "pbi-security-alm",
        title: "RLS, TMDL & deployment ALM",
        description: "Row-Level Security, PBIP/TMDL source control, and enterprise semantic model governance.",
        match: ["rls", "row-level", "pbip", "tmdl", "security", "deployment", "workspace", "xmla"],
      },
    ],
  },

  // ── Area 5: Architecture & scale ──
  {
    id: "database-arch",
    areaId: "architecture-and-scale",
    categoryKey: "DATABASE ARCHITECTURE",
    title: "Database Architecture",
    shortTitle: "Database Arch",
    icon: "database",
    badgeColor: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    colorHex: "#7c3aed",
    description: "Storage engines (B-Tree vs LSM-Tree), WAL, MVCC, query planners, and replication internals.",
    subtopics: [
      {
        id: "db-storage-engines",
        title: "Storage engines & indexes",
        description: "B+Trees, LSM-Trees, compaction, page layouts, Bloom filters, and multi-index zigzag joins.",
        match: ["b-tree", "btree", "lsm", "wal", "write-ahead", "page", "buffer", "bloom", "index", "columnar", "zigzag", "compaction"],
      },
      {
        id: "db-mvcc-transactions",
        title: "MVCC, concurrency & recovery",
        description: "Multi-Version Concurrency Control, 2PL, SSI, ARIES recovery, and write-skew anomalies.",
        match: ["mvcc", "concurrency", "serializ", "snapshot", "2pl", "lock", "aries", "recovery", "checkpoint", "acid", "isolation"],
      },
      {
        id: "db-scaling-replication",
        title: "Sharding, partitioning & replication",
        description: "Consistent hashing, leader/follower replication, quorum reads/writes, and distributed transactions.",
        match: ["shard", "partition", "replicat", "quorum", "raft", "paxos", "2pc", "distributed", "consensus", "hash"],
      },
    ],
  },
  {
    id: "system-design",
    areaId: "architecture-and-scale",
    categoryKey: "SYSTEM DESIGN",
    title: "System Design",
    shortTitle: "System Design",
    icon: "system-design",
    badgeColor: "bg-violet-500/10 text-violet-500 border-violet-500/20",
    colorHex: "#6d28d9",
    description: "Scalability, resilience, rate limiting, caching, sagas, multi-region failover, and backpressure.",
    subtopics: [
      {
        id: "sd-resilience-patterns",
        title: "Resilience, retries & backpressure",
        description: "Circuit breakers, bulkheads, idempotency keys, dead-letter queues, and rate limiting.",
        match: ["circuit", "bulkhead", "rate limit", "token bucket", "backpressure", "idempoten", "dlq", "dead letter", "retry", "chaos"],
      },
      {
        id: "sd-distributed-coordination",
        title: "Distributed state, sagas & consistency",
        description: "Sagas, outbox pattern, CAP/PACELC trade-offs, distributed locks, and leader election.",
        match: ["saga", "outbox", "consistency", "cap", "pacelc", "eventual", "leader", "clock", "vector clock", "consensus"],
      },
      {
        id: "sd-serving-caching",
        title: "Caching, load balancing & multi-region",
        description: "CDN/Redis caching tiers, hot-key mitigation, multi-region active-active failover, and capacity planning.",
        match: ["cache", "redis", "cdn", "load balanc", "multi-region", "failover", "hot key", "latency", "throughput", "sla", "slo"],
      },
    ],
  },
];

// ============================================================================
// 4. Explicit Concept-to-Topic Assignments (Replaces First-Substring Guessing)
// ============================================================================

export const EXPLICIT_CONCEPT_TOPIC_MAP: Record<string, { domainId: string; topicId: string }> = {
  // Benchmark Journey 1: AQE & Spark Query Optimisation
  "spark-aqe": { domainId: "spark-core", topicId: "spark-query-optimisation" },
  "spark-aqe-deep-dive": { domainId: "spark-core", topicId: "spark-query-optimisation" },
  "spark-aqe-coalescing": { domainId: "spark-core", topicId: "spark-query-optimisation" },
  "spark-catalyst": { domainId: "spark-core", topicId: "spark-query-optimisation" },
  "spark-broadcast-hash-join": { domainId: "spark-core", topicId: "spark-query-optimisation" },
  "spark-broadcast-nested-loop-join-trap": { domainId: "spark-core", topicId: "spark-query-optimisation" },
  "spark-join-fanout-grain-verification": { domainId: "spark-core", topicId: "spark-query-optimisation" },
  "spark-data-skew": { domainId: "spark-core", topicId: "spark-shuffle-memory" },
  "spark-data-skew-remediation": { domainId: "spark-core", topicId: "spark-shuffle-memory" },
  "spark-spill": { domainId: "spark-core", topicId: "spark-shuffle-memory" },
  "spark-tungsten": { domainId: "spark-core", topicId: "spark-shuffle-memory" },
  "spark-watermark": { domainId: "spark-core", topicId: "spark-streaming-engine" },
  "databricks-watermarks-late-data": { domainId: "spark-core", topicId: "spark-streaming-engine" },

  // Benchmark Journey 2: SQL Server Window Functions & ROW_NUMBER
  "sql-window-functions": { domainId: "sql-server", topicId: "sql-window-functions-topic" },
  "sql-row-number-vs-rank-vs-dense-rank": { domainId: "sql-server", topicId: "sql-window-functions-topic" },
  "sql-iceberg-window-framing": { domainId: "sql-server", topicId: "sql-window-functions-topic" },
  "sql-cte": { domainId: "sql-server", topicId: "sql-window-functions-topic" },
  "sql-clustered-index": { domainId: "sql-server", topicId: "sql-indexing-plans" },
  "sql-non-clustered": { domainId: "sql-server", topicId: "sql-indexing-plans" },
  "sql-parameter-sniffing": { domainId: "sql-server", topicId: "sql-indexing-plans" },
  "sql-deadlocks": { domainId: "sql-server", topicId: "sql-transactions-locking" },
  "sql-isolation-levels": { domainId: "sql-server", topicId: "sql-transactions-locking" },
  "sql-rcsi": { domainId: "sql-server", topicId: "sql-transactions-locking" },
  "sql-iceberg-merge": { domainId: "sql-server", topicId: "sql-transactions-locking" },

  // Modelling, Storage & Lakehouse
  "de-fact-table": { domainId: "general-de", topicId: "de-dimensional-modelling" },
  "de-dimension-table": { domainId: "general-de", topicId: "de-dimensional-modelling" },
  "de-scd-2": { domainId: "general-de", topicId: "de-dimensional-modelling" },
  "de-cdc": { domainId: "general-de", topicId: "de-ingestion-cdc" },
  "de-idempotency": { domainId: "general-de", topicId: "de-ingestion-cdc" },
  "pipeline-idempotency-data-engineering": { domainId: "general-de", topicId: "de-ingestion-cdc" },
  "dl-delta-lake": { domainId: "datalake-storage", topicId: "lake-open-formats" },
  "dl-apache-iceberg": { domainId: "datalake-storage", topicId: "lake-open-formats" },
  "dl-small-files": { domainId: "datalake-storage", topicId: "lake-compaction-clustering" },
  "dl-liquid-clustering": { domainId: "datalake-storage", topicId: "lake-compaction-clustering" },
  "fabric-medallion": { domainId: "fabric", topicId: "fab-onelake-storage" },
  "databricks-medallion-architecture-on-databricks": { domainId: "databricks-lakehouse", topicId: "dbx-ingestion-workflows" },
  "delta-deletion-vectors": { domainId: "modern-lakehouse", topicId: "mod-table-internals" },
  "spark4-aqe-dynamic-shuffle": { domainId: "modern-lakehouse", topicId: "mod-compute-streaming" },

  // Python
  "py-concept-generators": { domainId: "python", topicId: "py-core-streaming" },
  "py-concept-polars-lazyframe": { domainId: "python", topicId: "py-arrow-polars" },
  "py-concept-apache-arrow": { domainId: "python", topicId: "py-arrow-polars" },

  // Analytics & BI
  "fabric-direct-lake": { domainId: "fabric", topicId: "fab-direct-lake-governance" },
  "pbi-filter-context": { domainId: "power-bi", topicId: "pbi-dax-context" },
  "pbi-row-context": { domainId: "power-bi", topicId: "pbi-dax-context" },
  "pbi-calculate": { domainId: "power-bi", topicId: "pbi-dax-context" },
  "pbi-star-schema": { domainId: "power-bi", topicId: "pbi-storage-vertipaq" },

  // AI & LLM Engineering (360° Interview Playbook -> Modern Lakehouse AI Serving)
  "ai-eng-kv-cache": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-prompt-caching": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-semantic-caching": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-speculative-decoding": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-context-window-vs-effective-context": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-hybrid-search-bm25-vectors": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-reranking": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-structured-outputs": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-tool-calling": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-llm-as-a-judge": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-eval-sets": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-guardrails": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-prompt-injection": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-token-budgets": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
  "ai-eng-model-routing": { domainId: "modern-lakehouse", topicId: "mod-governance-ai" },
};

// ============================================================================
// 5. Labelled Secondary Cross-Links ("requires", "often confused with", "used in")
// ============================================================================

export const CONCEPT_RELATIONSHIPS: Record<string, ConceptRelationLink[]> = {
  "spark-aqe": [
    { targetId: "spark-catalyst", kind: "requires", note: "AQE re-optimises the physical plan Catalyst produced once shuffle statistics arrive." },
    { targetId: "spark-broadcast-hash-join", kind: "used in", note: "AQE dynamically converts SortMergeJoin to BroadcastHashJoin when a post-filter side shrinks below threshold." },
    { targetId: "spark-data-skew", kind: "used in", note: "AQE skew join optimization splits oversized shuffle partitions at runtime." },
    { targetId: "spark-spill", kind: "often confused with", note: "AQE coalescing reduces empty partitions, whereas spill is caused by per-task memory pressure." },
  ],
  "spark-broadcast-hash-join": [
    { targetId: "spark-aqe", kind: "used in", note: "AQE can downgrade or upgrade a join to BHJ dynamically at runtime." },
    { targetId: "spark-spill", kind: "often confused with", note: "Oversized broadcasts cause driver/executor OOM rather than graceful shuffle spill." },
    { targetId: "spark-join-fanout-grain-verification", kind: "requires", note: "Verify dimension uniqueness before broadcasting or a 1:N dimension multiplies fact rows." },
  ],
  "spark-join-fanout-grain-verification": [
    { targetId: "de-fact-table", kind: "requires", note: "Know the declared grain of every fact table before joining." },
    { targetId: "pbi-star-schema", kind: "used in", note: "Star schemas prevent many-to-many inflation between lines, payments, and refunds." },
    { targetId: "sql-row-number-vs-rank-vs-dense-rank", kind: "used in", note: "Pre-aggregate or deduplicate to the target grain before joining." },
  ],
  "sql-row-number-vs-rank-vs-dense-rank": [
    { targetId: "sql-window-functions", kind: "requires", note: "Built on PARTITION BY / ORDER BY window evaluation." },
    { targetId: "sql-iceberg-window-framing", kind: "often confused with", note: "Ranking functions ignore ROWS/RANGE frames; running totals depend critically on them." },
    { targetId: "de-cdc", kind: "used in", note: "Deterministic tie-breaking (event_ts DESC, source_seq DESC) resolves latest CDC status." },
  ],
  "sql-window-functions": [
    { targetId: "sql-row-number-vs-rank-vs-dense-rank", kind: "used in", note: "Pick ROW_NUMBER when ties need a single winner; DENSE_RANK for Nth distinct value." },
    { targetId: "sql-iceberg-window-framing", kind: "requires", note: "Default RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW combines peer rows on equal ORDER BY values." },
    { targetId: "sql-cte", kind: "used in", note: "Wrap window functions in a CTE (or QUALIFY) because WHERE executes before windows." },
  ],
  "de-cdc": [
    { targetId: "de-idempotency", kind: "requires", note: "Replayed batches and out-of-order updates must converge to the same state." },
    { targetId: "de-scd-2", kind: "used in", note: "Apply ordered CDC changes into SCD Type 2 history without resurrecting deleted rows." },
    { targetId: "sql-row-number-vs-rank-vs-dense-rank", kind: "used in", note: "Rank incoming events per business key before MERGE." },
  ],
  "de-idempotency": [
    { targetId: "de-cdc", kind: "used in", note: "Prevents duplicate commits when a job crashes after writing but before updating its cursor." },
    { targetId: "spark-watermark", kind: "often confused with", note: "Watermarks bound late-event state; idempotency keys guard against duplicate sink writes." },
  ],
  "de-fact-table": [
    { targetId: "de-dimension-table", kind: "used in", note: "Facts measure events at a declared grain; dimensions supply descriptive context." },
    { targetId: "spark-join-fanout-grain-verification", kind: "often confused with", note: "Joining two facts directly (e.g. order lines × payments) inflates totals unless reconciled at order grain." },
    { targetId: "pbi-star-schema", kind: "used in", note: "Power BI and Direct Lake depend on clean 1:N star relationships." },
  ],
  "fabric-medallion": [
    { targetId: "dl-delta-lake", kind: "requires", note: "Bronze/Silver/Gold layers rely on ACID Delta tables for replay and time travel." },
    { targetId: "de-idempotency", kind: "requires", note: "Bronze immutability lets Silver/Gold recompute idempotently after bugs." },
  ],
  "databricks-medallion-architecture-on-databricks": [
    { targetId: "dl-delta-lake", kind: "requires", note: "Uses Delta Lake ACID logs and MERGE between Bronze, Silver, and Gold." },
    { targetId: "de-cdc", kind: "used in", note: "Silver deduplicates and applies CDC deletes from append-only Bronze." },
  ],
  "pbi-filter-context": [
    { targetId: "pbi-row-context", kind: "often confused with", note: "Row context iterates row-by-row; filter context restricts visible rows before aggregation." },
    { targetId: "pbi-calculate", kind: "used in", note: "CALCULATE triggers context transition from row context into filter context." },
  ],
  "py-concept-generators": [
    { targetId: "py-concept-polars-lazyframe", kind: "often confused with", note: "Python generators stream records in O(1) memory per row; Polars LazyFrame streams columnar batches in Rust." },
  ],
};

// ============================================================================
// 6. Concept Study Enrichments (Worked Examples, Mistakes, Exact Links, Aliases)
// ============================================================================

export const CONCEPT_STUDY_ENRICHMENTS: Record<string, ConceptStudyEnrichment> = {
  "spark-aqe": {
    plainMeaning:
      "AQE re-plans a Spark query between shuffle stages using real observed partition sizes instead of stale pre-execution table estimates.",
    workedExample:
      "An 80 MB compressed dimension expands to 620 MB in memory, or filters down to 6 MB after a predicate. After Stage 1 writes shuffle files, AQE checks actual map-output bytes and switches SortMergeJoin ↔ BroadcastHashJoin or splits a 2 GB skewed partition into sub-tasks.",
    commonMistake:
      "Assuming AQE automatically saves a query from broadcast OOM when an explicit broadcast() hint forces a 620 MB hash table onto executors with 4 concurrent queries.",
    prerequisiteId: "spark-catalyst",
    nextConceptId: "spark-broadcast-hash-join",
    problemLabel: "Attempt the broadcast decision",
    problemHref: "/architecture?card=arch-spec-0001",
    qaLabel: "AQE & Broadcast interview Q&A",
    qaHref: "/qa-prep?q=Adaptive+Query+Execution",
    diagramId: "spark-data-skew-aqe-optimization",
    diagramLabel: "Inspect AQE & skew plan diagram",
    aliases: ["AQE", "adaptive query execution", "dynamic join switch", "coalesce shuffle partitions", "skew join"],
    symptoms: ["changed join plan", "broadcast oom", "skewed task", "straggler task", "200 shuffle partitions"],
  },
  "spark-broadcast-hash-join": {
    plainMeaning:
      "Copies the small table to the driver and broadcasts a read-only hash map to every executor so the large table needs zero shuffle.",
    workedExample:
      "A 40 MB Parquet file can inflate to 320–620 MB as deserialised JVM objects in BroadcastExchange. With 4 concurrent queries on an executor, 4 × 620 MB = 2.48 GB of concurrent broadcast memory.",
    commonMistake:
      "Comparing compressed Parquet file size against autoBroadcastJoinThreshold or raising spark.sql.broadcastTimeout when the real failure is driver/executor OOM.",
    prerequisiteId: "spark-aqe",
    nextConceptId: "spark-data-skew",
    problemLabel: "Solve the 80 MB vs 620 MB broadcast decision",
    problemHref: "/architecture?card=arch-spec-0001",
    qaLabel: "Broadcast join sizing Q&A",
    qaHref: "/qa-prep?q=broadcast+join",
    diagramId: "spark-shuffle-memory-execution",
    diagramLabel: "Spark shuffle & broadcast execution board",
    aliases: ["BHJ", "broadcast join", "autoBroadcastJoinThreshold", "BroadcastExchange"],
    symptoms: ["broadcast timeout", "driver oom on broadcast", "620 mb broadcast exchange", "memory exhaustion"],
  },
  "sql-row-number-vs-rank-vs-dense-rank": {
    plainMeaning:
      "ROW_NUMBER assigns 1,2,3 (breaking ties arbitrarily unless you add a tie-breaker); RANK assigns 1,1,3 (skips 2); DENSE_RANK assigns 1,1,2 (no gaps).",
    workedExample:
      "Order A has two events at 10:03 UTC: seq=3 (PAID) and seq=2 (HELD). ORDER BY event_ts DESC alone can return HELD! Adding ORDER BY event_ts DESC, source_seq DESC makes ROW_NUMBER() = 1 deterministically pick PAID.",
    commonMistake:
      "Using ROW_NUMBER() for '2nd highest distinct salary' (fails on duplicate top salaries — use DENSE_RANK) or omitting a deterministic tie-breaker on equal timestamps.",
    prerequisiteId: "sql-window-functions",
    nextConceptId: "sql-iceberg-window-framing",
    problemLabel: "Solve the tied timestamp example",
    problemHref: "/code-practice?db=mssql&id=mssql-latest-order-ties&mode=practice",
    qaLabel: "Window ranking interview Q&A",
    qaHref: "/qa-prep?q=ROW_NUMBER",
    diagramId: "sql-server-query-engine-optimization",
    diagramLabel: "SQL query engine execution board",
    aliases: ["ROW_NUMBER", "RANK", "DENSE_RANK", "top N per group", "nth highest salary", "tied timestamp"],
    symptoms: ["latest row tied timestamp", "nondeterministic row_number", "unstable top 1", "duplicate cutoff"],
  },
  "sql-window-functions": {
    plainMeaning:
      "Computes aggregates, rankings, or row-relative offsets across a PARTITION BY group without collapsing rows like GROUP BY.",
    workedExample:
      "SUM(amount) OVER (PARTITION BY account_id ORDER BY tx_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) produces an exact row-by-row running balance even when two transactions share a date.",
    commonMistake:
      "Forgetting that default ORDER BY framing is RANGE (which merges tied dates together) or filtering window output in WHERE instead of a CTE / QUALIFY.",
    prerequisiteId: "sql-cte",
    nextConceptId: "sql-row-number-vs-rank-vs-dense-rank",
    problemLabel: "Solve latest order per customer",
    problemHref: "/code-practice?db=mssql&id=mssql-latest-order-ties&mode=practice",
    qaLabel: "Window functions Q&A",
    qaHref: "/qa-prep?q=window+function",
    aliases: ["OVER", "PARTITION BY", "LAG", "LEAD", "QUALIFY", "running total", "moving average"],
    symptoms: ["wrong running total on same date", "cannot use window in where", "rows vs range"],
  },
  "spark-join-fanout-grain-verification": {
    plainMeaning:
      "When both sides of a join have multiple rows per key, output cardinality multiplies (M × N), silently doubling revenue and metrics.",
    workedExample:
      "Order 101 has 2 order_lines ($60 + $40 = $100) and 2 payments ($70 + $30 = $100). A direct join on order_id produces 4 rows and sums line_amount to $200 instead of $100.",
    commonMistake:
      "Slapping SELECT DISTINCT onto a fanned-out join, which breaks legitimate duplicate line amounts and hides the grain bug instead of pre-aggregating each fact to order grain.",
    prerequisiteId: "de-fact-table",
    nextConceptId: "pbi-star-schema",
    problemLabel: "Fix the order lines × payments inflation bug",
    problemHref: "/code-practice?db=mssql&id=mssql-order-grain-fanout&mode=practice",
    qaLabel: "Join cardinality & grain Q&A",
    qaHref: "/qa-prep?q=fan-out",
    diagramId: "kimball-dimensional-star-schema",
    diagramLabel: "Dimensional grain & star schema board",
    aliases: ["fan-out", "join fanout", "many-to-many inflation", "chasm trap", "grain"],
    symptoms: ["join doubled revenue", "inflated sum after join", "duplicate rows after join"],
  },
  "de-cdc": {
    plainMeaning:
      "Streams row-level inserts, updates, and deletes from a source database so downstream tables stay current without full reloads.",
    workedExample:
      "Order B receives UPSERT NEW (10:01, seq 1), DELETE (10:04, seq 2), then late UPSERT HELD (10:02, seq 1). Filtering DELETE before ranking resurrects B; ranking all operations first keeps B suppressed.",
    commonMistake:
      "Discarding DELETE tombstones too early so a late-arriving older UPSERT in a later batch resurrects a deleted order.",
    prerequisiteId: "sql-row-number-vs-rank-vs-dense-rank",
    nextConceptId: "de-idempotency",
    problemLabel: "Solve the CDC latest live status sequence",
    problemHref: "/code-practice?db=pyspark&id=pyspark-recipe-dedup-timestamp&mode=practice",
    qaLabel: "CDC & tombstone ordering Q&A",
    qaHref: "/qa-prep?q=CDC",
    diagramId: "cdc-debezium-lakehouse-pipeline",
    diagramLabel: "CDC Debezium lakehouse pipeline board",
    aliases: ["CDC", "change data capture", "tombstone", "delete resurrection", "Debezium", "upsert"],
    symptoms: ["resurrected deleted row", "out of order cdc", "conflicting cdc payload"],
  },
  "de-idempotency": {
    plainMeaning:
      "Running the same pipeline or batch more than once produces the exact same target state — no duplicate rows and no lost updates.",
    workedExample:
      "A job writes 50k rows to Gold, crashes before updating its watermark cursor, and retries while a backfill overlaps. Using a deterministic natural key + MERGE or atomic partition overwrite makes the retry safe.",
    commonMistake:
      "Using blind APPEND mode with a separate non-transactional cursor table, causing double-counted metrics whenever a task retries after partial commit.",
    prerequisiteId: "de-cdc",
    nextConceptId: "spark-watermark",
    problemLabel: "Debug: job wrote data then crashed before cursor commit",
    problemHref: "/cheat-sheet?id=inc-cursor-crash-duplicate-write",
    qaLabel: "Pipeline idempotency Q&A",
    qaHref: "/qa-prep?q=idempotency",
    aliases: ["idempotent", "replay safety", "duplicate write", "cursor crash", "exactly-once"],
    symptoms: ["job succeeded twice", "duplicate rows after retry", "crash before updating cursor"],
  },
  "fabric-medallion": {
    plainMeaning:
      "Organises lakehouse tables into immutable raw Bronze, deduplicated/conformed Silver, and business-ready Gold layers.",
    workedExample:
      "Raw CDC JSON lands append-only in Bronze; Silver deduplicates on (order_id, event_ts, source_seq) and quarantines null keys; Gold serves order-grain metrics.",
    commonMistake:
      "Treating Bronze/Silver/Gold as mandatory extra hops that copy data blindly instead of clear ownership and replay boundaries.",
    prerequisiteId: "dl-delta-lake",
    nextConceptId: "de-idempotency",
    problemLabel: "Build Bronze → Silver CDC deduplication",
    problemHref: "/code-practice?db=pyspark&id=pyspark-recipe-dedup-timestamp&mode=practice",
    diagramId: "databricks-medallion-pipeline",
    diagramLabel: "Medallion pipeline whiteboard",
    aliases: ["medallion", "bronze silver gold", "multi-hop architecture"],
    showMedallionFlow: true,
  },
  "databricks-medallion-architecture-on-databricks": {
    plainMeaning:
      "Implements Bronze (raw immutable), Silver (cleansed, deduplicated, conformed), and Gold (serving aggregates) on Delta Lake.",
    workedExample:
      "Auto Loader streams raw files into Bronze Delta, Silver applies MERGE with sequence tie-breaking and expectations, and Gold exposes Liquid-Clustered star tables.",
    commonMistake:
      "Mutating or deleting Bronze history so a Silver logic bug cannot be replayed without re-extracting from source systems.",
    prerequisiteId: "dl-delta-lake",
    nextConceptId: "dbx-delta-ops",
    problemLabel: "Solve Silver CDC deduplication in PySpark",
    problemHref: "/code-practice?db=pyspark&id=pyspark-recipe-dedup-timestamp&mode=practice",
    diagramId: "databricks-medallion-pipeline",
    diagramLabel: "Medallion architecture whiteboard",
    aliases: ["medallion databricks", "bronze silver gold"],
    showMedallionFlow: true,
  },
  "py-concept-generators": {
    plainMeaning:
      "Yields one item at a time lazily so multi-GB logs or sorted streams process in O(K) memory instead of loading everything into RAM.",
    workedExample:
      "Merging K sorted log iterators with heapq uses O(K) memory for the heap frontier regardless of whether the files contain 10 million rows.",
    commonMistake:
      "Wrapping a generator in list(...) or sorted(...) before merging, silently blowing up RAM on large inputs.",
    nextConceptId: "py-concept-polars-lazyframe",
    problemLabel: "Solve: Merge K sorted log iterators under a memory cap",
    problemHref: "/code-practice?db=python&id=py-merge-k-sorted-logs&mode=practice",
    qaLabel: "Python memory & streaming Q&A",
    qaHref: "/qa-prep?q=generator",
    aliases: ["yield", "iterator", "streaming python", "heapq merge", "O(K) memory"],
    symptoms: ["python oom on large file", "limited ram merge"],
  },
  "pbi-filter-context": {
    plainMeaning:
      "The set of active filters from visuals, slicers, relationships, and CALCULATE that restricts which rows a DAX measure sees.",
    workedExample:
      "DISTINCTCOUNT(Sales[CustomerKey]) shows 40 in Online and 35 in Store, yet the Total row shows 60 — because 15 customers bought in both channels, so the total is evaluated over the unfiltered union, not 40 + 35.",
    commonMistake:
      "Assuming a Power BI Total row is always the arithmetic sum of visible rows rather than the measure re-evaluated in the total's filter context.",
    prerequisiteId: "pbi-star-schema",
    nextConceptId: "pbi-calculate",
    problemLabel: "Compare DAX non-additive distinct totals",
    problemHref: "/qa-prep?q=filter+context",
    qaLabel: "DAX filter context & totals Q&A",
    qaHref: "/qa-prep?q=DAX",
    diagramId: "powerbi-dax-engine-context",
    diagramLabel: "DAX evaluation context whiteboard",
    aliases: ["filter context", "unexpected total", "distinctcount total", "DAX total"],
    symptoms: ["unexpected total in power bi", "distinct customer total differs from sum"],
  },
};

// ============================================================================
// 7. Build Deduplicated Hierarchy (Single Source of Counts)
// ============================================================================

function normalizeDomainCategory(category: string): string {
  return String(category || "").trim().toUpperCase();
}

function scoreTopicMatch(text: string, tokens: string[]): number {
  let score = 0;
  for (const kw of tokens) {
    const k = kw.toLowerCase();
    if (text.includes(k)) {
      // Multi-word exact phrases score higher than short single substrings
      score += k.includes(" ") ? 4 : k.length >= 6 ? 2 : 1;
    }
  }
  return score;
}

export function buildConceptMapHierarchy(concepts: Concept[]): ConceptMapHierarchy {
  // Deduplicate by unique concept ID so every count across Area/Domain/Topic/Total agrees 100%
  const uniqueConcepts: Concept[] = [];
  const seenIds = new Set<string>();
  for (const c of concepts) {
    if (!c || !c.id || seenIds.has(c.id)) continue;
    seenIds.add(c.id);
    uniqueConcepts.push(c);
  }

  const domainById = new Map<string, ConceptTopicPillar>();
  const domainByCategory = new Map<string, ConceptTopicPillar>();

  const domains: ConceptTopicPillar[] = TOPIC_PILLARS_CONFIG.map((cfg) => {
    const subtopics: ConceptSubtopicPillar[] = cfg.subtopics.map((st) => ({
      ...st,
      concepts: [],
    }));
    const pillar: ConceptTopicPillar = {
      id: cfg.id,
      areaId: cfg.areaId,
      categoryKey: cfg.categoryKey,
      title: cfg.title,
      shortTitle: cfg.shortTitle,
      icon: cfg.icon,
      badgeColor: cfg.badgeColor,
      colorHex: cfg.colorHex,
      description: cfg.description,
      subtopics,
      totalCount: 0,
    };
    domainById.set(cfg.id, pillar);
    domainByCategory.set(normalizeDomainCategory(cfg.categoryKey), pillar);
    return pillar;
  });

  const otherBuckets = new Map<string, ConceptSubtopicPillar>();
  const byId = new Map<string, ConceptMapNodeIndex>();
  const areaTitleById = new Map<ConceptAreaId, string>(
    CONCEPT_MAP_AREAS.map((a) => [a.id, a.title])
  );

  for (const concept of uniqueConcepts) {
    const explicit = EXPLICIT_CONCEPT_TOPIC_MAP[concept.id];
    let targetDomain: ConceptTopicPillar | undefined;
    let targetTopic: ConceptSubtopicPillar | undefined;

    if (explicit) {
      targetDomain = domainById.get(explicit.domainId);
      targetTopic = targetDomain?.subtopics.find((st) => st.id === explicit.topicId);
    }

    if (!targetDomain) {
      targetDomain =
        domainByCategory.get(normalizeDomainCategory(concept.category)) ||
        domainById.get("general-de")!;
    }

    if (!targetTopic) {
      const searchText = `${concept.term} ${concept.definition} ${concept.id}`.toLowerCase();
      let bestScore = 0;
      let bestTopic: ConceptSubtopicPillar | undefined;
      for (const st of targetDomain.subtopics) {
        const s = scoreTopicMatch(searchText, st.match);
        if (s > bestScore) {
          bestScore = s;
          bestTopic = st;
        }
      }

      if (bestTopic && bestScore > 0) {
        targetTopic = bestTopic;
      } else {
        // Explicit "Other" topic inside the concept's real domain — never silently dumped into subtopic[0]
        let other = otherBuckets.get(targetDomain.id);
        if (!other) {
          other = {
            id: `${targetDomain.id}-other`,
            title: `More ${targetDomain.shortTitle} concepts`,
            description: `Additional ${targetDomain.title} concepts under this domain.`,
            match: [],
            concepts: [],
            isOther: true,
          };
          otherBuckets.set(targetDomain.id, other);
          targetDomain.subtopics.push(other);
        }
        targetTopic = other;
      }
    }

    targetTopic.concepts.push(concept);
    targetDomain.totalCount += 1;

    byId.set(concept.id, {
      concept,
      areaId: targetDomain.areaId,
      areaTitle: areaTitleById.get(targetDomain.areaId) || "",
      domainId: targetDomain.id,
      domainTitle: targetDomain.title,
      topicId: targetTopic.id,
      topicTitle: targetTopic.title,
    });
  }

  // Prune empty subtopics only when domain has populated ones (keep structure clean when filtered)
  for (const d of domains) {
    d.subtopics = d.subtopics.filter((st) => st.concepts.length > 0 || d.totalCount === 0);
  }

  const areas: ConceptMapArea[] = CONCEPT_MAP_AREAS.map((areaCfg) => {
    const areaDomains = areaCfg.domainIds
      .map((id) => domainById.get(id))
      .filter((d): d is ConceptTopicPillar => Boolean(d));
    const totalCount = areaDomains.reduce((acc, d) => acc + d.totalCount, 0);
    return {
      id: areaCfg.id,
      title: areaCfg.title,
      shortTitle: areaCfg.shortTitle,
      description: areaCfg.description,
      accentHex: areaCfg.accentHex,
      domains: areaDomains,
      totalCount,
    };
  });

  return {
    areas,
    domains,
    totalUniqueConcepts: uniqueConcepts.length,
    byId,
  };
}

/**
 * Backward-compatible helper returning the 14 domain pillars derived from the same unique hierarchy.
 */
export function buildConceptsMultiLevelTree(concepts: Concept[]): ConceptTopicPillar[] {
  return buildConceptMapHierarchy(concepts).domains;
}

// ============================================================================
// 8. Concept Map Search (Concepts, Aliases, Abbreviations & Symptoms)
// ============================================================================

export interface ConceptMapSearchResult {
  node: ConceptMapNodeIndex;
  score: number;
  matchedVia?: string;
}

export function searchConceptMap(
  hierarchy: ConceptMapHierarchy,
  rawQuery: string,
  limit = 16
): ConceptMapSearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter((t) => t.length > 1);
  const results: ConceptMapSearchResult[] = [];

  for (const node of hierarchy.byId.values()) {
    const { concept } = node;
    const enrich = CONCEPT_STUDY_ENRICHMENTS[concept.id];
    const termLower = concept.term.toLowerCase();
    const idLower = concept.id.toLowerCase();
    let score = 0;
    let matchedVia: string | undefined;

    if (termLower === q || idLower === q) {
      score += 120;
    } else if (termLower.startsWith(q)) {
      score += 80;
    } else if (termLower.includes(q)) {
      score += 55;
    }

    if (enrich?.aliases) {
      for (const alias of enrich.aliases) {
        const al = alias.toLowerCase();
        if (al === q) {
          score += 110;
          matchedVia = `Alias: ${alias}`;
        } else if (al.includes(q) || (tokens.length > 0 && tokens.every((t) => al.includes(t)))) {
          score += 65;
          matchedVia = matchedVia || `Alias: ${alias}`;
        }
      }
    }

    if (enrich?.symptoms) {
      for (const sym of enrich.symptoms) {
        const sl = sym.toLowerCase();
        if (sl.includes(q) || (tokens.length > 0 && tokens.every((t) => sl.includes(t)))) {
          score += 70;
          matchedVia = matchedVia || `Symptom: ${sym}`;
        }
      }
    }

    const bodyText = `${concept.definition} ${concept.explanation} ${node.domainTitle} ${node.topicTitle}`.toLowerCase();
    if (bodyText.includes(q)) {
      score += 20;
    } else if (tokens.length > 1 && tokens.every((t) => `${termLower} ${bodyText}`.includes(t))) {
      score += 18;
    }

    if (score > 0) {
      results.push({ node, score, matchedVia });
    }
  }

  results.sort((a, b) => b.score - a.score || a.node.concept.term.localeCompare(b.node.concept.term));
  return results.slice(0, limit);
}

/**
 * Builds derived study details for any concept (explicit enrichment + clean fallback).
 */
export function getConceptStudyDetails(
  concept: Concept,
  hierarchy: ConceptMapHierarchy
): Required<Pick<ConceptStudyEnrichment, "plainMeaning" | "workedExample" | "commonMistake">> &
  ConceptStudyEnrichment {
  const enrich = CONCEPT_STUDY_ENRICHMENTS[concept.id] || {};
  const node = hierarchy.byId.get(concept.id);

  // Clean fallback plain meaning, worked example, and mistake from existing fields
  const plainMeaning = enrich.plainMeaning || concept.definition;
  const workedExample =
    enrich.workedExample ||
    concept.keyPoints?.[0] ||
    concept.explanation.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");
  const commonMistake =
    enrich.commonMistake ||
    concept.keyPoints?.find((kp) =>
      /pitfall|avoid|mistake|fail|trap|never|not|oom|skew|duplicate|fallback/i.test(kp)
    ) ||
    `Applying ${concept.term} without checking grain, volume, or failure boundaries first.`;

  // Derive sibling next concept if not explicitly configured
  let nextConceptId = enrich.nextConceptId;
  let prerequisiteId = enrich.prerequisiteId;
  if (node && (!nextConceptId || !prerequisiteId)) {
    const domain = hierarchy.domains.find((d) => d.id === node.domainId);
    const topic = domain?.subtopics.find((st) => st.id === node.topicId);
    if (topic) {
      const idx = topic.concepts.findIndex((c) => c.id === concept.id);
      if (!prerequisiteId && idx > 0) prerequisiteId = topic.concepts[idx - 1].id;
      if (!nextConceptId && idx >= 0 && idx < topic.concepts.length - 1) {
        nextConceptId = topic.concepts[idx + 1].id;
      }
    }
  }

  return {
    ...enrich,
    plainMeaning,
    workedExample,
    commonMistake,
    prerequisiteId,
    nextConceptId,
  };
}
