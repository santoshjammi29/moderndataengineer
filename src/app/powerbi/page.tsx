import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { PowerBiCardinalityEstimator } from "@/components/calculators/powerbi-cardinality-estimator";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Power BI, DAX & Semantic Layer Optimization Hub",
  description:
    "PL-300 & DP-600 aligned Power BI mastery: VertiPaq compression, DAX row vs filter context, aggregation tables, Direct Lake, and grain safety.",
  path: "/powerbi",
  ogImage: "/icon-512.png",
});

const PAT = /\b(power bi|dax|semantic model|directquery|import mode|vertipaq|direct lake|aggregation|metric view)\b/i;

export default function PowerBiPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Power BI Hub...</div>}>
      <TopicHubClient
        badgeLabel="Power BI · PL-300"
        badgeClass="bg-amber-700 text-white"
        stackLabel="DAX · VertiPaq · Aggregations · Direct Lake · RLS"
        title="Power BI & Semantic BI Engineering"
        subtitle="Sub-second executive analytics through VertiPaq memory modeling, clean DAX filter context, exact-grain measures, and Direct Lake hygiene."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference"
        githubLabel="Open BI & Fabric Track"
        secondaryHref="/fabric"
        secondaryLabel="Fabric Hub"
        kpis={[
          { label: "Power BI Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "4" },
          { label: "Chronicle", value: "#05 Power BI" },
          { label: "Certifications", value: "PL-300 · DP-600" },
        ]}
        pillarsHeading="Core Power BI Pillars"
        pillars={[
          { title: "1. Star Schema Only", detail: "Avoid bidirectional relationships and flat wide tables; push joins upstream into Gold marts." },
          { title: "2. VertiPaq Cardinality Diet", detail: "Drop unused high-cardinality GUIDs/timestamps and split datetime columns to shrink RAM 5–10×." },
          { title: "3. DAX Context Clarity", detail: "Master row context vs filter context and understand exact CALCULATE transition semantics." },
          { title: "4. Aggregation Tables", detail: "Serve summary visuals from in-memory agg tables while falling back seamlessly for detail drill." },
          { title: "5. Direct Lake Guardrails", detail: "Monitor row-group counts and avoid unsupported calculated columns that trigger DirectQuery fallback." },
          { title: "6. Exact-Grain Measures", detail: "Never sum header-level fees across line-item joins; aggregate at the declared business grain." },
        ]}
        snippets={[
          {
            title: "Safe Order-Grain Fee Measure (DAX)",
            language: "dax",
            note: "Prevents double-counting order fees when joined to order lines.",
            code: "Total Shipping Fee :=\nSUMX(\n    VALUES(FactOrderLines[OrderID]),\n    CALCULATE(MAX(FactOrders[ShippingFee]))\n)",
          },
          {
            title: "Zero-Division-Safe Margin %",
            language: "dax",
            note: "Always use DIVIDE() instead of the / operator.",
            code: "Gross Margin % :=\nDIVIDE(\n    [Total Revenue] - [Total Cost],\n    [Total Revenue],\n    0\n)",
          },
        ]}
        whiteboards={[
          { id: "powerbi_dax_engine_context", title: "Power BI DAX Engine & Context", note: "Formula Engine, Storage Engine, and CALCULATE context." },
          { id: "powerbi_direct_lake_vertipaq", title: "Direct Lake & VertiPaq Internals", note: "Columnar encoding, framing, and fallback behavior." },
          { id: "powerbi_direct_lake_vertipaq_architecture", title: "Power BI Direct Lake & VertiPaq Architecture", note: "Row-group guardrails, framing, and fallback prevention." },
          { id: "fabric_onelake_direct_lake_architecture", title: "Fabric OneLake to Power BI", note: "Zero-copy Delta Parquet serving executive semantic models." },
        ]}
        resources={[
          { kind: "Hands-On Lab", label: "PBIP & TMDL Semantic Model Lab", href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference/labs/powerbi_pbip_tmdl" },
          { kind: "Hands-On Lab", label: "VertiPaq & DAX Grain Lab", href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference/labs/powerbi_vertipaq_dax_lab" },
          { kind: "Official Docs", label: "Power BI Documentation", href: "https://learn.microsoft.com/en-us/power-bi/" },
          { kind: "Reference", label: "DAX Guide (dax.guide)", href: "https://dax.guide/" },
          { kind: "Performance", label: "Power BI Optimization Guide", href: "https://learn.microsoft.com/en-us/power-bi/guidance/power-bi-optimization" },
          { kind: "Case Study", label: "Fixing an Inflated Sales Metric (docs/06.md)", href: "https://github.com/santoshjammi29/SantoshJammiProfile/blob/main/docs/06.md" },
        ]}
        conceptsHeading="Power BI & DAX Concepts"
        items={items}
        interactiveSlot={<PowerBiCardinalityEstimator />}
      />
    </Suspense>
  );
}
