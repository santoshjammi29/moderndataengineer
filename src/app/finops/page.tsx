import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { FinOpsCalculator } from "@/components/calculators/finops-calculator";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "FinOps & Lakehouse Cost Engineering Hub",
  description:
    "Unit-cost engineering, Databricks DBU & Photon break-even math, Microsoft Fabric CU smoothing, cluster sizing waves, and cost playbooks.",
  path: "/finops",
  ogImage: "/icon-512.png",
});

const PAT = /\b(finops|cost|dbu|spot instance|autoscal|photon cost|pricing|billing|system table|chargeback|cluster siz|break-even|capacity unit)\b/i;

export default function FinopsPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading FinOps Hub...</div>}>
      <TopicHubClient
        badgeLabel="FinOps & Cost Engineering"
        badgeClass="bg-emerald-700 text-white"
        stackLabel="DBU · Photon Break-Even · Fabric CU · System Tables"
        title="FinOps & Lakehouse Cost Engineering"
        subtitle="Measure cost per reconciled delivery instead of hourly VM rate. Optimize Databricks DBUs, Photon ROI, Spot fleets, and Fabric Capacity Units."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/heavy-spark"
        githubLabel="Open Sizing Calculator"
        secondaryHref="/spark-engine"
        secondaryLabel="Spark Engine Hub"
        kpis={[
          { label: "FinOps Concepts", value: String(items.length) },
          { label: "Cost Playbooks", value: "15" },
          { label: "Whiteboards", value: "5" },
          { label: "Case Study", value: "docs/08.md" },
        ]}
        pillarsHeading="Core FinOps Pillars"
        pillars={[
          { title: "1. Unit Cost per Delivery", detail: "Divide total billed cost (including failed retries) by reconciled SLA deliveries." },
          { title: "2. Photon Break-Even Math", detail: "Benchmark Photon on wide scans/joins/aggs; disable it on Python UDF-bound jobs where JVM wins." },
          { title: "3. Job vs All-Purpose Clusters", detail: "Never run scheduled production pipelines on expensive interactive all-purpose compute." },
          { title: "4. Spot with On-Demand Driver", detail: "Keep the driver on-demand and use spot workers with fallback to slash compute bills 40–60%." },
          { title: "5. System Tables Chargeback", detail: "Attribute DBUs, serverless SQL, and storage by team/domain tag using system.billing.usage." },
          { title: "6. Storage Lifecycle Hygiene", detail: "Combine compaction, VACUUM retention bounds, and cold-tier policies to eliminate hidden egress." },
        ]}
        snippets={[
          {
            title: "Databricks 30-Day Cost Attribution Query",
            language: "sql",
            note: "Attribute DBU consumption by workspace, SKU, and custom_tags.team.",
            code: "SELECT\n  custom_tags['team'] AS team,\n  sku_name,\n  ROUND(SUM(usage_quantity), 2) AS total_dbus\nFROM system.billing.usage\nWHERE usage_date >= current_date() - INTERVAL 30 DAYS\nGROUP BY ALL\nORDER BY total_dbus DESC;",
          },
          {
            title: "Effective Unit Cost Formula",
            language: "python",
            note: "Always include failed run spend in unit economics.",
            code: "def unit_cost(runs: list[tuple[float, bool]]) -> float:\n    total_spend = sum(cost for cost, _ in runs)\n    succeeded = sum(1 for _, ok in runs if ok)\n    return round(total_spend / succeeded, 4)",
          },
        ]}
        whiteboards={[
          { id: "databricks_compute_cost_photon_matrix", title: "Databricks Compute & Photon Cost Matrix", note: "Interactive vs Job vs Serverless vs Photon trade-offs." },
          { id: "lakehouse_finops_cost_optimization", title: "Lakehouse FinOps Cost Optimization", note: "Storage, compute, tagging, and unit-cost governance." },
          { id: "spark_cluster_sizing_waves_math", title: "Spark Cluster Sizing & Waves Math", note: "Core-to-partition alignment to avoid idle tail waves." },
          { id: "snowflake-architecture-virtual-warehouses", title: "Snowflake Virtual Warehouses & Caching FinOps", note: "XS–6XL per-sec billing, AUTO_SUSPEND, and 24h Result Cache." },
          { id: "snowflake-snowpark-finops-governance", title: "Snowflake Resource Monitors & ACCOUNT_USAGE", note: "NOTIFY/SUSPEND credit guardrails and 365-day metering telemetry." },
        ]}
        resources={[
          { kind: "Official Docs", label: "Databricks System Tables Billing", href: "https://docs.databricks.com/en/admin/system-tables/billing.html" },
          { kind: "Official Docs", label: "Photon Engine Architecture", href: "https://docs.databricks.com/en/compute/photon.html" },
          { kind: "Framework", label: "FinOps Foundation Framework", href: "https://www.finops.org/framework/" },
          { kind: "Case Study", label: "Pricing a Successful Delivery (docs/08.md)", href: "https://github.com/santoshjammi29/SantoshJammiProfile/blob/main/docs/08.md" },
        ]}
        conceptsHeading="FinOps Concepts"
        items={items}
        interactiveSlot={<FinOpsCalculator />}
      />
    </Suspense>
  );
}
