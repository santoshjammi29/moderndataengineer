const WB = (name) => `assets/whiteboards/${name}.webp`;

export const SPECS = [
  // 7. enterprise_edge_architecture.webp (CRITICAL)
  {
    file: "enterprise_edge_architecture",
    outPath: WB("enterprise_edge_architecture"),
    title: "Enterprise Edge-to-Lakehouse & Bidirectional Client Architecture",
    subtitle: "IoT Edge Gateways, Store-and-Forward Buffer, Cloud Ingestion, Delta Lakehouse & WebSocket / PWA Sync",
    legend: {
      solid: "Telemetry, Store-and-Forward & Analytics Data Flow",
      dashed: "Cloud-to-Device (C2D) Commands, Config & Auth",
    },
    boxes: [
      {
        x: 34, y: 110, w: 325, h: 595, color: "yellow",
        title: "1. Edge Field & Gateways",
        subtitle: "Azure IoT Edge / AWS Greengrass",
        bullets: [
          "Industrial protocols: MQTT, OPC-UA, Modbus",
          "Local Store-and-Forward buffer (SQLite / RocksDB) survives WAN outages",
          "Edge ML inference & pre-aggregation filters noise before uplink",
          "X.509 mTLS device identity & certificate rotation",
        ],
        badges: [{ text: "Offline-First", color: "yellow" }, { text: "mTLS Auth", color: "orange" }],
      },
      {
        x: 424, y: 110, w: 335, h: 280, color: "blue",
        title: "2. Cloud Ingestion Gateway",
        subtitle: "Azure IoT Hub / Event Hubs / Kafka",
        bullets: [
          "Bidirectional D2C telemetry & C2D command routing",
          "Partitioned ingestion handles millions of concurrent sockets",
          "Dead-letter routing for malformed device payloads",
        ],
      },
      {
        x: 424, y: 425, w: 335, h: 280, color: "purple",
        title: "Device Twin & C2D Control",
        subtitle: "Fleet State & OTA Updates",
        bullets: [
          "Desired vs Reported state synchronization",
          "Signed container & ML model OTA rollouts",
          "Remote kill-switch & threshold tuning",
        ],
      },
      {
        x: 824, y: 110, w: 350, h: 595, color: "red",
        title: "3. Streaming & Lakehouse",
        subtitle: "Spark / Flink + Medallion Delta Lake",
        bullets: [
          "Hot Path (<1s): Real-time anomaly detection & alerting",
          "Warm Path: Silver deduplicated device telemetry in Delta / Iceberg",
          "Cold Path: Gold fleet reliability marts & ML retraining datasets",
          "Unity Catalog governance & immutable audit logs",
        ],
        badges: [{ text: "Hot + Warm + Cold", color: "red" }, { text: "Delta Lake", color: "green" }],
      },
      {
        x: 1238, y: 110, w: 328, h: 595, color: "green",
        title: "4. Real-Time Clients & PWA",
        subtitle: "WebSockets, SSE & Offline Sync",
        bullets: [
          "Edge CDN + API Gateway serves low-latency Gold views",
          "WebSockets / Server-Sent Events push live alerts to operator consoles",
          "PWA IndexedDB local cache + optimistic sync for field technicians",
          "Zero-trust OIDC auth on every client session",
        ],
        badges: [{ text: "WebSockets / SSE", color: "green" }, { text: "PWA Sync", color: "blue" }],
      },
    ],
    arrows: [
      { x1: 359, y1: 240, x2: 424, y2: 240, label: "MQTT / TLS" },
      { x1: 424, y1: 560, x2: 359, y2: 560, dashed: true, label: "C2D / OTA" },
      { x1: 759, y1: 240, x2: 824, y2: 240, label: "Stream" },
      { x1: 824, y1: 560, x2: 759, y2: 560, dashed: true, label: "Alert Action" },
      { x1: 1174, y1: 400, x2: 1238, y2: 400, label: "Push / API" },
    ],
  },

  // 8. governed_agentic_rag_pipeline_architecture.webp (CRITICAL)
  {
    file: "governed_agentic_rag_pipeline_architecture",
    outPath: WB("governed_agentic_rag_pipeline_architecture"),
    title: "Governed Agentic AI & Enterprise Vector Search Pipeline with ACL Propagation",
    subtitle: "Source ACL Extraction, Delta Sync Embeddings, Pre-Retrieval Security Filtering & MLflow Tracing",
    legend: {
      solid: "Document Chunking, Vector Sync & Retrieval Flow",
      dashed: "Entra ID / Unity Catalog ACL & MLflow Observability",
    },
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 115, color: "purple",
        title: "Enterprise Identity & Governance Plane — Entra ID / Okta ACLs + Unity Catalog + MLflow Tracing",
        bullets: [
          "Preserves source document Access Control Lists (ACLs) onto every vector chunk • Enforces Pre-Retrieval Security Filtering BEFORE LLM context assembly • Logs prompt, citations & faithfulness metrics in MLflow.",
        ],
      },
      {
        x: 34, y: 270, w: 340, h: 460, color: "yellow",
        title: "1. Ingestion & Chunking",
        subtitle: "Offline Sync Pipeline",
        bullets: [
          "Unstructured PDFs, Wikis, Contracts + Structured Delta Tables",
          "Extracts source ACL groups (Entra ID SIDs / UC Grants)",
          "Semantic chunking (512 tokens, 10% overlap)",
          "Attaches acl_groups[] metadata to every chunk row",
        ],
      },
      {
        x: 426, y: 270, w: 350, h: 460, color: "blue",
        title: "2. Embeddings & Vector Index",
        subtitle: "Delta Sync Continuous Index",
        bullets: [
          "Embedding model emits 1536/3072-dim dense vectors",
          "Delta Sync automatically updates HNSW + BM25 hybrid index",
          "Zero security stripping: acl_groups stored as filterable attributes",
        ],
        code: [
          "-- Pre-Retrieval Filter Predicate",
          "WHERE array_intersect(",
          "  chunk.acl_groups, :user_groups",
          ") != array()",
        ],
      },
      {
        x: 828, y: 270, w: 360, h: 460, color: "red",
        title: "3. Pre-Retrieval ACL + Hybrid Search",
        subtitle: "Zero Data Leakage Gate",
        bullets: [
          "Step A: Evaluates user Entra ID groups FIRST (pre-retrieval filter)",
          "Step B: Hybrid Dense Vector + BM25 Keyword Search (RRF)",
          "Step C: Cross-Encoder Reranker selects top-K authorized passages",
          "Unauthorized chunks NEVER reach the LLM prompt window",
        ],
      },
      {
        x: 1240, y: 270, w: 326, h: 460, color: "green",
        title: "4. Agentic LLM & Grounding",
        subtitle: "Verified Citations & Guardrails",
        bullets: [
          "Combines retrieved chunks with governed UC SQL tools",
          "Input/output guardrails block prompt injection & PII leaks",
          "Returns grounded answer with exact source doc & chunk citations",
          "Traces latency, tokens & hallucination scores to MLflow",
        ],
      },
    ],
    arrows: [
      { x1: 374, y1: 500, x2: 426, y2: 500, label: "Delta Sync" },
      { x1: 776, y1: 500, x2: 828, y2: 500, label: "Filtered Top-K" },
      { x1: 1188, y1: 500, x2: 1240, y2: 500, label: "Grounded Context" },
      { x1: 204, y1: 215, x2: 204, y2: 270, dashed: true, label: "Extract ACLs" },
      { x1: 1008, y1: 215, x2: 1008, y2: 270, dashed: true, label: "Pre-Retrieval ACL" },
      { x1: 1403, y1: 270, x2: 1403, y2: 215, dashed: true, label: "MLflow Trace" },
    ],
  },

  // 9. kafka_event_streaming_pipeline.webp (CRITICAL)
  {
    file: "kafka_event_streaming_pipeline",
    outPath: WB("kafka_event_streaming_pipeline"),
    title: "Apache Kafka 3.9+ KRaft Internals & Event Streaming Architecture",
    subtitle: "KRaft Quorum, Partition Leader/ISR, acks=all, Zero-Copy sendfile() & Cooperative Sticky Consumers",
    legend: {
      solid: "Append-Only Log & Zero-Copy Event Data Flow",
      dashed: "KRaft Metadata Quorum, Replication & Consumer Offsets",
    },
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 115, color: "purple",
        title: "KRaft Controller Quorum (Raft Consensus — Zero ZooKeeper)",
        bullets: [
          "Manages cluster metadata log (__cluster_metadata), partition leader elections, ISR membership, and topic ACLs with sub-second failover.",
        ],
      },
      {
        x: 34, y: 275, w: 320, h: 465, color: "yellow",
        title: "1. Idempotent Producers",
        subtitle: "Ordered, Zero-Duplicate Writes",
        bullets: [
          "enable.idempotence=true (PID + Sequence #)",
          "acks=all waits for full In-Sync Replica (ISR) ack",
          "Key-based murmur2 hashing guarantees per-key partition order",
          "Batching (linger.ms) + LZ4/Zstd compression",
        ],
      },
      {
        x: 416, y: 275, w: 470, h: 465, color: "red",
        title: "2. Kafka Brokers & Partition Logs",
        subtitle: "Zero-Copy OS Page Cache Engine",
        bullets: [
          "Partition 0 Leader (Broker 1) -> Followers (Brokers 2 & 3 in ISR)",
          "min.insync.replicas=2 prevents acknowledged data loss",
          "Sequential disk append + OS Page Cache = GB/s throughput",
          "Linux sendfile() zero-copy transfers page cache -> NIC directly (bypasses JVM heap)",
          "Log Compaction retains latest value per key for stateful topics",
        ],
      },
      {
        x: 948, y: 275, w: 310, h: 465, color: "blue",
        title: "3. Consumer Groups",
        subtitle: "Cooperative Sticky Rebalance",
        bullets: [
          "1 Partition -> 1 Consumer instance per group",
          "CooperativeStickyAssignor avoids stop-the-world rebalances",
          "Commits offsets to __consumer_offsets topic",
          "Spark / Flink keep independent checkpoints in RocksDB/S3 (NOT written by Kafka)",
        ],
      },
      {
        x: 1320, y: 275, w: 246, h: 465, color: "green",
        title: "4. Downstream Sinks",
        subtitle: "Lakehouse & Real-Time",
        bullets: [
          "Spark Structured Streaming / Flink -> Delta Lake & Iceberg",
          "Valid PySpark Watermark: .withWatermark('event_time', '10 minutes')",
          "Elasticsearch / ClickHouse (via idempotent doc IDs)",
          "Dead-Letter Topic for poison pills",
        ],
      },
    ],
    arrows: [
      { x1: 354, y1: 500, x2: 416, y2: 500, label: "acks=all" },
      { x1: 886, y1: 500, x2: 948, y2: 500, label: "sendfile()" },
      { x1: 1258, y1: 500, x2: 1320, y2: 500, label: "Sink Write" },
      { x1: 651, y1: 215, x2: 651, y2: 275, dashed: true, label: "Leader & ISR" },
      { x1: 1103, y1: 215, x2: 1103, y2: 275, dashed: true, label: "Group Coord" },
    ],
  },

  // 10. lakehouse_access_masking_lifecycle_architecture.webp (CRITICAL)
  {
    file: "lakehouse_access_masking_lifecycle_architecture",
    outPath: WB("lakehouse_access_masking_lifecycle_architecture"),
    title: "Unity Catalog Fine-Grained Governance: Row Filters & Dynamic Column Masking",
    subtitle: "Zero-Copy SQL Policy Evaluation by Identity Group (Entra ID / Okta) + Immutable system.access.audit",
    legend: {
      solid: "Governed Query & Filtered Result Flow",
      dashed: "Policy Enforcement & Audit Log Telemetry",
    },
    boxes: [
      {
        x: 34, y: 105, w: 360, h: 250, color: "blue",
        title: "1. Authenticated Identities",
        subtitle: "Entra ID / Okta / SCIM Groups",
        bullets: [
          "finance_admin: Full global access + unmasked PII",
          "eu_sales_analyst: Filtered to region='EU', SSN masked",
          "external_partner: Restricted to anonymized aggregates only",
        ],
      },
      {
        x: 454, y: 105, w: 690, h: 250, color: "purple",
        title: "2. Unity Catalog Policy Engine (Evaluated at Query Plan Time)",
        subtitle: "Single Source Table — Zero Duplicate Views or Data Copies",
        code: [
          "-- Column Mask UDF (applied transparently to ssn column)",
          "CREATE FUNCTION mask_ssn(ssn STRING) RETURN",
          "  CASE WHEN is_account_group_member('finance_admin') THEN ssn",
          "       ELSE CONCAT('XXX-XX-', RIGHT(ssn, 4)) END;",
          "-- Row Filter UDF (injected as WHERE predicate by Catalyst)",
          "CREATE FUNCTION eu_filter(region STRING) RETURN",
          "  is_account_group_member('finance_admin') OR region = 'EU';",
        ],
      },
      {
        x: 1204, y: 105, w: 362, h: 250, color: "slate",
        title: "3. Immutable Audit Log",
        subtitle: "system.access.audit",
        bullets: [
          "Records user identity, query SQL, table accessed & policy applied",
          "All 3 personas (including External Partner) pass through Policy Engine",
          "Tamper-evident Delta logs for GDPR / SOC 2 audits",
        ],
      },
      {
        x: 34, y: 425, w: 480, h: 320, color: "green",
        title: "Result A: finance_admin (Full Unmasked)",
        table: {
          headers: ["CustID", "Name", "Region", "SSN"],
          rows: [
            ["101", "Alice Smith", "EU", "123-45-6789"],
            ["102", "Bob Jones", "US", "987-65-4321"],
            ["103", "Clara Weber", "EU", "555-12-3456"],
          ],
        },
        badges: [{ text: "All Regions", color: "green" }, { text: "Unmasked PII", color: "blue" }],
      },
      {
        x: 556, y: 425, w: 490, h: 320, color: "yellow",
        title: "Result B: eu_sales_analyst (RLS + Masked)",
        table: {
          headers: ["CustID", "Name", "Region", "SSN (Masked)"],
          rows: [
            ["101", "Alice Smith", "EU", "XXX-XX-6789"],
            ["103", "Clara Weber", "EU", "XXX-XX-3456"],
          ],
        },
        bullets: ["US row (102) hidden by Row Filter; ALL SSN rows consistently masked."],
      },
      {
        x: 1088, y: 425, w: 478, h: 320, color: "orange",
        title: "Result C: external_partner (Aggregated Only)",
        table: {
          headers: ["Region", "Active Customers", "Avg Order Value"],
          rows: [
            ["EU", "14,280", "EUR 245.50"],
            ["US", "22,910", "USD 289.00"],
          ],
        },
        bullets: ["Direct table SELECT denied; granted SELECT only on anonymized Gold view."],
      },
    ],
    arrows: [
      { x1: 394, y1: 230, x2: 454, y2: 230, label: "Query + JWT" },
      { x1: 1144, y1: 230, x2: 1204, y2: 230, dashed: true, label: "Audit Event" },
      { x1: 600, y1: 355, x2: 274, y2: 425, label: "Admin View" },
      { x1: 800, y1: 355, x2: 800, y2: 425, label: "RLS + Mask" },
      { x1: 1000, y1: 355, x2: 1327, y2: 425, label: "Safe View" },
    ],
  },

  // 11. lakehouse_acid_concurrency.webp (CRITICAL)
  {
    file: "lakehouse_acid_concurrency",
    outPath: WB("lakehouse_acid_concurrency"),
    title: "Delta Lake ACID Concurrency & Optimistic Conflict Resolution Matrix",
    subtitle: "WriteSerializable vs Serializable Isolation, Deletion Vectors, Row-Level Concurrency & Complete 4x4 Matrix",
    legend: {
      solid: "Optimistic Concurrency Control (OCC) Lifecycle",
      dashed: "Conflict Validation Against _delta_log",
    },
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 175, color: "blue",
        title: "Optimistic Concurrency Control (OCC) 4-Step Commit Protocol",
        bullets: [
          "1. Read Snapshot (v10) from _delta_log  ->  2. Write new Parquet / Deletion Vector (.bin) files to Cloud Object Storage (ADLS / S3)  ->  3. Check concurrent commits (v11+) for overlapping file/row conflicts  ->  4. Atomic Commit (000...0012.json) via putIfAbsent / conditional write.",
          "Isolation Levels: WriteSerializable (default — allows blind appends concurrently with updates) vs Serializable (strictest — checks read predicates against all concurrent appends).",
        ],
      },
      {
        x: 34, y: 310, w: 960, h: 425, color: "white",
        title: "Complete 4x4 Concurrent Operation Compatibility Matrix (All 16 Cells)",
        table: {
          headers: ["Tx 1 \\ Tx 2", "APPEND (Insert)", "UPDATE / DELETE / MERGE", "OPTIMIZE (Compaction)", "VACUUM (Cleanup)"],
          rows: [
            [
              { text: "APPEND", color: "green" },
              { text: "PASS (No Conflict)", color: "green" },
              { text: "PASS (WriteSerializable)", color: "green" },
              { text: "PASS (No Conflict)", color: "green" },
              { text: "PASS (If >= 7d Retention)", color: "green" },
            ],
            [
              { text: "UPDATE / MERGE", color: "yellow" },
              { text: "PASS (WriteSerializable)", color: "green" },
              { text: "PASS w/ Row-Level Concurrency; FAIL if same row", color: "yellow" },
              { text: "PASS w/ Deletion Vectors; FAIL w/o DVs on same file", color: "yellow" },
              { text: "PASS (Safe >= 7d)", color: "green" },
            ],
            [
              { text: "OPTIMIZE", color: "blue" },
              { text: "PASS (No Conflict)", color: "green" },
              { text: "PASS w/ DVs & Liquid Clustering; FAIL w/o DVs", color: "yellow" },
              { text: "CONFLICT if overlapping file bins", color: "red" },
              { text: "PASS (Safe >= 7d)", color: "green" },
            ],
            [
              { text: "VACUUM", color: "purple" },
              { text: "PASS (Safe >= 7d)", color: "green" },
              { text: "PASS (Safe >= 7d)", color: "green" },
              { text: "PASS (Safe >= 7d)", color: "green" },
              { text: "PASS (Idempotent)", color: "green" },
            ],
          ],
        },
      },
      {
        x: 1024, y: 310, w: 542, h: 425, color: "green",
        title: "Verified Concurrency Accelerators (Delta 3.2+)",
        bullets: [
          "Deletion Vectors + Row-Level Concurrency: Eliminates file-level ConcurrentDeleteReadException when concurrent MERGE/UPDATE/OPTIMIZE touch different rows in the same Parquet file.",
          "Low-Shuffle MERGE: Isolates unmodified rows from shuffled rewrite passes.",
          "Disjoint Partition / Liquid Clustering Isolation: Separate jobs targeting disjoint dates never conflict.",
        ],
        code: [
          "-- Verified Delta 3.2+ Concurrency Settings",
          "ALTER TABLE prod.orders SET TBLPROPERTIES (",
          "  'delta.enableDeletionVectors' = 'true',",
          "  'delta.enableRowTracking' = 'true'",
          ");",
          "SET spark.databricks.delta.merge",
          "    .enableLowShuffle = true;",
        ],
      },
    ],
    arrows: [],
  },

  // 12. lakehouse_bcdr_failover_architecture.webp (CRITICAL)
  {
    file: "lakehouse_bcdr_failover_architecture",
    outPath: WB("lakehouse_bcdr_failover_architecture"),
    title: "Lakehouse Disaster Recovery (BCDR): Cross-Region Failover & Split-Brain Prevention",
    subtitle: "DNS Health Checks, Storage-to-Storage GRS/CRR Replication, Catalog Metadata Sync & Deep Clone RPO/RTO",
    legend: {
      solid: "Active Client Traffic & Storage-to-Storage Replication",
      dashed: "Health Checks, Catalog Metadata Sync & Failover Control",
    },
    boxes: [
      {
        x: 34, y: 100, w: 1532, h: 110, color: "blue",
        title: "Global Traffic Manager / AWS Route 53 (Automated Health Checks & Active-Passive Routing)",
        bullets: [
          "Monitors Primary Region workspace & SQL Warehouse health endpoints • Routes 100% traffic to Primary; flips DNS to Secondary Region ONLY after fencing Primary writes (prevents Split-Brain).",
        ],
      },
      {
        x: 34, y: 270, w: 690, h: 465, color: "green",
        title: "Primary Region (e.g. West Europe / us-east-1) — ACTIVE",
        bullets: [
          "Active Compute: Databricks Serverless SQL Warehouses & Job Clusters",
          "Primary Unity Catalog Metastore: Grants, Lineage, Table Metadata",
          "Primary Delta Storage Bucket (ADLS Gen2 / S3): Live Bronze/Silver/Gold Parquet + _delta_log",
          "Fencing Step on Failover: Revoke Primary write Service Principals before promoting Secondary!",
        ],
        badges: [{ text: "RPO < 15 min", color: "green" }, { text: "RTO < 1 hour", color: "blue" }],
      },
      {
        x: 876, y: 270, w: 690, h: 465, color: "yellow",
        title: "Secondary Region (e.g. North Europe / us-west-2) — WARM STANDBY",
        bullets: [
          "Standby Compute: Pre-provisioned IaC / DABs workspace (scales up on failover)",
          "Replica Unity Catalog Metastore: Synced table definitions, ACLs & external locations",
          "Secondary Delta Storage Bucket: Receives async Storage-to-Storage GRS/CRR or Delta Deep Clone",
          "On Failover: Promote Secondary to Read/Write, redirect DABs jobs & verify Delta checksums",
        ],
        badges: [{ text: "Zero Split-Brain", color: "red" }, { text: "DABs IaC Failover", color: "purple" }],
      },
    ],
    arrows: [
      { x1: 379, y1: 210, x2: 379, y2: 270, label: "Active Traffic" },
      { x1: 1221, y1: 210, x2: 1221, y2: 270, dashed: true, label: "Failover Route" },
      { x1: 724, y1: 420, x2: 876, y2: 420, dashed: true, label: "UC Metadata Sync" },
      { x1: 724, y1: 560, x2: 876, y2: 560, label: "Storage GRS/CRR & Deep Clone" },
    ],
  },

  // 13. open_table_formats_lakehouse_architecture.webp (CRITICAL)
  {
    file: "open_table_formats_lakehouse_architecture",
    outPath: WB("open_table_formats_lakehouse_architecture"),
    title: "Open Table Formats Blueprint: Delta Lake vs Apache Iceberg vs Apache Hudi",
    subtitle: "Metadata Architecture, 20-Digit Transaction Logs, Delete Mechanisms & Multi-Engine Interoperability",
    hideLegend: true,
    boxes: [
      {
        x: 34, y: 100, w: 492, h: 550, color: "blue",
        title: "Delta Lake 3.2+ (Linux Foundation)",
        subtitle: "JSON Transaction Log + Liquid Clustering",
        bullets: [
          "Metadata: 20-digit zero-padded JSON commits (_delta_log/00000000000000000000.json) + Parquet checkpoints",
          "Deletes: Deletion Vectors (compact .bin Roaring Bitmaps) for fast Merge-on-Read",
          "Layout: Liquid Clustering (Hilbert curves, metadata-only evolution, zero full-table rewrite)",
          "Interoperability: Delta UniForm auto-generates Iceberg & Hudi metadata with zero data copy",
        ],
        badges: [{ text: "Liquid Clustering", color: "blue" }, { text: "UniForm", color: "green" }],
      },
      {
        x: 554, y: 100, w: 492, h: 550, color: "purple",
        title: "Apache Iceberg 1.5+ (ASF)",
        subtitle: "3-Tier Snapshot Tree + Hidden Partitioning",
        bullets: [
          "Metadata: Catalog Pointer -> metadata.json -> Manifest List (Avro) -> Manifest Files (Avro) -> Data Files",
          "Deletes: Positional & Equality Delete Files (Parquet/ORC/Avro, defaulting to Parquet)",
          "Schema & Partition Evolution: Field-ID based, 100% metadata-only (no data rewrite)",
          "Interoperability: REST Catalog standard across Spark, Trino, Flink, Snowflake, BigQuery & DuckDB",
        ],
        badges: [{ text: "Hidden Partitioning", color: "purple" }, { text: "REST Catalog", color: "blue" }],
      },
      {
        x: 1074, y: 100, w: 492, h: 550, color: "orange",
        title: "Apache Hudi 1.0+ (ASF)",
        subtitle: "Timeline Log + Record-Level Indexing",
        bullets: [
          "Metadata: .hoodie/ timeline of instants (commits, compactions, cleans) + Metadata Table",
          "Table Types: Copy-on-Write (CoW) for read-heavy & Merge-on-Read (MoR) for high-frequency upserts",
          "Indexing: Record-level Bloom, Bucket & Secondary indexes accelerate streaming CDC upserts",
          "Interoperability: Apache XTable translates metadata between Hudi, Delta & Iceberg",
        ],
        badges: [{ text: "CoW & MoR", color: "orange" }, { text: "Record Index", color: "red" }],
      },
      {
        x: 34, y: 680, w: 1532, h: 165, color: "green",
        title: "Shared Open Storage Foundation — Cloud Object Storage (ADLS Gen2 / AWS S3 / GCS)",
        bullets: [
          "Data Files: Parquet, ORC, Avro (Zero Vendor Lock-In) • All three formats provide ACID Transactions, Time Travel, Schema Enforcement & Scalable Metadata Pruning without O(N) object-store directory listing.",
        ],
      },
    ],
    arrows: [
      { x1: 280, y1: 650, x2: 280, y2: 680 },
      { x1: 800, y1: 650, x2: 800, y2: 680 },
      { x1: 1320, y1: 650, x2: 1320, y2: 680 },
    ],
  },

  // 14. orchestration_backfill_lifecycle_architecture.webp (CRITICAL)
  {
    file: "orchestration_backfill_lifecycle_architecture",
    outPath: WB("orchestration_backfill_lifecycle_architecture"),
    title: "Production Orchestration Backfill & Idempotent Reprocessing Lifecycle",
    subtitle: "Accurate Airflow TaskInstance State Machine, Exponential Backoff, Pools & Atomic Partition Overwrite",
    legend: {
      solid: "Valid TaskInstance State Transitions",
      dashed: "Backfill Throttling, Retry Backoff & Alerting",
    },
    boxes: [
      {
        x: 34, y: 105, w: 190, h: 120, color: "slate", center: true,
        title: "1. None / Scheduled",
        subtitle: "DAG Run created",
      },
      {
        x: 274, y: 105, w: 190, h: 120, color: "blue", center: true,
        title: "2. Queued",
        subtitle: "Slot allocated in Pool",
      },
      {
        x: 514, y: 105, w: 220, h: 120, color: "yellow", center: true,
        title: "3. Running",
        subtitle: "Worker executes task",
      },
      {
        x: 794, y: 105, w: 200, h: 120, color: "green", center: true,
        title: "4. Success",
        subtitle: "Terminal OK state",
      },
      {
        x: 1054, y: 105, w: 220, h: 120, color: "orange", center: true,
        title: "Up_for_Retry",
        subtitle: "Exponential Backoff + Jitter",
      },
      {
        x: 1334, y: 105, w: 232, h: 120, color: "red", center: true,
        title: "Failed (Terminal)",
        subtitle: "Retries exhausted -> Alert",
      },
      {
        x: 34, y: 295, w: 430, h: 150, color: "purple",
        title: "Upstream_Failed / Skipped (Pre-Execution)",
        bullets: [
          "Evaluated BEFORE a task enters Queued/Running",
          "Controlled by Trigger Rules (all_success, one_failed, none_failed_min_one_success)",
        ],
      },
      {
        x: 514, y: 295, w: 1052, h: 150, color: "blue",
        title: "Safe Catchup & Historical Backfill Controls",
        bullets: [
          "Set max_active_runs=3 and dedicated Pool slots to control resource load without starving live pipelines",
          "Use logical_date ({{ ds }}) partitioning so backfilling 90 historical days never mutates unrelated dates",
          "SLA Miss / On-Failure Webhooks notify on-call engineers when runs are delayed or exhausted",
        ],
      },
      {
        x: 34, y: 490, w: 1532, h: 255, color: "green",
        title: "Idempotent Reprocessing Guarantee — Safe to Re-Run Any Date Partition N Times",
        code: [
          "-- Pattern 1: Delta Lake Atomic Dynamic Partition Replace (Zero Duplicate Rows on Re-Run)",
          "df.write.format('delta').mode('overwrite').option('replaceWhere', \"order_date = '2026-11-15'\").saveAsTable('gold.daily_sales')",
          "",
          "-- Pattern 2: Idempotent SQL MERGE on Natural Business Key + Logical Date",
          "MERGE INTO gold.daily_sales t USING stg_sales s ON t.order_id = s.order_id AND t.order_date = '2026-11-15'",
          "WHEN MATCHED THEN UPDATE SET * WHEN NOT MATCHED THEN INSERT *;",
        ],
      },
    ],
    arrows: [
      { x1: 224, y1: 165, x2: 274, y2: 165 },
      { x1: 464, y1: 165, x2: 514, y2: 165 },
      { x1: 734, y1: 165, x2: 794, y2: 165, label: "OK" },
      { x1: 624, y1: 225, x2: 1164, y2: 225, curve: 35, label: "Error (Retries Left)", ly: 252 },
      { x1: 1164, y1: 105, x2: 369, y2: 105, curve: -32, dashed: true, label: "Re-Queue After Backoff", ly: 86 },
      { x1: 1274, y1: 165, x2: 1334, y2: 165, label: "Max Retries" },
      { x1: 129, y1: 225, x2: 129, y2: 295, dashed: true, label: "Upstream Fail" },
    ],
  },

  // 15. scd_types_lakehouse.webp (CRITICAL)
  {
    file: "scd_types_lakehouse",
    outPath: WB("scd_types_lakehouse"),
    title: "Slowly Changing Dimensions (SCD Types 1, 2, 3, 4 & 6) in Modern Lakehouses",
    subtitle: "Accurate Delta Lake MERGE Patterns, HashDiff Change Detection & Verified SCD Type 6 Example",
    hideLegend: true,
    boxes: [
      {
        x: 34, y: 100, w: 492, h: 275, color: "yellow",
        title: "SCD Type 1 — Overwrite In-Place",
        bullets: [
          "Replaces old attribute directly; zero history retained.",
          "Best for typo corrections or non-audited metadata.",
        ],
        table: {
          headers: ["CustID", "Name", "City (Overwritten)"],
          rows: [["101", "Alice", "New York (was Chicago)"]],
        },
      },
      {
        x: 554, y: 100, w: 492, h: 275, color: "blue",
        title: "SCD Type 2 — Full Version History (Most Common)",
        bullets: [
          "Expires old row (IsCurrent=false) & inserts new version.",
          "Enables point-in-time historical as-of joins.",
        ],
        table: {
          headers: ["SK", "ID", "City", "Start", "End", "Curr"],
          rows: [
            ["1", "101", "Chicago", "2024-01-01", "2026-10-20", "false"],
            ["2", "101", "New York", "2026-10-20", "9999-12-31", "true"],
          ],
        },
      },
      {
        x: 1074, y: 100, w: 492, h: 275, color: "purple",
        title: "SCD Type 3 — Previous Value Column",
        bullets: [
          "Tracks only current + 1 prior state in extra column.",
          "Best for planned reorganizations / territory shifts.",
        ],
        table: {
          headers: ["CustID", "Current_City", "Prior_City", "Changed_At"],
          rows: [["101", "New York", "Chicago", "2026-10-20"]],
        },
      },
      {
        x: 34, y: 405, w: 540, h: 265, color: "orange",
        title: "SCD Type 4 — Mini-Dimension / History Table",
        bullets: [
          "Keeps current table lean for fast BI joins.",
          "Separates rapidly changing attributes (credit score, age band) into a dedicated History / Mini-Dimension table.",
          "Prevents main dimension table explosion on 100M+ rows.",
        ],
      },
      {
        x: 604, y: 405, w: 962, h: 265, color: "green",
        title: "SCD Type 6 (Hybrid 1 + 2 + 3) — Current_City Overwritten Across All Historical Rows",
        bullets: [
          "Preserves full Type 2 historical rows (Historical_City) while updating Current_City (Type 1) on EVERY row for instant as-is AND as-was reporting.",
        ],
        table: {
          headers: ["SK", "CustID", "Current_City (T1)", "Historical_City (T2)", "Start_Date", "End_Date", "IsCurrent"],
          rows: [
            ["1", "101", "New York", "Chicago", "2024-01-01", "2026-10-20", "false"],
            ["2", "101", "New York", "New York", "2026-10-20", "9999-12-31", "true"],
          ],
        },
      },
      {
        x: 34, y: 700, w: 1532, h: 145, color: "slate",
        title: "Lakehouse Production Best Practices",
        bullets: [
          "Tip 1: Use HashDiff = sha2(concat_ws('||', col1, col2, ...), 256) over tracked attributes for O(1) change detection (distinct from Surrogate Key).",
          "Tip 2: On Databricks, prefer Lakeflow APPLY CHANGES INTO ... STORED AS SCD TYPE 2 (or Delta MERGE with Liquid Clustering on CustID + IsCurrent).",
        ],
      },
    ],
    arrows: [],
  },

  // 16. spark_data_skew_aqe_optimization.webp (CRITICAL)
  {
    file: "spark_data_skew_aqe_optimization",
    outPath: WB("spark_data_skew_aqe_optimization"),
    title: "Apache Spark Data Skew Remediation: AQE Skew Join vs Manual Key Salting",
    subtitle: "Two Independent Production Strategies — Verified Spark 3.5+ Configs & Valid floor(rand() * N) Syntax",
    legend: {
      solid: "Partition & Join Execution Flow",
      dashed: "AQE Runtime Statistics & Plan Re-Optimization",
    },
    boxes: [
      {
        x: 34, y: 105, w: 360, h: 635, color: "red",
        title: "Problem: Skewed Shuffle Partition",
        subtitle: "Straggler Task Stalls Entire Stage",
        bullets: [
          "P0 (50 MB) -> finishes in 2s",
          "P1 (80 GB hot key: NULL / mega-merchant) -> runs 45m, SortMergeJoin sort buffers spill to disk & OOM!",
          "P2 (45 MB) -> finishes in 2s",
          "P3 (55 MB) -> finishes in 2s",
          "Diagnosis: Spark UI shows Max Task Time >> Median Task Time & huge Shuffle Spill.",
        ],
      },
      {
        x: 454, y: 105, w: 530, h: 635, color: "green",
        title: "Track A: Automatic AQE Skew Join (Recommended First)",
        subtitle: "Zero Code Changes — Runtime Split & Replicate",
        bullets: [
          "1. AQE inspects shuffle map statistics after shuffle stage completes.",
          "2. Detects partition > skewedPartitionFactor (5x median) AND > skewedPartitionThresholdInBytes (256 MB).",
          "3. Splits skewed partition P1 into target-sized sub-partitions (~64 MB default advisoryPartitionSizeInBytes).",
          "4. Replicates ONLY the matching partition from the other join side so sub-tasks execute in parallel.",
        ],
        code: [
          "-- Verified AQE Skew Join Configs (Spark 3.5+)",
          "SET spark.sql.adaptive.enabled = true;",
          "SET spark.sql.adaptive.skewJoin.enabled = true;",
          "SET spark.sql.adaptive.skewJoin.skewedPartitionFactor = 5;",
          "SET spark.sql.adaptive.skewJoin",
          "    .skewedPartitionThresholdInBytes = 256m;",
          "SET spark.sql.adaptive.advisoryPartitionSizeInBytes = 64m;",
        ],
      },
      {
        x: 1044, y: 105, w: 522, h: 635, color: "blue",
        title: "Track B: Manual Key Salting (GroupBy / Non-AQE Skew)",
        subtitle: "Deterministic Salt Distribution Across N Buckets",
        bullets: [
          "Use when skew occurs in groupBy/window aggregations or non-SortMerge joins where AQE Skew Join does not apply.",
          "Step 1 (Skewed Left Table): Append random salt [0..N-1] using valid floor(rand() * N).",
          "Step 2 (Right Table): Explode matching keys across array(0..N-1) so every salted left row matches.",
          "Step 3: Execute balanced join/partial aggregation, then drop salt & perform final rollup.",
        ],
        code: [
          "# Valid PySpark Salting Syntax (N = 16 buckets)",
          "from pyspark.sql import functions as F",
          "left_salted = left_df.withColumn(",
          "    'salt', F.floor(F.rand() * 16).cast('int'))",
          "right_exploded = right_df.withColumn(",
          "    'salt', F.explode(F.sequence(F.lit(0), F.lit(15))))",
          "joined = left_salted.join(right_exploded, ['key', 'salt'])",
        ],
      },
    ],
    arrows: [
      { x1: 394, y1: 300, x2: 454, y2: 300, dashed: true, label: "Option A" },
      { x1: 394, y1: 520, x2: 1044, y2: 520, curve: 185, label: "Option B (Manual Salt)", ly: 765 },
    ],
  },

  // 17. spark_shuffle_memory_execution.webp (CRITICAL)
  {
    file: "spark_shuffle_memory_execution",
    outPath: WB("spark_shuffle_memory_execution"),
    title: "Apache Spark Executor Memory Model & Distributed Shuffle Execution",
    subtitle: "Spark 2.0+ Unified Memory (60% / 40%), Execution -> Shuffle Spill Lifecycle & Netty Block Transport",
    legend: {
      solid: "Execution Memory, Shuffle Write & Fetch Flow",
      dashed: "Dynamic Boundary Borrowing & MapOutputTracker Metadata",
    },
    boxes: [
      {
        x: 34, y: 105, w: 630, h: 630, color: "blue",
        title: "Executor JVM Heap + Off-Heap Container Layout",
        subtitle: "spark.memory.fraction = 0.6 (Spark 2.0+ Standard)",
        bullets: [
          "Reserved Memory (300 MB): Fixed internal Spark system objects.",
          "User Memory (40% of usable heap): UDF data structures, Python objects, internal metadata.",
          "Unified Spark Memory Pool (60% of usable heap) — Dynamically Shared:",
        ],
        table: {
          headers: ["Region", "Default Share", "Primary Workloads & Eviction Rule"],
          rows: [
            [{ text: "Execution Memory", color: "red" }, "50% of Unified (30% Heap)", "Shuffles, Joins, Sorts, Aggregations. Can evict Storage blocks above 50% boundary."],
            [{ text: "Storage Memory", color: "green" }, "50% of Unified (30% Heap)", "Cached DataFrames (.cache() / .persist()) & Broadcast variables. Never feeds Shuffle Spill!"],
            [{ text: "Off-Heap / Overhead", color: "purple" }, "Container RAM outside Heap", "Tungsten UnsafeRow binary pages, Netty direct buffers, PySpark worker processes."],
          ],
        },
        badges: [{ text: "Dynamic Boundary", color: "blue" }, { text: "Execution != Storage", color: "red" }],
      },
      {
        x: 724, y: 105, w: 400, h: 295, color: "red",
        title: "1. Shuffle Map Side (Execution Memory)",
        bullets: [
          "SortShuffleWriter buffers records in Execution Memory / Tungsten Off-Heap",
          "When Execution Memory fills -> spills intermediate sorted temp_shuffle_* files to local NVMe",
          "Final merge produces 1 contiguous .data file + 1 .index file per map task",
        ],
      },
      {
        x: 1174, y: 105, w: 392, h: 295, color: "purple",
        title: "2. Driver MapOutputTracker",
        bullets: [
          "Map tasks register (shuffleId, mapId, blockLocations) with Driver",
          "Reduce tasks query MapOutputTracker for exact executor host/port",
          "Zero data passes through Driver!",
        ],
      },
      {
        x: 724, y: 450, w: 842, h: 285, color: "green",
        title: "3. Shuffle Reduce Side (Netty TCP RPC & ShuffleBlockFetcherIterator)",
        bullets: [
          "ShuffleBlockFetcherIterator fetches remote partition blocks in parallel over Netty binary TCP RPC (maxSizeInFlight=48MB default)",
          "Deserializes & merges blocks inside Reduce Executor's Execution Memory (spills to disk again if Aggregation/Sort exceeds Execution Memory)",
          "Feeds downstream SortMergeJoin, HashAggregate, or WindowExec operators cleanly",
        ],
      },
    ],
    arrows: [
      { x1: 664, y1: 255, x2: 724, y2: 255, label: "Exec Mem" },
      { x1: 1124, y1: 255, x2: 1174, y2: 255, dashed: true, label: "Register Map" },
      { x1: 1370, y1: 400, x2: 1370, y2: 450, dashed: true, label: "Fetch Locations" },
      { x1: 924, y1: 400, x2: 924, y2: 450, label: ".data / .index (Netty)" },
    ],
  },

  // 18. sql_server_query_engine_optimization.webp (CRITICAL)
  {
    file: "sql_server_query_engine_optimization",
    outPath: WB("sql_server_query_engine_optimization"),
    title: "SQL Server & Azure SQL Relational Query Engine Internals",
    subtitle: "Relational Engine (Parser, Algebrizer, CBO, Plan Cache) + Storage Engine (8KB Buffer Pool, B-Tree & WAL)",
    legend: {
      solid: "Query Compilation, Plan Execution & 8KB Page I/O",
      dashed: "Query Store Telemetry, Statistics & WAL Checkpoints",
    },
    boxes: [
      {
        x: 34, y: 105, w: 460, h: 315, color: "blue",
        title: "1. Relational Engine — Query Compilation",
        bullets: [
          "Parser: Validates T-SQL syntax & emits Parse Tree",
          "Algebrizer: Resolves object names, column types & view expansions",
          "Cost-Based Optimizer (CBO): Uses column histograms & cardinality estimates to choose Index Seek vs Scan, Nested Loops vs Hash vs Merge Join",
          "Plan Cache: Reuses compiled plans (watch Parameter Sniffing skew!)",
        ],
      },
      {
        x: 554, y: 105, w: 490, h: 315, color: "purple",
        title: "2. Query Store, Parameter Sniffing & TempDB",
        bullets: [
          "Query Store: Persists historical plans, runtime stats & wait stats; enables 1-click Plan Forcing on regressions",
          "Parameter Sniffing Triage: OPTION (RECOMPILE), OPTIMIZE FOR UNKNOWN, or SQL 2022 Parameter Sensitive Plan (PSP)",
          "TempDB: Handles sort/hash spills, row-versioning (RCSI) & temp tables; size multiple equal data files to avoid PFS/GAM/SGAM contention",
        ],
      },
      {
        x: 1104, y: 105, w: 462, h: 315, color: "red",
        title: "3. Execution Engine & Memory Grants",
        bullets: [
          "Executes physical operators (Index Seek, Key Lookup, Hash Match, Sort)",
          "Memory Grant Feedback (IQP) adjusts over/under-allocated sort/hash memory",
          "Batch Mode on Rowstore accelerates analytical aggregations",
          "Monitors Wait Stats: PAGEIOLATCH, CXPACKET, LCK_M_*, SOS_SCHEDULER_YIELD",
        ],
      },
      {
        x: 34, y: 475, w: 740, h: 270, color: "green",
        title: "4. Storage Engine — 8KB Buffer Pool & B-Tree Indexes",
        bullets: [
          "Buffer Pool caches 8KB data & index pages in RAM (Page Life Expectancy metric)",
          "Clustered Index: B-Tree leaf pages ARE the sorted table data rows (1 per table)",
          "Non-Clustered Covering Index (INCLUDE columns): Eliminates expensive Key Lookups",
          "Columnstore Index: Compressed columnar segments for OLAP scans",
        ],
      },
      {
        x: 834, y: 475, w: 732, h: 270, color: "yellow",
        title: "5. Write-Ahead Logging (WAL), Checkpoint & Lazy Writer",
        bullets: [
          "Every modification writes sequentially to Transaction Log (.ldf) BEFORE dirty 8KB pages flush to Data Files (.mdf/.ndf)",
          "Checkpoint Thread periodically flushes dirty pages to disk to bound crash recovery time",
          "Lazy Writer evicts cold pages under memory pressure",
          "Read Committed Snapshot Isolation (RCSI) uses TempDB version store so readers never block writers",
        ],
      },
    ],
    arrows: [
      { x1: 494, y1: 260, x2: 554, y2: 260, dashed: true, label: "Plan & Stats" },
      { x1: 1044, y1: 260, x2: 1104, y2: 260, label: "Execute Plan" },
      { x1: 1220, y1: 420, x2: 640, y2: 475, label: "8KB Page Reads/Writes" },
      { x1: 774, y1: 610, x2: 834, y2: 610, dashed: true, label: "WAL & Flush" },
    ],
  },

  // 19. streaming_dlq_recovery_flow_architecture.webp (CRITICAL)
  {
    file: "streaming_dlq_recovery_flow_architecture",
    outPath: WB("streaming_dlq_recovery_flow_architecture"),
    title: "Streaming Dead-Letter Queue (DLQ) Quarantine & Self-Healing Replay Pipeline",
    subtitle: "Validation Gate, Circuit Breaker Threshold, Out-of-Band Checkpoints & Non-Looping Replay to Silver",
    legend: {
      solid: "Event, Quarantine & Repaired Replay Data Flow",
      dashed: "Out-of-Band Checkpoints, Circuit Breaker & Alert Control",
    },
    boxes: [
      {
        x: 34, y: 115, w: 250, h: 175, color: "yellow",
        title: "1. Kafka Event Topic",
        bullets: [
          "Live JSON / Avro orders & payments stream",
          "Schema Registry validates producer contracts",
        ],
      },
      {
        x: 340, y: 115, w: 300, h: 175, color: "blue",
        title: "2. Spark / Flink Validation Gate",
        bullets: [
          "Evaluates schema, non-null PKs & business bounds",
          "Splits valid vs malformed records deterministically",
        ],
      },
      {
        x: 710, y: 115, w: 330, h: 175, color: "green",
        title: "3. Silver Cleansed Delta Table",
        bullets: [
          "Receives ONLY validated happy-path & replayed events",
          "Idempotent MERGE on event_id prevents duplicates",
        ],
      },
      {
        x: 1120, y: 115, w: 446, h: 175, color: "slate",
        title: "Out-of-Band Checkpoint Store (ADLS / S3)",
        bullets: [
          "Side-written asynchronously by Streaming Engine (NOT inline in data path!)",
          "Persists Kafka offsets & RocksDB state for exactly-once recovery",
        ],
      },
      {
        x: 350, y: 365, w: 280, h: 145, color: "orange", shape: "diamond",
        title: "Error Rate > 5% Threshold?",
      },
      {
        x: 34, y: 540, w: 366, h: 210, color: "red",
        title: "Trip Circuit Breaker & Page On-Call",
        bullets: [
          "Halts downstream Silver promotion immediately",
          "Prevents systemic upstream schema break from flooding DLQ",
          "Fires PagerDuty / Slack P1 alert with sample error payload",
        ],
      },
      {
        x: 472, y: 540, w: 460, h: 210, color: "purple",
        title: "Dead-Letter Queue (Quarantine Delta / Topic)",
        bullets: [
          "Stores raw payload, error_code, error_reason, source_offset & failed_at",
          "Happy-path streaming continues uninterrupted for valid events",
          "Retained for root-cause inspection & regulatory audit",
        ],
      },
      {
        x: 1010, y: 540, w: 556, h: 210, color: "green",
        title: "Self-Healing Dead-Letter Replay Job",
        bullets: [
          "Applies patched schema/transformation fix to quarantined records",
          "Re-validates repaired rows and routes them INTO Silver Delta Table (NEVER back into DLQ!)",
          "Marks replayed DLQ rows with replayed_at timestamp for audit closure",
        ],
      },
    ],
    arrows: [
      { x1: 284, y1: 202, x2: 340, y2: 202, label: "Stream" },
      { x1: 640, y1: 202, x2: 710, y2: 202, label: "Valid" },
      { x1: 490, y1: 115, x2: 1343, y2: 115, curve: -26, dashed: true, label: "Async Checkpoint Write", ly: 98 },
      { x1: 490, y1: 290, x2: 490, y2: 365, label: "Invalid" },
      { points: [[350, 437], [214, 437], [214, 540]], dashed: true, label: "YES (>5%)", lx: 280, ly: 424 },
      { points: [[630, 437], [702, 437], [702, 540]], label: "NO (<=5%)", lx: 675, ly: 424 },
      { x1: 932, y1: 645, x2: 1010, y2: 645, label: "Repair Batch" },
      { points: [[1288, 540], [1288, 415], [875, 415], [875, 290]], label: "Idempotent Replay -> Silver", lx: 1085, ly: 402 },
    ],
  },
];
