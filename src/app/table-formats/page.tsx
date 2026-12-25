import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { PlatformAndTermsMatrix } from "@/components/comparisons/platform-and-terms-matrix";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Delta Lake, Apache Iceberg & Open Table Formats Hub",
  description:
    "Deep dive into Delta Lake 3.2, Apache Iceberg, Hudi, UniForm, OBT vs Star Schema vs Data Vault 2.0, ClickHouse vs DuckDB vs Trino, and 40 Data Engineering terms.",
  path: "/table-formats",
  ogImage: "/icon-512.png",
});

const PAT = /\b(delta lake|iceberg|hudi|uniform|liquid clustering|z-order|deletion vector|cdf|change data feed|time travel|parquet|open table format|compaction|vacuum|obt|one big table|star schema|data vault|clickhouse|mergetree|duckdb|trino)\b/i;

export default function TableFormatsPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Table Formats Hub...</div>}>
      <TopicHubClient
        badgeLabel="Open Table Formats"
        badgeClass="bg-sky-700 text-white"
        stackLabel="Delta 3.2 · Iceberg · Hudi · UniForm · Parquet"
        title="Delta Lake, Iceberg & Open Table Formats"
        subtitle="ACID transaction logs, Liquid Clustering vs Z-Order, Deletion Vectors, Change Data Feed, and cross-engine interoperability."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design"
        githubLabel="Open System Design Track"
        secondaryHref="/architecture"
        secondaryLabel="Architecture Hub"
        kpis={[
          { label: "Format Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "6" },
          { label: "Dedicated PDF", value: "1 Guide" },
          { label: "Databricks Tests", value: "36" },
        ]}
        pillarsHeading="Core Storage Format Pillars"
        pillars={[
          { title: "1. ACID Transaction Logs", detail: "Atomic JSON/Avro commits isolate concurrent writers and enable snapshot time travel." },
          { title: "2. Liquid Clustering", detail: "Incremental, skew-resistant clustering replacing rigid Hive partitioning and expensive Z-Order rewrites." },
          { title: "3. Deletion Vectors (MoR)", detail: "Mark deleted rows in lightweight bitmaps to eliminate write amplification during MERGE/DELETE." },
          { title: "4. Change Data Feed (CDF)", detail: "Stream row-level inserts, updates, and deletes to downstream Silver/Gold and RAG vector indexes." },
          { title: "5. UniForm Interoperability", detail: "Expose a single Parquet dataset simultaneously as Delta Lake and Apache Iceberg metadata." },
          { title: "6. Compaction & Vacuum Hygiene", detail: "Prevent small-file explosion and balance retention windows against storage FinOps." },
        ]}
        whiteboards={[
          { id: "delta_lake_mechanism", title: "Delta Lake Transaction Mechanism", note: "Log commits, checkpoints, and optimistic concurrency." },
          { id: "delta_lake_vs_iceberg_architecture", title: "Delta Lake vs Apache Iceberg", note: "Metadata trees, catalogs, and ecosystem trade-offs." },
          { id: "delta_liquid_clustering_vs_zorder", title: "Liquid Clustering vs Z-Order", note: "Incremental compaction and data skipping." },
          { id: "snowflake-snowpipe-dynamic-tables-iceberg", title: "Snowflake Ingestion, Dynamic Tables & Iceberg", note: "Snowflake-managed vs external Apache Iceberg & Polaris open catalog." },
          { id: "adls-gen2-hns-storage-architecture", title: "ADLS Gen2 HNS Storage Architecture", note: "Atomic O(1) directory renames, POSIX ACLs, and lifecycle tiering for lakehouse commits." },
          { id: "oltp-vs-edw-lake-lakehouse-architecture", title: "OLTP vs. EDW vs. Data Lake vs. Lakehouse", note: "Storage layouts, ACID transaction logs, and open multi-engine convergence." },
        ]}
        conceptsHeading="Table Format Concepts"
        items={items}
        interactiveSlot={<PlatformAndTermsMatrix />}
      />
    </Suspense>
  );
}
