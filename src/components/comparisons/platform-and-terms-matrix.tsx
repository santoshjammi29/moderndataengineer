"use client";

import { useMemo, useState } from "react";
import { BookOpen, Database, Layers, Search } from "lucide-react";

type MatrixTab = "platforms" | "modeling-olap" | "terms";

const PLATFORM_MATRIX = [
  {
    dimension: "Storage & Open Format",
    databricks: "Delta Lake 3.2 + UniForm (Iceberg metadata) on ADLS/S3/GCS",
    snowflake: "Proprietary FDN micro-partitions + Apache Iceberg (Polaris Catalog)",
    fabric: "OneLake unified ADLS-backed Delta Parquet + V-Order + Shortcuts",
  },
  {
    dimension: "Compute & Scaling",
    databricks: "Photon vectorized C++ engine, Classic & Serverless Spark/SQL",
    snowflake: "Virtual Warehouses (XS–6XL), multi-cluster auto-scale, Snowpark",
    fabric: "Shared Capacity Units (F-SKUs), Serverless Spark, T-SQL Warehouse",
  },
  {
    dimension: "Ingestion & Streaming",
    databricks: "Auto Loader (cloudFiles) + Lakeflow Declarative Pipelines (DLT)",
    snowflake: "Snowpipe, Snowpipe Streaming, Dynamic Tables (TARGET_LAG)",
    fabric: "Dataflow Gen2, Data Pipelines (Copy), Eventstream (KQL), Mirroring",
  },
  {
    dimension: "Governance & Catalog",
    databricks: "Unity Catalog (3-level namespace, lineage, ABAC, RLS/CLS masking)",
    snowflake: "Horizon Governance (RBAC, tag-based masking, row access policies)",
    fabric: "Purview + OneLake RBAC + Warehouse OLS/RLS/CLS security",
  },
  {
    dimension: "BI & AI Serving",
    databricks: "AI/BI Dashboards, Genie spaces, Mosaic AI Vector Search & MLflow",
    snowflake: "Snowflake Cortex AI, Streamlit in Snowflake, BI Partner Connect",
    fabric: "Power BI Direct Lake (VertiPaq), Copilot, Semantic Model measures",
  },
  {
    dimension: "CI/CD & DevOps",
    databricks: "Databricks Asset Bundles (DABs) + Terraform + Git folders",
    snowflake: "Snowflake CLI, Git Integration, Schemachange / Terraform",
    fabric: "Git integration, Deployment Pipelines, fabric-cicd REST APIs",
  },
  {
    dimension: "FinOps Billing Unit",
    databricks: "DBUs + cloud VM/serverless compute + storage",
    snowflake: "Compute Credits ($2–$4/credit) + cloud services + storage",
    fabric: "Capacity Units (CU-seconds, 24h smoothing & bursting) + OneLake GB",
  },
];

const MODELING_MATRIX = [
  {
    pattern: "One Big Table (OBT)",
    storageAmp: "High (repeated dimension attributes across fact rows)",
    joinCost: "Zero runtime joins (single-table columnar scan)",
    schemaEvolution: "Additive columns easy; dimension updates require fact backfill",
    governance: "Best for AI/BI Genie & wide ad-hoc OLAP; guard KPI grain carefully",
  },
  {
    pattern: "Star Schema + SCD Type 2",
    storageAmp: "Low–Medium (normalized dimensions, narrow fact keys)",
    joinCost: "Predictable broadcast hash joins on surrogate keys",
    schemaEvolution: "Clean dimension-only updates; history tracked via valid_from/to",
    governance: "Gold standard for Power BI Direct Lake, conformed metrics & multi-fact safety",
  },
  {
    pattern: "Data Vault 2.0 (Hubs / Links / Satellites)",
    storageAmp: "High (hash keys, load timestamps, split satellites)",
    joinCost: "High unless Business Vault / PIT & Bridge tables are materialized",
    schemaEvolution: "Insert-only, ultra-resilient to upstream source schema drift",
    governance: "Ideal for regulated banking/auditability & parallel multi-source ingestion",
  },
];

