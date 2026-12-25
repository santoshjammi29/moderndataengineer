import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { SnowflakeWarehouseCalculator } from "@/components/calculators/snowflake-warehouse-calculator";
import { SnowflakeLakeflowMatrix } from "@/components/snowflake/snowflake-lakeflow-matrix";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Snowflake & Multi-Cloud Data Engineering Hub",
  description:
    "Snowflake Virtual Warehouse FinOps, Snowpipe Streaming, Dynamic Tables, Snowpark + dbt, Apache Iceberg / Polaris, and AWS (DEA-C01) & GCP parity.",
  path: "/snowflake",
  ogImage: "/icon-512.png",
});

const PAT =
  /\b(snowflake|snowpipe|snowpark|dynamic table|virtual warehouse|iceberg|polaris|aws glue|athena|kinesis|step functions|dea-c01|bigquery|dataflow|pub\/sub|cloud composer|aws|gcp)\b/i;

export default function SnowflakePage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );

  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Snowflake &amp; Multi-Cloud Hub...</div>}>
      <TopicHubClient
        slug="snowflake"
        badgeLabel="Snowflake · Multi-Cloud"
        badgeClass="bg-sky-700 text-white"
        stackLabel="Virtual Warehouses · Snowpipe · Dynamic Tables · AWS · GCP"
        title="Snowflake & Multi-Cloud Data Engineering"
        subtitle="Master Snowflake Virtual Warehouse FinOps, Snowpipe Streaming, Dynamic Tables vs. Databricks Lakeflow, Snowpark + dbt contracts, and cloud parity across AWS (DEA-C01) and GCP."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/snowflake"
        githubLabel="Open Snowflake Track"
        secondaryHref="/databricks"
        secondaryLabel="Databricks Hub"
        kpis={[
          { label: "Multi-Cloud Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "6" },
          { label: "Cloud Platforms", value: "Snowflake · AWS · GCP" },
          { label: "Exam Alignment", value: "DEA-C01 · SnowPro" },
        ]}
        pillarsHeading="Core Multi-Cloud Pillars"
        pillars={[
          {
            title: "1. Virtual Warehouse FinOps",
            detail: "Right-size XS–4XL compute, enforce AUTO_SUSPEND = 60, and govern multi-cluster ECONOMY vs STANDARD scaling.",
          },
          {
            title: "2. Snowpipe & Dynamic Tables",
            detail: "Stream micro-batches via Snowpipe Streaming and chain declarative Dynamic Tables with TARGET_LAG incremental refreshes.",
          },
          {
            title: "3. Snowpark & dbt Contracts",
            detail: "Run deterministic deduplication in Snowpark Python and enforce clustered incremental MERGE models in dbt-Snowflake.",
          },
          {
            title: "4. Open Iceberg & Polaris",
            detail: "Decouple compute from storage using Apache Iceberg tables and Polaris / Horizon open catalog interoperability.",
          },
          {
            title: "5. AWS Lakehouse & Streaming",
            detail: "Map S3, Glue, Athena, Kinesis, Step Functions, and Lambda patterns to DEA-C01 exam domains and Unity Catalog.",
          },
          {
            title: "6. GCP BigQuery & Dataflow",
            detail: "Balance BigQuery on-demand vs slot reservations, Storage Write API exactly-once streams, Pub/Sub, and Apache Beam.",
          },
        ]}
        snippets={[
          {
            title: "Snowflake Dynamic Table with Incremental Refresh & Clustering",
            language: "sql",
            note: "Avoid volatile functions like CURRENT_TIMESTAMP() so Snowflake stays in INCREMENTAL mode.",
            code: "CREATE OR REPLACE DYNAMIC TABLE SILVER.ORDERS_CLEAN\n  TARGET_LAG = '5 minutes'\n  WAREHOUSE = TRANSFORM_M_WH\n  REFRESH_MODE = INCREMENTAL\nAS\nSELECT order_id, customer_id, amount_usd, event_ts\nFROM RAW.ORDERS_STREAM\nQUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY event_ts DESC) = 1;",
          },
          {
            title: "Warehouse Auto-Suspend & Resource Monitor Guardrail",
            language: "sql",
            note: "60s auto-suspend prevents idle wakeups from burning full 10-minute credit blocks.",
            code: "ALTER WAREHOUSE TRANSFORM_M_WH SET\n  AUTO_SUSPEND = 60\n  AUTO_RESUME = TRUE\n  MIN_CLUSTER_COUNT = 1\n  MAX_CLUSTER_COUNT = 3\n  SCALING_POLICY = 'ECONOMY';",
          },
        ]}
        runbooks={[
          {
            symptom: "Warehouse queries queue or spill heavily to remote storage",
            check: "Inspect QUERY_HISTORY bytes_spilled_to_remote_storage and queued_overload_time by warehouse size.",
            fix: "Scale warehouse size up 1 tier for memory-bound joins/sorts, or enable multi-cluster scaling for high concurrency.",
          },
          {
            symptom: "Dynamic Table falls back from INCREMENTAL to FULL refresh",
            check: "Query INFORMATION_SCHEMA.DYNAMIC_TABLE_REFRESH_HISTORY for refresh_mode_reason.",
            fix: "Remove unsupported non-deterministic expressions, outer joins on unclustered streams, or window patterns blocking incremental diff.",
          },
          {
            symptom: "Unexpected Snowflake / BigQuery monthly credit or scan spike",
            check: "Audit WAREHOUSE_METERING_HISTORY idle share and BigQuery INFORMATION_SCHEMA.JOBS_BY_PROJECT total_bytes_billed.",
            fix: "Lower AUTO_SUSPEND to 60s, enforce cluster keys / partition filters, and attach Resource Monitors with hard suspend triggers.",
          },
        ]}
        whiteboards={[
          {
            id: "snowflake-architecture-virtual-warehouses",
            title: "Snowflake Architecture: Storage, Compute & Caching",
            note: "Decoupled 3-layer design, 50–500 MB micro-partitions, and multi-cluster autoscaling.",
          },
          {
            id: "snowflake-snowpipe-dynamic-tables-iceberg",
            title: "Snowflake Ingestion, Dynamic Tables & Iceberg",
            note: "Snowpipe vs Streaming, declarative TARGET_LAG, Time Travel (90d), and Fail-Safe (7d).",
          },
          {
            id: "snowflake-snowpark-finops-governance",
            title: "Snowflake Snowpark, Horizon Governance & FinOps",
            note: "Python pushdown sandbox, dynamic masking/row policies, Resource Monitors, and ACCOUNT_USAGE.",
          },
          {
            id: "open-table-formats-lakehouse",
            title: "Open Table Formats & Lakehouse Architecture",
            note: "Delta Lake, Apache Iceberg, and cross-engine catalog interoperability.",
          },
          {
            id: "lakehouse-finops-cost-optimization",
            title: "Lakehouse FinOps Cost Optimization",
            note: "Compute sizing, storage lifecycle, and workload unit economics.",
          },
          {
            id: "databricks-dabs-devops-pipeline",
            title: "CI/CD Promotion & Declarative Deployment",
            note: "Environment promotion patterns applicable across Databricks, dbt, and Snowflake.",
          },
        ]}
        resources={[
          {
            kind: "Handbook Track",
            label: "Snowflake FinOps & Snowpark Lab",
            href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/snowflake",
          },
          {
            kind: "Handbook Track",
            label: "AWS Reference & DEA-C01 50 Questions",
            href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/aws-reference",
          },
          {
            kind: "Handbook Track",
            label: "GCP BigQuery & Dataflow Reference",
            href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/gcp-reference",
          },
          {
            kind: "Official Docs",
            label: "Snowflake Dynamic Tables & Warehouses",
            href: "https://docs.snowflake.com/en/user-guide/dynamic-tables-about",
          },
        ]}
        conceptsHeading="Snowflake & Multi-Cloud Concepts"
        items={items}
        interactiveSlot={
          <>
            <SnowflakeWarehouseCalculator />
            <SnowflakeLakeflowMatrix />
          </>
        }
      />
    </Suspense>
  );
}
