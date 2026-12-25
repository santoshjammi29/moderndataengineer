"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Cloud, Code2, Copy, ExternalLink, Layers } from "lucide-react";

type MatrixTab = "matrix" | "snowpark" | "cloud-bridge";

interface ComparisonRow {
  dimension: string;
  snowflake: string;
  databricks: string;
  finopsNote: string;
}

const SNOWFLAKE_VS_LAKEFLOW: ComparisonRow[] = [
  {
    dimension: "File & Event Ingestion",
    snowflake: "Snowpipe (SQS/Event Grid auto-ingest) & Snowpipe Streaming (low-latency row-set SDK)",
    databricks: "Auto Loader (cloudFiles RocksDB state) & Zerobus / Kafka Structured Streaming",
    finopsNote: "Snowpipe Streaming bills per client throughput/compute; Auto Loader avoids S3 LIST storms.",
  },
  {
    dimension: "Declarative Pipeline Engine",
    snowflake: "Dynamic Tables (TARGET_LAG = '5 minutes', automated incremental refresh DAG)",
    databricks: "Lakeflow Declarative Pipelines (SDP / DLT) streaming tables & materialized views",
    finopsNote: "Avoid non-deterministic functions in Dynamic Tables to prevent silent FULL refresh fallback.",
  },
  {
    dimension: "Open Table & Catalog Format",
    snowflake: "Apache Iceberg Tables (Snowflake-managed or external via Open Catalog / Polaris)",
    databricks: "Delta Lake 3.2 + UniForm (Iceberg metadata) governed by Unity Catalog",
    finopsNote: "External Iceberg/UniForm eliminates proprietary storage lock-in across engines.",
  },
  {
    dimension: "Compute Elasticity & Scaling",
    snowflake: "Virtual Warehouses (XS–6XL), per-second billing (60s min), multi-cluster STANDARD/ECONOMY",
    databricks: "Serverless SQL / Jobs + Photon vectorized engine, auto-scaling Spot/On-Demand clusters",
    finopsNote: "Set AUTO_SUSPEND = 60 on Snowflake and Spot workers + Photon benchmark on Databricks.",
  },
  {
    dimension: "Governance & Row/Col Security",
    snowflake: "Snowflake Horizon (RBAC, Masking Policies, Row Access Policies, Object Tagging)",
    databricks: "Unity Catalog 3-level namespace (catalog.schema.table), ABAC/RLS/CLS, column lineage",
    finopsNote: "Enforce tag-based chargeback (QUERY_HISTORY vs system.billing.usage).",
  },
];

const SNOWPARK_CODE = `from snowflake.snowpark import Window
import snowflake.snowpark.functions as F

def deduplicate_orders(session):
    raw_df = session.table("RAW.ORDERS_STREAM")
    win = Window.partition_by("ORDER_ID").order_by(
        F.col("EVENT_TS").desc(),
        F.col("INGEST_SEQ").desc(),
    )
    return (
        raw_df
        .with_column("rn", F.row_number().over(win))
        .filter(F.col("rn") == 1)
        .drop("rn")
    )`;

const DYNAMIC_TABLE_SQL = `CREATE OR REPLACE DYNAMIC TABLE SILVER.ORDERS_CLEAN
  TARGET_LAG = '5 minutes'
  WAREHOUSE = TRANSFORM_M_WH
  REFRESH_MODE = INCREMENTAL
AS
SELECT
  order_id,
  customer_id,
  amount_usd,
  event_ts
FROM RAW.ORDERS_STREAM
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY order_id
  ORDER BY event_ts DESC
) = 1;`;

const DBT_INCREMENTAL_SQL = `{{ config(
    materialized='incremental',
    unique_key='order_id',
    incremental_strategy='merge',
    cluster_by=['to_date(event_ts)'],
    snowflake_warehouse='TRANSFORM_M_WH'
) }}
SELECT order_id, customer_id, amount_usd, event_ts
FROM {{ source('raw', 'orders_stream') }}
{% if is_incremental() %}
  WHERE event_ts >= DATEADD('hour', -2, (SELECT MAX(event_ts) FROM {{ this }}))
{% endif %}`;