const OLAP_COMPARISON = [
  {
    engine: "ClickHouse",
    storageIndex: "MergeTree family (Replacing/Aggregating) + sparse primary index (8,192-row granules)",
    materialization: "Incremental write-time Materialized Views vs transparent query-time Projections",
    joinScale: "Distributed table sharding keys; hash/partial_merge joins (max_bytes_in_join)",
    sweetSpot: "Sub-second real-time observability, logs, telemetry & high-concurrency OLAP",
  },
  {
    engine: "DuckDB",
    storageIndex: "In-process columnar engine reading Parquet/Iceberg/Delta directly",
    materialization: "Single-node vectorized execution; zero daemon cluster overhead",
    joinScale: "Out-of-core spill-to-disk joins on 100GB–1TB single-node workloads",
    sweetSpot: "Local dev, CI data quality checks, edge analytics & Lambda/Python ETL",
  },
  {
    engine: "Trino (Presto)",
    storageIndex: "Stateless federated MPP coordinator + workers over Iceberg/Delta/Hive/S3",
    materialization: "Dynamic filtering, cost-based optimizer & Iceberg materialized views",
    joinScale: "Distributed partitioned & broadcast joins across petabyte multi-catalog lakes",
    sweetSpot: "Multi-engine federated SQL mesh across Iceberg, Postgres, Kafka & S3",
  },
];

type TermCategory =
  | "Storage & Formats"
  | "Compute & Engines"
  | "Modeling & SQL"
  | "Streaming & Orchestration"
  | "Governance & AI";

