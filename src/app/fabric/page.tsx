import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { FabricCuEstimator } from "@/components/calculators/fabric-cu-estimator";
import { Dp700ExamMatrix } from "@/components/fabric/dp700-exam-matrix";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Microsoft Fabric, OneLake & DP-700 Hub",
  description:
    "DP-600 and DP-700 aligned Microsoft Fabric architecture covering OneLake, Direct Lake, Eventstream windowing, Mirroring, OLS/RLS/CLS security, and CU FinOps.",
  path: "/fabric",
  ogImage: "/icon-512.png",
});

const PAT = /\b(fabric|onelake|direct lake|mirrored|mirroring|shortcut|capacity unit|data activator|vertipaq|power bi|dp-700|dp700|eventstream|dataflow gen2|ols|rls|cls|column-level|row-level|object-level)\b/i;

export default function FabricPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Microsoft Fabric Hub...</div>}>
      <TopicHubClient
        slug="fabric"
        badgeLabel="Microsoft Fabric (DP-600 / DP-700)"
        badgeClass="bg-emerald-700 text-white"
        stackLabel="OneLake, Direct Lake, Eventstream, Mirroring, OLS/RLS/CLS"
        title="Microsoft Fabric & OneLake"
        subtitle="Unified SaaS analytics over open Delta Parquet in OneLake, Direct Lake semantic models, Eventstream windowing, zero-ETL Mirroring, and DP-600 / DP-700 governance."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference"
        githubLabel="Open Azure/Fabric Track"
        secondaryHref="/azure-sql"
        secondaryLabel="Azure SQL Hub"
        kpis={[
          { label: "Fabric/BI Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "4" },
          { label: "Chronicles", value: "#05 & #06" },
          { label: "Certifications", value: "DP-600, DP-700" },
        ]}
        pillarsHeading="Core Fabric Pillars"
        pillars={[
          { title: "1. OneLake Single Copy", detail: "Store Delta Parquet once and expose it across Spark, Warehouse, SQL endpoint, and Power BI." },
          { title: "2. Direct Lake Mode", detail: "Load Delta columns directly into VertiPaq memory with zero scheduled import refreshes." },
          { title: "3. Zero-Copy Shortcuts", detail: "Federate ADLS Gen2, S3, and Databricks tables without duplicating petabytes." },
          { title: "4. Semantic Grain Discipline", detail: "Prevent double-counting by aggregating each measure at its true business grain." },
          { title: "5. V-Order & Compaction", detail: "Optimize Parquet layout for fast Direct Lake cold-start and DAX scan performance." },
          { title: "6. Capacity Unit (CU) FinOps", detail: "Monitor smoothing, bursting, and throttling to right-size F-SKUs." },
        ]}
        whiteboards={[
          { id: "fabric_onelake_architecture", title: "Microsoft Fabric OneLake", note: "Unified storage, shortcuts, and compute engines." },
          { id: "fabric_onelake_direct_lake_architecture", title: "OneLake Direct Lake Mode", note: "Delta Parquet directly into VertiPaq memory." },
          { id: "fabric_onelake_cu_smoothing_architecture", title: "Fabric CU Smoothing & Bursting", note: "24-hour capacity smoothing, carryforward debt, and throttling." },
          { id: "powerbi_direct_lake_vertipaq", title: "Power BI Direct Lake & VertiPaq", note: "Fallback guards, framing, and DAX context." },
        ]}
        resources={[
          { kind: "Exam Guide", label: "DP-700 Fabric Engineering Mapping", href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/databricks/azure-reference/dp700_exam_mapping.md" },
          { kind: "Hands-On Lab", label: "OneLake Shortcuts & CU Smoothing Lab", href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference/labs/fabric_onelake_shortcuts_cu_lab" },
          { kind: "Official Docs", label: "Microsoft Fabric OneLake Overview", href: "https://learn.microsoft.com/en-us/fabric/onelake/onelake-overview" },
          { kind: "Official Docs", label: "Direct Lake Overview", href: "https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview" },
          { kind: "Official Docs", label: "Fabric Capacity Smoothing & Throttling", href: "https://learn.microsoft.com/en-us/fabric/enterprise/throttling" },
        ]}
        conceptsHeading="Fabric & BI Concepts"
        items={items}
        interactiveSlot={
          <div className="space-y-4">
            <FabricCuEstimator />
            <Dp700ExamMatrix />
          </div>
        }
      />
    </Suspense>
  );
}
