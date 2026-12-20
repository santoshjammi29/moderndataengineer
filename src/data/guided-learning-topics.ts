import type { EvidenceSource } from '@/types/data';

export interface GuidedTopic {
  key: string;
  label: string;
  icon: string;          // emoji
  domain: string;        // high-level category domain
  tier: string;          // progressive 4-tier learning hierarchy
  tierNum: number;       // 1, 2, 3, or 4
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Architect";
  gradient: string;      // tailwind gradient classes for the chip
  description: string;
  executiveSummary: string;
  sources?: EvidenceSource[];
  diagramId?: string;    // matching architecture diagram ID in diagrams.ts
  relatedDiagramIds?: string[]; // additional related architecture diagram IDs
  conceptCategories: string[];    // exact match against data_concepts.json `category`
  questionCategories: string[];   // exact/partial match against questions.json `category` (uppercase)
  archKeywords: string[];         // partial match against data_architecture.json `category` (uppercase)
  deKeywords: string[];           // partial match against data_de.json `category` (uppercase)
  stages: {
    foundations: string;
    core: string;
    advanced: string;
    architect: string;
  };
}

export const GUIDED_TIERS = [
  "All Tiers",
  "Tier 1: Foundations & Modeling",
  "Tier 2: Ingestion & Orchestration",
  "Tier 3: Distributed Engines & Storage",
  "Tier 4: Enterprise Scale & Systems Design",
] as const;

export const GUIDED_DOMAINS = [
  "All Tracks",
  "Distributed Compute",
  "Lakehouse & Storage",
  "Pipelines & Orchestration",
  "Data Modeling & SQL",
  "Governance & Streaming",
  "Platform Engineering & AI",
] as const;