const DATA_TERMS: Array<{ id: number; term: string; category: TermCategory; summary: string }> = [
  { id: 1, term: "Lakehouse", category: "Storage & Formats", summary: "Unified architecture combining data lake object storage with warehouse ACID transactions and governance." },
  { id: 2, term: "Delta Lake", category: "Storage & Formats", summary: "Open storage layer bringing ACID transaction logs, time travel, and schema enforcement to Parquet." },
  { id: 3, term: "Apache Iceberg", category: "Storage & Formats", summary: "Open table format using snapshot manifests and hidden partitioning for engine-agnostic analytics." },
  { id: 4, term: "UniForm", category: "Storage & Formats", summary: "Delta Universal Format writing Iceberg metadata alongside Delta logs for single-copy cross-engine reads." },
  { id: 5, term: "Liquid Clustering", category: "Storage & Formats", summary: "Incremental data layout clustering replacing static Hive partitioning and full Z-Order rewrites." },
  { id: 6, term: "Deletion Vectors", category: "Storage & Formats", summary: "Merge-on-Read bitmaps marking deleted Parquet rows without rewriting entire files during MERGE." },
  { id: 7, term: "Change Data Feed (CDF)", category: "Storage & Formats", summary: "Row-level insert/update/delete change log emitted by Delta tables for incremental downstream sync." },
  { id: 8, term: "Parquet", category: "Storage & Formats", summary: "Columnar binary file format with row groups, dictionary encoding, and min/max statistics for data skipping." },
  { id: 9, term: "Small File Problem", category: "Storage & Formats", summary: "Metadata and I/O degradation caused by thousands of tiny Parquet files from frequent micro-batches." },
  { id: 10, term: "Vacuum & Retention", category: "Storage & Formats", summary: "Garbage collection removing unreferenced Parquet files older than the time-travel retention threshold." },
  { id: 11, term: "Photon Engine", category: "Compute & Engines", summary: "Vectorized C++ native execution engine accelerating Spark SQL and DataFrame scans and aggregations." },
  { id: 12, term: "Adaptive Query Execution (AQE)", category: "Compute & Engines", summary: "Spark runtime optimization coalescing shuffle partitions, switching join strategies, and splitting skewed partitions." },
  { id: 13, term: "Data Skew", category: "Compute & Engines", summary: "Uneven key distribution forcing one executor task to process orders of magnitude more rows than peers." },
  { id: 14, term: "Broadcast Hash Join", category: "Compute & Engines", summary: "Replicating a small dimension table to all executors so large fact tables join without a shuffle." },
  { id: 15, term: "Shuffle Spill", category: "Compute & Engines", summary: "Writing intermediate sort/aggregation buffers from JVM/off-heap RAM to disk when memory is exhausted." },
  { id: 16, term: "ClickHouse MergeTree", category: "Compute & Engines", summary: "Columnar OLAP storage engine using 8,192-row sparse primary index granules and background part merges." },
  { id: 17, term: "DuckDB", category: "Compute & Engines", summary: "Embeddable vectorized in-process SQL OLAP engine ideal for Parquet, local CI checks, and single-node ETL." },
  { id: 18, term: "Trino", category: "Compute & Engines", summary: "Distributed MPP SQL query engine federating joins across Iceberg, Delta, RDBMS, and object stores." },
  { id: 19, term: "Fabric Capacity Unit (CU)", category: "Compute & Engines", summary: "Unified compute billing currency in Microsoft Fabric smoothed across 24-hour windows with burst credits." },
  { id: 20, term: "Snowflake Virtual Warehouse", category: "Compute & Engines", summary: "Independent MPP compute cluster (XS–6XL) reading shared cloud storage with auto-suspend billing." },
  { id: 21, term: "Medallion Architecture", category: "Modeling & SQL", summary: "Bronze (raw immutable), Silver (cleansed/conformed), and Gold (business-ready aggregates) layered design." },
  { id: 22, term: "Star Schema", category: "Modeling & SQL", summary: "Central fact tables joined to denormalized dimension tables for predictable BI performance and grain safety." },
  { id: 23, term: "One Big Table (OBT)", category: "Modeling & SQL", summary: "Wide pre-joined denormalized table trading storage amplification for zero-join analytical scan speed." },
  { id: 24, term: "Data Vault 2.0", category: "Modeling & SQL", summary: "Insert-only modeling pattern of Hubs, Links, and Satellites engineered for auditability and source agility." },
  { id: 25, term: "SCD Type 2", category: "Modeling & SQL", summary: "Slowly Changing Dimension tracking full historical attribute changes via effective start/end timestamps." },
  { id: 26, term: "Idempotent MERGE", category: "Modeling & SQL", summary: "Upsert operation producing identical final table state regardless of how many times a batch is replayed." },
  { id: 27, term: "Window Function", category: "Modeling & SQL", summary: "SQL calculation (`OVER (PARTITION BY ... ORDER BY ...)`) computing ranks or running totals without collapsing rows." },
  { id: 28, term: "Sargable Predicate", category: "Modeling & SQL", summary: "Filter expression allowing index or Parquet min/max pruning instead of wrapping columns in functions." },
  { id: 29, term: "Change Data Capture (CDC)", category: "Streaming & Orchestration", summary: "Streaming database inserts, updates, and deletes from WAL/binlog via Debezium or cloud mirroring." },
  { id: 30, term: "Watermark (Streaming)", category: "Streaming & Orchestration", summary: "Event-time threshold defining how long a streaming engine waits for late-arriving records before closing state." },
  { id: 31, term: "Exactly-Once Semantics", category: "Streaming & Orchestration", summary: "End-to-end guarantee via offset checkpoints + idempotent sinks so retries never duplicate records." },
  { id: 32, term: "Dead Letter Queue (DLQ)", category: "Streaming & Orchestration", summary: "Quarantine topic or table isolating malformed or schema-violating events without halting the pipeline." },
  { id: 33, term: "Auto Loader", category: "Streaming & Orchestration", summary: "Databricks `cloudFiles` incremental ingestion tracking arrived S3/ADLS files scalably via RocksDB state." },
  { id: 34, term: "Lakeflow Declarative Pipelines", category: "Streaming & Orchestration", summary: "Declarative SQL/Python pipeline engine (formerly DLT) managing DAG dependencies, expectations, and retries." },
  { id: 35, term: "Dynamic Tables", category: "Streaming & Orchestration", summary: "Snowflake declarative SQL tables that refresh incrementally to satisfy a configured `TARGET_LAG` SLA." },
  { id: 36, term: "Unity Catalog", category: "Governance & AI", summary: "Centralized lakehouse metadata layer providing 3-level namespaces, lineage, RBAC, and row/column masking." },
  { id: 37, term: "RLS / CLS / OLS", category: "Governance & AI", summary: "Row-Level, Column-Level, and Object-Level Security enforcing fine-grained access control at query time." },
  { id: 38, term: "Data Contract", category: "Governance & AI", summary: "Versioned producer-consumer agreement enforcing schema types, nullability, SLAs, and freshness gates." },
  { id: 39, term: "Hybrid RAG & RRF", category: "Governance & AI", summary: "Combining lexical BM25 and dense vector search via Reciprocal Rank Fusion before LLM synthesis." },
  { id: 40, term: "Population Stability Index (PSI)", category: "Governance & AI", summary: "Statistical drift metric comparing production feature distributions against training baselines (0.10–0.20 moderate watch; >= 0.20 significant drift/retrain)." },
];

const TERM_CATEGORIES: Array<"All" | TermCategory> = [
  "All",
  "Storage & Formats",
  "Compute & Engines",
  "Modeling & SQL",
  "Streaming & Orchestration",
  "Governance & AI",
];