export function SnowflakeLakeflowMatrix() {
  const [activeTab, setActiveTab] = useState<MatrixTab>("matrix");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-[var(--primary)] shrink-0" aria-hidden="true" />
          <h2 className="text-base sm:text-lg font-bold text-balance [overflow-wrap:anywhere]">
            Snowflake · Lakeflow · AWS &amp; GCP Multi-Cloud Parity Matrix
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] shrink-0">
          DEA-C01 · SnowPro · BigQuery
        </span>
      </div>

      {/* Tab Strip */}
      <div
        role="tablist"
        aria-label="Snowflake and Multi-Cloud Views"
        className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-3"
      >
        {[
          { id: "matrix" as const, label: "Snowpipe & Dynamic Tables vs. Lakeflow" },
          { id: "snowpark" as const, label: "Snowpark Python + dbt-Snowflake Lab" },
          { id: "cloud-bridge" as const, label: "AWS (DEA-C01) & GCP Parity Bridge" },
        ].map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                selected
                  ? "bg-sky-700 text-white border-sky-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)] e-ink:font-bold"
                  : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Comparison Matrix */}
      {activeTab === "matrix" && (
        <div role="tabpanel" className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                <th className="py-2 pr-3 font-semibold">Capability</th>
                <th className="py-2 px-3 font-semibold">Snowflake Architecture</th>
                <th className="py-2 px-3 font-semibold">Databricks Lakeflow</th>
                <th className="py-2 pl-3 font-semibold">FinOps &amp; Design Guardrail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {SNOWFLAKE_VS_LAKEFLOW.map((row) => (
                <tr key={row.dimension} className="align-top">
                  <td className="py-2.5 pr-3 font-semibold text-[var(--foreground)] min-w-[140px]">
                    {row.dimension}
                  </td>
                  <td className="py-2.5 px-3 text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">
                    {row.snowflake}
                  </td>
                  <td className="py-2.5 px-3 text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">
                    {row.databricks}
                  </td>
                  <td className="py-2.5 pl-3 text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">
                    {row.finopsNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Snowpark + dbt-Snowflake Lab */}
      {activeTab === "snowpark" && (
        <div role="tabpanel" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-[var(--muted-foreground)] text-pretty min-w-0 [overflow-wrap:anywhere]">
              Combine <strong className="text-[var(--foreground)]">Snowpark Python</strong> deterministic window deduplication,{" "}
              <strong className="text-[var(--foreground)]">Dynamic Tables</strong> incremental lag targets, and{" "}
              <strong className="text-[var(--foreground)]">dbt-Snowflake</strong> clustering contracts.
            </p>
            <a
              href="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/snowflake/labs/snowpark_dbt_lab"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:opacity-90 transition e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)] shrink-0"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              Open Runnable Snowpark Lab
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {[
              { key: "snowpark", title: "1. Snowpark Python Dedupe", lang: "python", code: SNOWPARK_CODE },
              { key: "dyn", title: "2. Incremental Dynamic Table", lang: "sql", code: DYNAMIC_TABLE_SQL },
              { key: "dbt", title: "3. dbt-Snowflake Merge Model", lang: "sql", code: DBT_INCREMENTAL_SQL },
            ].map((item) => (
              <div
                key={item.key}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-2 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold [overflow-wrap:anywhere]">{item.title}</span>
                  <button
                    type="button"
                    onClick={() => copyText(item.key, item.code)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--card)] text-[11px] font-medium hover:border-[var(--primary)] transition shrink-0"
                  >
                    {copiedKey === item.key ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" /> {item.lang}
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[11px] font-mono overflow-x-auto leading-relaxed">
                  <code>{item.code}</code>
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: AWS (DEA-C01) & GCP Parity Bridge */}
      {activeTab === "cloud-bridge" && (
        <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-sm">
                <Cloud className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                AWS Data Engineering (DEA-C01)
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
                50-Question Drill
              </span>
            </div>
            <ul className="space-y-1.5 text-[var(--muted-foreground)] leading-relaxed list-disc pl-4">
              <li>
                <strong className="text-[var(--foreground)]">S3 + Glue + Athena vs. Unity Catalog:</strong>{" "}
                Partition projection, S3 Intelligent-Tiering, IAM/Lake Formation fine-grained access.
              </li>
              <li>
                <strong className="text-[var(--foreground)]">Kinesis + Step Functions + Lambda:</strong>{" "}
                Shard throughput (1 MB/s in, 2 MB/s out), enhanced fan-out, Standard vs Express workflows, DLQs.
              </li>
              <li>
                <strong className="text-[var(--foreground)]">DEA-C01 Domains:</strong>{" "}
                Ingestion &amp; Transformation (34%), Data Store Mgmt (26%), Operations (22%), Security (18%).
              </li>
            </ul>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/aws-reference"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] transition text-[11px] font-medium"
              >
                AWS Reference Track <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <Link
                href="/qa-prep"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] transition text-[11px] font-medium"
              >
                Practice Q&amp;A Prep <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-sm">
                <Cloud className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                GCP Lakehouse &amp; Streaming Parity
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
                BigQuery · Beam
              </span>
            </div>
            <ul className="space-y-1.5 text-[var(--muted-foreground)] leading-relaxed list-disc pl-4">
              <li>
                <strong className="text-[var(--foreground)]">BigQuery FinOps &amp; Storage Write API:</strong>{" "}
                On-demand ($6.25/TiB scanned) vs Editions autoscaling slots, physical vs logical storage, exactly-once committed streams.
              </li>
              <li>
                <strong className="text-[var(--foreground)]">Pub/Sub + Dataflow (Apache Beam):</strong>{" "}
                Ordering keys, DLQ topics, event-time watermarks &amp; triggers mapped directly to Kafka + Flink.
              </li>
              <li>
                <strong className="text-[var(--foreground)]">Cloud Composer 2/3:</strong>{" "}
                Managed Airflow on GKE with deferrable operators, Workload Identity, and worker autoscaling.
              </li>
            </ul>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/gcp-reference"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] transition text-[11px] font-medium"
              >
                GCP Reference Track <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <Link
                href="/streaming"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] transition text-[11px] font-medium"
              >
                Streaming Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