export const GUIDED_TOPICS: GuidedTopic[] = [
  {
    key: 'sql',
    label: 'SQL Server & Distributed SQL',
    icon: '🗄️',
    domain: 'Data Modeling & SQL',
    tier: 'Tier 1: Foundations & Modeling',
    tierNum: 1,
    difficulty: 'Beginner',
    gradient: 'from-emerald-500 to-teal-600',
    description: 'T-SQL internals, window tie-breaking, grain safety, query execution plans & MVCC',
    executiveSummary: 'Start with SQL execution order, window functions (ROW_NUMBER vs RANK vs DENSE_RANK, ROWS vs RANGE), NULL-safe anti-joins, grain reconciliation, SARGable seeks, parameter sniffing, and isolation levels.',
    diagramId: 'sql-server-query-engine-optimization',
    relatedDiagramIds: [
      'azure-sql-service-tiers-architecture',
      'azure-sql-hadr-geo-replication-cap',
      'azure-sql-security-zero-trust-governance',
      'tsql-indexing-internals-sargability',
      'tsql-parameter-sniffing-plan-cache-iqp',
      'tsql-query-tuning-joins-tempdb-spills',
      'tsql-isolation-levels-mvcc-locking',
      'tsql-deadlocks-blocking-triage-map',
      'tsql-architect-interview-patterns-cheatsheet',
      'cap-pacelc-sql-distributed-tradeoffs',
      'kimball-dimensional-star-schema',
    ],
    conceptCategories: ['SQL SERVER', 'DATABASE ARCHITECTURE'],
    questionCategories: ['SQL SERVER', 'MODERN DATABASE ARCHITECTURE', 'DATABASE ARCHITECTURE'],
    archKeywords: ['SQL', 'MPP', 'MASSIVE PARALLEL PROCESSING', 'DATABASE ARCHITECTURE', 'MODERN DATABASE ARCHITECTURE'],
    deKeywords: ['DATABASES & SQL'],
    stages: {
      foundations: 'Relational algebra, SELECT processing phases, 3VL NULL truth tables, JOIN varieties, and deterministic window tie-breaking.',
      core: 'Execution plan analysis, SARGable index seeks vs scans, parameter sniffing, ROWS vs RANGE framing, and grain-safe multi-fact joins.',
      advanced: 'MVCC garbage collection, RCSI locking/deadlock ordering, columnstore compression, and TempDB spill mitigation.',
      architect: 'Volcano vs Vectorized SIMD, 100TB staged ingestion with atomic partition switching, Direct Lake zero-ETL memory paging, and storage IOPS governors.'
    }
  },
  {
    key: 'python',
    label: 'Python for Data Engineering',
    icon: '🐍',
    domain: 'Distributed Compute',
    tier: 'Tier 1: Foundations & Modeling',
    tierNum: 1,
    difficulty: 'Beginner',
    gradient: 'from-emerald-500 to-teal-600',
    description: 'Stdlib streaming iterators, Decimal precision, heapq merges, Polars, Arrow & Pydantic',
    executiveSummary: 'Master bounded-memory Python standard library pipelines (generators, heapq K-way merges, Decimal ROUND_HALF_EVEN, RFC-4180 CSV, DAG topological sorting), then graduate to Polars LazyFrame, Apache Arrow IPC, and Pydantic contracts.',
    diagramId: 'python-arrow-polars-architecture',
    relatedDiagramIds: ['spark-catalyst-photon-engine', 'rag-vector-search-data-pipeline', 'spark-shuffle-memory-execution'],
    conceptCategories: ['PYTHON'],
    questionCategories: ['PYTHON', 'PYTHON DATA ENGINEERING'],
    archKeywords: ['PYTHON', 'POLARS', 'PYSPARK'],
    deKeywords: ['PYTHON', 'BIG DATA'],
    stages: {
      foundations: 'Generators, streaming file/CSV/JSON parsing, Decimal banking precision, and O(K) heapq K-way merges.',
      core: 'Paginated extractors with throttling/cursor-loop guards, atomic staging writes, Pydantic contracts, and Polars LazyFrame.',
      advanced: 'CPython GIL, multiprocessing vs threading vs asyncio, tracemalloc memory profiling, and PyArrow zero-copy interchange.',
      architect: 'Distributed Python runtime topologies, high-throughput streaming consumers, polyglot Arrow IPC pipelines, and bounded-state event deduplicators.'
    }
  },
  {
    key: 'modeling',
    label: 'Enterprise Data Modeling',
    icon: '📐',
    domain: 'Data Modeling & SQL',
    tier: 'Tier 1: Foundations & Modeling',
    tierNum: 1,
    difficulty: 'Intermediate',
    gradient: 'from-teal-500 to-emerald-600',
    description: 'Kimball dimensional modeling, Data Vault 2.0, SCD patterns & Star schemas',
    executiveSummary: 'Master dimensional modeling for modern data warehouses and lakehouses: grain declaration, conformed dimensions, Slowly Changing Dimensions (Types 1-6), and Data Vault 2.0 (Hubs, Links, Satellites).',
    diagramId: 'kimball-dimensional-star-schema',
    relatedDiagramIds: ['data-vault-enterprise-architecture', 'data-mesh-enterprise-architecture', 'dbt-analytics-engineering-dag'],
    conceptCategories: ['DATALAKE ARCHITECTURE', 'GENERAL DE', 'DATABASE ARCHITECTURE'],
    questionCategories: ['DATALAKE ARCHITECTURE', 'MODERN DATABASE ARCHITECTURE'],
    archKeywords: ['ADVANCED DATA MODELING', 'MODELING', 'DATA VAULT', 'KIMBALL'],
    deKeywords: ['DATABASES & SQL'],
    stages: {
      foundations: 'Fact tables vs Dimension tables, declaring atomic grain, surrogate keys vs natural keys.',
      core: 'Slowly Changing Dimensions (SCD Type 1 overwrite vs Type 2 history tracking), role-playing dimensions, and junk dimensions.',
      advanced: 'Factless fact tables, accumulating snapshot fact tables, bridge tables for many-to-many relationships, and conformed bus architecture.',
      architect: 'Data Vault 2.0 methodology (Hubs, Links, Satellites with hash keys), hybrid Lakehouse-Kimball schemas, and semantic layer governance.'
    }
  },
  {
    key: 'powerbi',
    label: 'Power BI & Semantic Layer',
    icon: '📊',
    domain: 'Data Modeling & SQL',
    tier: 'Tier 1: Foundations & Modeling',
    tierNum: 1,
    difficulty: 'Intermediate',
    gradient: 'from-yellow-400 to-amber-500',
    description: 'Enterprise DAX, VertiPaq in-memory compression & Direct Lake modeling',
    executiveSummary: 'Engineer high-performance enterprise BI models: VertiPaq dictionary/run-length encoding, Direct Lake memory mapping over Delta Parquet, Star Schema relationship optimization, and advanced DAX.',
    diagramId: 'powerbi-direct-lake-vertipaq',
    relatedDiagramIds: ['powerbi-dax-engine-context'],
    conceptCategories: ['POWER BI'],
    questionCategories: ['POWER BI'],
    archKeywords: ['POWER BI', 'POWER PLATFORM'],
    deKeywords: ['DATA VISUALIZATION'],
    stages: {
      foundations: 'Power BI service workspace tenant architecture, semantic model vs report concepts, and basic DAX calculated columns vs measures.',
      core: 'Star Schema relationship design (1-to-many, single direction), Context Transition, CALCULATE(), and VertiPaq storage modes.',
      advanced: 'VertiPaq compression mechanics (dictionary, bit-packing, RLE), query plan server timings, and memory footprint reduction.',
      architect: 'Direct Lake mode deployment over OneLake, ALM Toolkit CI/CD deployment pipelines, Incremental Refresh, and multi-tenant row security.'
    }
  },
  {
    key: 'adf',
    label: 'Azure Data Factory',
    icon: '🏭',
    domain: 'Pipelines & Orchestration',
    tier: 'Tier 2: Ingestion & Orchestration',
    tierNum: 2,
    difficulty: 'Intermediate',
    gradient: 'from-blue-500 to-indigo-600',
    description: 'Enterprise ELT pipelines, Self-Hosted IRs, tumbling windows & CDC',
    executiveSummary: 'Construct resilient cloud ingestion pipelines using Azure Data Factory: hybrid data movement with Self-Hosted Integration Runtimes (SHIR), tumbling window triggers for backfills, and delta CDC pipelines.',
    diagramId: 'adf-hybrid-integration-runtime',
    relatedDiagramIds: ['cdc-debezium-lakehouse-pipeline'],
    conceptCategories: ['ADF'],
    questionCategories: ['ADF'],
    archKeywords: ['ADF', 'DATA FACTORY'],
    deKeywords: ['ETL'],
    stages: {
      foundations: 'Pipelines, activities, datasets, linked services, and schedule triggers.',
      core: 'Parameterization, global parameters, lookup/foreach activity control flow, and managed identity authentication.',
      advanced: 'Self-Hosted IR clustering, high-availability data gateway topologies, REST API pagination, and delta CDC.',
      architect: 'Enterprise CI/CD with ARM/Bicep template overrides, cost optimization (Data Flows vs Spark compute), and zero-trust private endpoints.'
    }
  },
  {
    key: 'dbt',
    label: 'dbt (Data Build Tool)',
    icon: '🔧',
    domain: 'Pipelines & Orchestration',
    tier: 'Tier 2: Ingestion & Orchestration',
    tierNum: 2,
    difficulty: 'Advanced',
    gradient: 'from-orange-400 to-amber-500',
    description: 'Modular SQL modeling, incremental processing, snapshots & Semantic Layer',
    executiveSummary: 'Build enterprise analytics engineering DAGs with dbt: incremental models (merge/append strategies), SCD Type 2 snapshots, custom Jinja macros, automated data testing, and dbt Mesh governance.',
    diagramId: 'dbt-analytics-engineering-dag',
    relatedDiagramIds: ['kimball-dimensional-star-schema'],
    conceptCategories: ['DBT'],
    questionCategories: ['DBT'],
    archKeywords: ['DBT'],
    deKeywords: [],
    stages: {
      foundations: 'dbt project structure, source freshness declarations, ref() dependency DAG, and basic model materializations.',
      core: 'Incremental models (merge vs append), unique_key handling, generic tests, and custom Jinja macros.',
      advanced: 'SCD Type 2 snapshots (timestamp vs check strategy), exposures, semantic metrics, and slim CI state-based running.',
      architect: 'dbt Mesh cross-project dependencies, contract enforcement (model contracts), semantic layer integrations, and enterprise deployment.'
    }
  },
  {
    key: 'airflow',
    label: 'Apache Airflow',
    icon: '🌊',
    domain: 'Pipelines & Orchestration',
    tier: 'Tier 2: Ingestion & Orchestration',
    tierNum: 2,
    difficulty: 'Advanced',
    gradient: 'from-sky-500 to-cyan-500',
    description: 'Production DAG design, TaskFlow API, Celery/K8s executors & triggerers',
    executiveSummary: 'Engineer fault-tolerant orchestration DAGs using dynamic task mapping, deferrable operators with Triggerers, custom XCom object storage backends, and data-aware scheduling.',
    diagramId: 'apache-airflow-distributed-architecture',
    relatedDiagramIds: ['dbt-analytics-engineering-dag'],
    conceptCategories: ['APACHE AIRFLOW'],
    questionCategories: ['AIRFLOW', 'DAG'],
    archKeywords: ['AIRFLOW'],
    deKeywords: ['ETL', 'PIPELINE'],
    stages: {
      foundations: 'DAG parsing loop, operator vs sensor concepts, cron/dataset scheduling, and basic Airflow CLI/UI debugging.',
      core: 'TaskFlow API (@task, @dag), XCom serialization, Celery vs KubernetesExecutor worker architecture, and connection secrets.',
      advanced: 'Deferrable operators (asyncio Triggerer), dynamic task mapping (.expand()), SLA alerting, and custom failure callbacks.',
      architect: 'Astronomer/MWAA multi-team deployment topology, metadata DB connection pooling with PgBouncer, and Airflow 3 / DAG versioning.'
    }
  },
  {
    key: 'spark',
    label: 'Apache Spark',
    icon: '✨',
    domain: 'Distributed Compute',
    tier: 'Tier 3: Distributed Engines & Storage',
    tierNum: 3,
    difficulty: 'Advanced',
    gradient: 'from-yellow-500 to-orange-500',
    description: 'Distributed memory topologies, Catalyst optimizer, AQE & execution runtimes',
    executiveSummary: 'Master Spark engine mechanics, Tungsten memory management, shuffle partitioning, Adaptive Query Execution (AQE), and vectorized C++ Photon execution for high-throughput batch and streaming workloads.',
    diagramId: 'spark-catalyst-photon-engine',
    relatedDiagramIds: ['spark-shuffle-memory-execution', 'spark-data-skew-aqe-optimization'],
    conceptCategories: ['SPARK & DATABRICKS'],
    questionCategories: ['SPARK & DATABRICKS', 'SPARK_PYSPARK'],
    archKeywords: ['PYSPARK', 'SPARK'],
    deKeywords: ['BIG DATA', 'SPARK'],
    stages: {
      foundations: 'RDD vs DataFrame APIs, lazy evaluation, transformations vs actions, and basic cluster topology.',
      core: 'Catalyst logical/physical optimization plans, broadcast joins, partition sizing, and PySpark UDF pitfalls.',
      advanced: 'Adaptive Query Execution (AQE), dynamic shuffle partition coalescing, skew join remediation, and off-heap memory tuning.',
      architect: 'Tungsten cache-aware computation, Photon vectorization engine, multi-tenant cluster arbitration, and Petabyte-scale tuning.'
    }
  },
  {
    key: 'databricks',
    label: 'Databricks Lakehouse',
    icon: '⚡',
    domain: 'Lakehouse & Storage',
    tier: 'Tier 3: Distributed Engines & Storage',
    tierNum: 3,
    difficulty: 'Advanced',
    gradient: 'from-orange-500 to-red-500',
    description: 'Unified Lakehouse, Delta Lake ACID, Unity Catalog & Delta Live Tables',
    executiveSummary: 'End-to-end Databricks platform architecture covering the 3-level namespace in Unity Catalog, declarative multi-hop DLT pipelines, Auto Loader cloud file notification, and Liquid Clustering performance.',
    diagramId: 'databricks-platform-master',
    relatedDiagramIds: ['databricks-medallion-pipeline', 'delta-live-tables-pipeline', 'databricks-dabs-devops-pipeline', 'lakehouse-finops-cost-optimization'],
    conceptCategories: ['DATABRICKS', 'SPARK & DATABRICKS'],
    questionCategories: ['DATABRICKS', 'SPARK & DATABRICKS', 'SPARK_PYSPARK'],
    archKeywords: ['DATABRICKS', 'DELTA', 'PYSPARK', 'SPARK'],
    deKeywords: ['BIG DATA', 'DATABRICKS', 'SPARK'],
    stages: {
      foundations: 'Workspace architecture, cluster runtimes, notebook workflows, and DBFS storage primitives.',
      core: 'Delta Lake ACID transaction log (_delta_log), Auto Loader directory listing vs file notification, and DLT expectations.',
      advanced: 'Liquid Clustering vs Z-Order, OPTIMIZE compaction strategies, Change Data Feed (CDF), and Photon performance acceleration.',
      architect: 'Centralized Unity Catalog governance, multi-workspace Delta Sharing, Databricks Asset Bundles (DABs), and FinOps cost governance.'
    }
  },
  {
    key: 'fabric',
    label: 'Microsoft Fabric',
    icon: '🧵',
    domain: 'Lakehouse & Storage',
    tier: 'Tier 3: Distributed Engines & Storage',
    tierNum: 3,
    difficulty: 'Advanced',
    gradient: 'from-violet-500 to-purple-600',
    description: 'SaaS Lakehouse, OneLake universal storage, Direct Lake mode & multi-engine compute',
    executiveSummary: 'Design next-generation lakehouses on Microsoft Fabric: OneLake zero-copy shortcuts, universal Delta Parquet with V-Order, Synapse DW vs Lakehouse trade-offs, and Direct Lake memory mapping.',
    diagramId: 'fabric-onelake-architecture',
    relatedDiagramIds: ['powerbi-direct-lake-vertipaq'],
    conceptCategories: ['FABRIC'],
    questionCategories: ['FABRIC'],
    archKeywords: ['FABRIC'],
    deKeywords: [],
    stages: {
      foundations: 'Fabric SaaS tenant architecture, capacity units (SKUs), workspace domains, and OneLake fundamentals.',
      core: 'OneLake cross-cloud Shortcuts (S3/ADLS), Lakehouse Delta tables vs Warehouse T-SQL tables, and Data Factory pipelines.',
      advanced: 'Direct Lake VertiPaq memory mapping, V-Order sorting optimization, and fallback to DirectQuery troubleshooting.',
      architect: 'Enterprise multi-engine capacity budgeting, Purview sensitivity labeling, cross-tenant governance, and disaster recovery.'
    }
  },
  {
    key: 'datalake',
    label: 'Data Lake & Medallion',
    icon: '🏗️',
    domain: 'Lakehouse & Storage',
    tier: 'Tier 3: Distributed Engines & Storage',
    tierNum: 3,
    difficulty: 'Architect',
    gradient: 'from-slate-500 to-zinc-600',
    description: 'Medallion architecture, open table formats (Delta, Iceberg), and data mesh',
    executiveSummary: 'Design resilient multi-hop lakehouses across Bronze (raw immutable append), Silver (cleansed, conformed CDC), and Gold (Kimball dimensional marts), comparing Delta Lake, Apache Iceberg, and Hudi.',
    diagramId: 'databricks-medallion-pipeline',
    relatedDiagramIds: ['open-table-formats-lakehouse', 'open-file-formats-storage', 'apache-iceberg-open-table-format', 'delta-lake-under-the-hood', 'data-mesh-enterprise-architecture'],
    conceptCategories: ['DATALAKE ARCHITECTURE', 'GENERAL DE'],
    questionCategories: ['DATALAKE ARCHITECTURE', 'LAKEHOUSE', 'CDC', 'INGESTION'],
    archKeywords: ['LAKEHOUSE', 'DATA MESH', 'MODELING', 'ARCHITECTURE', 'DATA VAULT'],
    deKeywords: ['DATA ENGINEERING', 'GOVERNANCE'],
    stages: {
      foundations: 'Object storage fundamentals (ADLS/S3), Parquet & ORC columnar anatomy, Avro binary serialization, and raw landing patterns.',
      core: 'Medallion progression, schema evolution, small-file compaction, Delta transaction logs, and Iceberg metadata trees.',
      advanced: 'Open table format comparison (Delta Lake vs Apache Iceberg vs Apache Hudi), Deletion Vectors (Roaring Bitmaps), ACID isolation, and Z-Order.',
      architect: 'Decentralized Data Mesh, cross-cloud lakehouse federation (Iceberg REST catalog), petabyte bin-packing, and Disaster Recovery.'
    }
  },
  {
    key: 'streaming',
    label: 'Real-Time Streaming & Kafka',
    icon: '⚡',
    domain: 'Governance & Streaming',
    tier: 'Tier 4: Enterprise Scale & Systems Design',
    tierNum: 4,
    difficulty: 'Architect',
    gradient: 'from-amber-500 to-orange-600',
    description: 'Event-driven architectures, Kafka, Structured Streaming & low-latency CDC',
    executiveSummary: 'Design low-latency event processing architectures: Apache Kafka partition topologies, Spark Structured Streaming stateful watermarking, exactly-once processing guarantees, and Debezium CDC.',
    diagramId: 'kafka-event-streaming-pipeline',
    relatedDiagramIds: ['cdc-debezium-lakehouse-pipeline', 'delta-live-tables-pipeline'],
    conceptCategories: ['GENERAL DE'],
    questionCategories: ['KAFKA', 'FLINK', 'CDC'],
    archKeywords: ['REAL-TIME DATA STREAMING', 'STREAMING', 'KAFKA'],
    deKeywords: ['ETL & PIPELINES'],
    stages: {
      foundations: 'Event streaming primitives: topics, partitions, consumer groups, offset commits, and broker clusters.',
      core: 'Spark Structured Streaming micro-batching, checkpoint directory semantics, and streaming source/sink bindings.',
      advanced: 'Stateful stream-to-stream joins, event-time watermarking for late-arriving records, and consumer lag mitigation.',
      architect: 'Exactly-once delivery semantics (Idempotent producers + transactional outbox), Schema Registry governance, and multi-region replication.'
    }
  },
  {
    key: 'governance',
    label: 'Governance, Security & Quality',
    icon: '🛡️',
    domain: 'Governance & Streaming',
    tier: 'Tier 4: Enterprise Scale & Systems Design',
    tierNum: 4,
    difficulty: 'Architect',
    gradient: 'from-indigo-500 to-purple-600',
    description: 'Unity Catalog, Purview, automated data lineage, data contracts & security',
    executiveSummary: 'Architect enterprise data trust and compliance: unified cataloging across Microsoft Purview and Databricks Unity Catalog, row/column-level security, Great Expectations quality gates, and data contracts.',
    diagramId: 'purview-governance-catalog',
    relatedDiagramIds: ['unity-catalog-governance', 'data-mesh-enterprise-architecture'],
    conceptCategories: ['GENERAL DE', 'DATALAKE ARCHITECTURE'],
    questionCategories: ['GENERAL DE'],
    archKeywords: ['ENTERPRISE DATA GOVERNANCE', 'GOVERNANCE', 'SECURITY', 'PURVIEW'],
    deKeywords: ['GOVERNANCE & QUALITY'],
    stages: {
      foundations: 'Data cataloging principles, metadata tagging, business glossaries, and identity/access management (IAM/RBAC).',
      core: 'Automated data lineage capture, data profiling, Great Expectations test suites, and schema drift alerting.',
      advanced: 'Row-level filtering (RLS), column-level masking (CLS), dynamic data masking, and audit logging compliance.',
      architect: 'Producer-consumer data contracts (YAML/JSON Schema), zero-trust cross-cloud access delegation, and automated FinOps observability.'
    }
  },
  {
    key: 'system-design',
    label: 'System Design & Distributed Systems',
    icon: '🏛️',
    domain: 'Distributed Compute',
    tier: 'Tier 4: Enterprise Scale & Systems Design',
    tierNum: 4,
    difficulty: 'Architect',
    gradient: 'from-blue-600 to-indigo-700',
    description: 'CAP theorem, distributed caching, SAGA transactions, sharding & high-scale HLD',
    executiveSummary: 'Master end-to-end distributed system design and data architecture: CAP/PACELC trade-offs, SAGA orchestration vs choreography, consistent hashing rings, Redis caching resilience (stampede/avalanche/penetration), database sharding, and zero-downtime migrations.',
    diagramId: 'distributed-systems-resilience-architecture',
    relatedDiagramIds: ['enterprise-edge-client-architecture', 'kafka-event-streaming-pipeline', 'sql-server-query-engine-optimization'],
    conceptCategories: ['SYSTEM DESIGN', 'DATABASE ARCHITECTURE'],
    questionCategories: ['SYSTEM DESIGN', 'MODERN DATABASE ARCHITECTURE', 'KAFKA'],
    archKeywords: ['MODERN DATABASE ARCHITECTURE', 'MODERN ARCHITECTURE PARADIGMS', 'APACHE KAFKA & REAL-TIME CDC ARCHITECTURE', 'LLM & RAG INFRASTRUCTURE PIPELINES'],
    deKeywords: ['DATA ENGINEERING', 'BIG DATA'],
    stages: {
      foundations: 'Horizontal vs vertical scaling, basic load balancing (L4 vs L7), Cache-Aside pattern, connection pooling, and ACID vs BASE.',
      core: 'CAP Theorem trade-offs, Redis data structures (Sorted Sets, Hashes), Rate limiting (Token Bucket/Sliding Window), and Read Replicas.',
      advanced: 'Consistent hashing rings with virtual nodes, SAGA pattern with compensating transactions, Outbox pattern with CDC, and Circuit Breakers.',
      architect: 'Multi-region active-active distributed databases, Raft consensus split-brain mitigation, 10M DAU scaling blueprints, and zero-downtime expand-contract migrations.'
    }
  },
  {
    key: 'agentic-data-platform',
    label: 'Governed Agentic Data Platforms',
    icon: '🧭',
    domain: 'Platform Engineering & AI',
    tier: 'Tier 4: Enterprise Scale & Systems Design',
    tierNum: 4,
    difficulty: 'Architect',
    gradient: 'from-fuchsia-500 to-indigo-600',
    description: 'Agent guardrails, trusted data products, real-time context, cloud-native operations, and FinOps',
    executiveSummary: 'Design data platforms where agents can discover governed context and propose work safely: scope identity and permissions, require approval for high-impact actions, measure data-product trust and freshness, and compare managed versus self-operated runtimes using reliability and unit economics.',
    diagramId: 'rag-vector-search-data-pipeline',
    relatedDiagramIds: ['data-mesh-enterprise-architecture', 'kafka-event-streaming-pipeline', 'databricks-medallion-pipeline'],
    conceptCategories: ['SYSTEM DESIGN', 'GENERAL DE', 'DBT', 'DATALAKE ARCHITECTURE', 'DATABRICKS', 'MODERN LAKEHOUSE'],
    questionCategories: ['DATAOPS & SDLC', 'DBT', 'SYSTEM DESIGN', 'KAFKA', 'DATALAKE ARCHITECTURE', 'MODERN LAKEHOUSE', 'FABRIC', 'DATABRICKS'],
    archKeywords: ['REAL-TIME DATA STREAMING', 'KAFKA', 'LLM & RAG', 'MODERN STORAGE', 'DATAOPS & SDLC', 'ENTERPRISE DATA GOVERNANCE', 'CLOUD-NATIVE', 'FINOPS', 'MICROSOFT FABRIC'],
    deKeywords: ['DATA ENGINEERING', 'GOVERNANCE', 'ETL & PIPELINES', 'BIG DATA'],
    sources: [
      { title: 'Thoughtworks Technology Radar Vol. 35: stronger controls for agentic AI', url: 'https://www.thoughtworks.com/en-gb/about-us/news/2026/thoughtworks-technology-radar-highlights-stronger-controls' },
      { title: 'DORA 2025 State of AI-assisted Software Development', url: 'https://dora.dev/research/2025/dora-report/' },
      { title: 'Martin Fowler: Data Product Platform Navigator', url: 'https://martinfowler.com/articles/data-product-platform-nav.html' },
      { title: 'AWS Big Data Blog: Powering agentic AI with real-time streaming data', url: 'https://aws.amazon.com/blogs/big-data/powering-agentic-ai-with-real-time-streaming-data-on-aws/' },
      { title: 'Uber Engineering: From batch to streaming in Uber’s data lake', url: 'https://www.uber.com/us/en/blog/from-batch-to-streaming-accelerating-data-freshness-in-ubers-data-lake/' },
    ],
    stages: {
      foundations: 'Map producer, platform, consumer, agent, and operator identities. Define data-product ownership, contract boundaries, lineage, freshness objectives, and the difference between read-only access and production changes.',
      core: 'Build a searchable semantic context layer with access-aware retrieval. Connect CDC and event streams to governed tables, use replayable ingestion, and record source, event time, and freshness evidence.',
      advanced: 'Add isolated tool execution, least-privilege delegation, policy checks, human approval for high-impact actions, audit trails, quality evidence, and recovery paths for checkpoint or commit failures.',
      architect: 'Set SLOs for delivery, trust, freshness, and recovery; compare managed services with Kubernetes or self-operated components; measure total workload cost and egress; expand agent autonomy only when reliability and review evidence support it.'
    }
  },
  {
    key: 'dataops-devsecops',
    label: 'Beginner-to-Prod DataOps & DevSecOps',
    icon: '🛡️',
    domain: 'Platform Engineering & AI',
    tier: 'Tier 3: Distributed Engines & Storage',
    tierNum: 3,
    difficulty: 'Advanced',
    gradient: 'from-sky-500 to-indigo-600',
    description: '5-step lakehouse delivery: Docker, Terraform OIDC, GitHub Actions, DABs, dbt Slim CI, WAP & SEV-1 triage',
    executiveSummary: 'Progress from Day-1 local Git and hardened multi-stage Docker to remote Terraform state with Blob lease locking, keyless OIDC CI/CD, Databricks Asset Bundles (DABs), dbt Slim CI, Write-Audit-Publish (WAP) release gates, 12-step SEV-1 incident triage, and 4-layer DevSecOps.',
    diagramId: 'lakehouse-cicd-promotion-lifecycle',
    relatedDiagramIds: ['enterprise-devsecops-scanner-pipeline', 'secret-scanning-defense-in-depth', 'databricks-medallion-pipeline'],
    conceptCategories: ['SYSTEM DESIGN', 'MODERN LAKEHOUSE', 'DBT', 'DATABRICKS'],
    questionCategories: ['DATAOPS & SDLC', 'DBT', 'DATABRICKS', 'SYSTEM DESIGN'],
    archKeywords: ['DATAOPS', 'CI/CD', 'SECURITY', 'GOVERNANCE', 'DEVSECOPS'],
    deKeywords: ['DATAOPS', 'SECURITY', 'GOVERNANCE', 'DATABRICKS'],
    stages: {
      foundations: 'Trunk-based Git, squash merges, .pre-commit-config.yaml with Gitleaks, multi-stage non-root distroless Docker, and local pytest/Trivy checks.',
      core: 'Terraform remote state with Azure Blob lease locking, keyless Entra WIF (use_oidc = true), saved tfplan artifacts, Checkov policy scans, and Private Endpoints.',
      advanced: 'Build-once immutable CI/CD artifacts, Databricks Asset Bundles (databricks.yml with run_as Service Principals), and dbt Slim CI (state:modified+ --defer).',
      architect: '5-environment promotion (DEV→TEST→SIT→UAT→PROD), Write-Audit-Publish (WAP), [READ-ONLY] vs [MUTATING] 12-step SEV-1 triage, Cosign/SBOM signing, and 15-minute leak revocation.'
    }
  },
];