export function PlatformAndTermsMatrix() {
  const [tab, setTab] = useState<MatrixTab>("platforms");
  const [termQuery, setTermQuery] = useState("");
  const [termCategory, setTermCategory] = useState<"All" | TermCategory>("All");

  const filteredTerms = useMemo(() => {
    const q = termQuery.trim().toLowerCase();
    return DATA_TERMS.filter((t) => {
      if (termCategory !== "All" && t.category !== termCategory) return false;
      if (!q) return true;
      return `${t.term} ${t.category} ${t.summary}`.toLowerCase().includes(q);
    });
  }, [termQuery, termCategory]);

  return (
    <section
      aria-labelledby="platform-terms-heading"
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4 min-w-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
          <h2 id="platform-terms-heading" className="text-base sm:text-lg font-bold text-balance">
            Platform Comparison, Modeling / OLAP &amp; 40 Data Engineering Terms
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
          Multi-Engine · Modeling · Glossary
        </span>
      </div>

      <div role="tablist" aria-label="Comparison matrix tabs" className="flex flex-wrap gap-1.5">
        {[
          { id: "platforms" as const, label: "Databricks vs Snowflake vs Fabric", icon: Layers },
          { id: "modeling-olap" as const, label: "OBT / Star / Vault + ClickHouse / DuckDB / Trino", icon: Database },
          { id: "terms" as const, label: "40 Data Engineering Terms", icon: BookOpen },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                active
                  ? "bg-sky-700 text-white border-sky-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)] e-ink:underline"
                  : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Databricks vs Snowflake vs Fabric */}
      {tab === "platforms" && (
        <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                <th className="p-3 font-semibold">Capability</th>
                <th className="p-3 font-semibold">Databricks</th>
                <th className="p-3 font-semibold">Snowflake</th>
                <th className="p-3 font-semibold">Microsoft Fabric</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {PLATFORM_MATRIX.map((row) => (
                <tr key={row.dimension} className="align-top">
                  <td className="p-3 font-semibold whitespace-nowrap">{row.dimension}</td>
                  <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{row.databricks}</td>
                  <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{row.snowflake}</td>
                  <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{row.fabric}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: OBT vs Star Schema vs Data Vault 2.0 + ClickHouse vs DuckDB vs Trino */}
      {tab === "modeling-olap" && (
        <div className="space-y-5">
          <div className="space-y-2">
            <h3 className="text-sm font-bold">OBT vs. Star Schema vs. Data Vault 2.0</h3>
            <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                    <th className="p-3 font-semibold">Pattern</th>
                    <th className="p-3 font-semibold">Storage Amplification</th>
                    <th className="p-3 font-semibold">Join Cost</th>
                    <th className="p-3 font-semibold">Schema Evolution</th>
                    <th className="p-3 font-semibold">Governance &amp; Sweet Spot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {MODELING_MATRIX.map((m) => (
                    <tr key={m.pattern} className="align-top">
                      <td className="p-3 font-semibold whitespace-nowrap">{m.pattern}</td>
                      <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{m.storageAmp}</td>
                      <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{m.joinCost}</td>
                      <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{m.schemaEvolution}</td>
                      <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{m.governance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold">ClickHouse vs. DuckDB vs. Trino OLAP Internals</h3>
            <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                    <th className="p-3 font-semibold">Engine</th>
                    <th className="p-3 font-semibold">Storage &amp; Index Architecture</th>
                    <th className="p-3 font-semibold">Materialization &amp; Execution</th>
                    <th className="p-3 font-semibold">Join Scaling</th>
                    <th className="p-3 font-semibold">Primary Sweet Spot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {OLAP_COMPARISON.map((o) => (
                    <tr key={o.engine} className="align-top">
                      <td className="p-3 font-semibold whitespace-nowrap">{o.engine}</td>
                      <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{o.storageIndex}</td>
                      <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{o.materialization}</td>
                      <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{o.joinScale}</td>
                      <td className="p-3 text-[var(--muted-foreground)] leading-relaxed">{o.sweetSpot}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: 40 Data Engineering Terms */}
      {tab === "terms" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" aria-hidden="true" />
              <input
                type="search"
                value={termQuery}
                onChange={(e) => setTermQuery(e.target.value)}
                placeholder="Search 40 DE terms..."
                aria-label="Search 40 Data Engineering Terms"
                className="pl-8 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)] w-56 focus:outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TERM_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTermCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                    termCategory === cat
                      ? "bg-indigo-700 text-white border-indigo-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)]"
                      : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
            Showing {filteredTerms.length} of {DATA_TERMS.length} terms
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            {filteredTerms.map((t) => (
              <div
                key={t.id}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-1 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold [overflow-wrap:anywhere]">
                    #{t.id} · {t.term}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border)] text-[var(--muted-foreground)]">
                    {t.category}
                  </span>
                </div>
                <p className="text-[var(--muted-foreground)] leading-relaxed text-pretty">{t.summary}</p>
              </div>
            ))}
          </div>

          {filteredTerms.length === 0 && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-6 text-center text-xs text-[var(--muted-foreground)]">
              No terms match your current search/category filter.
            </div>
          )}
        </div>
      )}
    </section>
  );
}
