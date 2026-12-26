import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { SqlSargabilityChecker } from "@/components/calculators/sql-sargability-checker";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Data Modeling, Kimball Star Schema & Data Vault 2.0 Hub",
  description:
    "Master dimensional modeling, grain discipline, SCD Type 2, Data Vault 2.0, and Medallion schema architecture.",
  path: "/data-modeling",
  ogImage: "/icon-512.png",
});

const PAT = /\b(star schema|snowflake schema|kimball|data vault|scd|slowly changing|fact table|dimension table|medallion|grain|normali[sz]ation)\b/i;

export default function DataModelingPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Data Modeling Hub...</div>}>
      <TopicHubClient
        badgeLabel="Data Modeling Track"
        badgeClass="bg-cyan-700 text-white"
        stackLabel="Kimball · Data Vault 2.0 · SCD Type 2 · Medallion"
        title="Data Modeling, Star Schema & Data Vault"
        subtitle="Exact-grain dimensional design, SCD history patterns, Hub-Link-Satellite modeling, and Medallion modeling discipline."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql"
        githubLabel="Open SQL & Modeling Track"
        secondaryHref="/sql"
        secondaryLabel="SQL Hub"
        kpis={[
          { label: "Modeling Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "4" },
          { label: "SQL Files", value: "117" },
          { label: "Case Study", value: "docs/06.md" },
        ]}
        pillarsHeading="Core Modeling Pillars"
        pillars={[
          { title: "1. Explicit Fact Grain", detail: "Declare one row per business event before writing a single join to prevent fan-out double counting." },
          { title: "2. Kimball Conformed Dimensions", detail: "Share dimension keys across fact tables so revenue, shipping, and finance reconcile cleanly." },
          { title: "3. SCD Type 2 History", detail: "Track effective intervals and current flags deterministically with ordered sequence tie-breakers." },
          { title: "4. Data Vault 2.0 Auditability", detail: "Separate business keys (Hubs), relationships (Links), and history (Satellites) for regulated lineage." },
          { title: "5. Medallion Progression", detail: "Immutable raw Bronze, conformed Silver, and business-grain Gold marts." },
          { title: "6. Semantic Grain Contracts", detail: "Aggregate every measure at its declared grain before BI or Direct Lake consumption." },
        ]}
        whiteboards={[
          { id: "kimball_dimensional_star_schema", title: "Kimball Dimensional Star Schema", note: "Fact grain, conformed dimensions, and surrogate keys." },
          { id: "data_vault_enterprise_architecture", title: "Data Vault 2.0 Architecture", note: "Hubs, Links, Satellites, and parallel ingestion." },
          { id: "scd_types_lakehouse", title: "SCD Types in the Lakehouse", note: "Type 1/2/3/4/6 trade-offs and MERGE patterns." },
          { id: "oltp-vs-edw-lake-lakehouse-architecture", title: "OLTP vs. EDW vs. Data Lake vs. Lakehouse", note: "3NF row-oriented OLTP vs columnar EDW vs open ACID Lakehouse modeling." },
        ]}
        conceptsHeading="Modeling Concepts"
        items={items}
        interactiveSlot={<SqlSargabilityChecker />}
      />
    </Suspense>
  );
}
