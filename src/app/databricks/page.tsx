import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { SparkWavesCalculator } from "@/components/calculators/spark-waves-calculator";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Databricks Data Intelligence Platform Flagship Hub",
  description:
    "Unified Databricks Lakehouse hub: Unity Catalog, Lakeflow SDP, Delta 3.2, Photon, Serverless SQL, DABs, 10 whiteboards, 6 PDF guides, and 105 production recipes.",
  path: "/databricks",
  ogImage: "/icon-512.png",
});

const PAT = /\b(databricks|unity catalog|lakeflow|dlt|delta live tables|photon|serverless|dabs|asset bundle|auto loader|cloudfiles|genie|mlflow)\b/i;

export default function DatabricksPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Databricks Hub...</div>}>
      <TopicHubClient
        slug="databricks"
        badgeLabel="Flagship · Databricks"
        badgeClass="bg-amber-700 text-white"
        stackLabel="Unity Catalog · Lakeflow · Photon · DABs · Delta 3.2"
        title="Databricks Data Intelligence Platform"
        subtitle="105 production recipes unified with Unity Catalog governance, Auto Loader, Lakeflow SDP, Photon cost tuning, DABs CI/CD, and 10 architecture whiteboards."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks"
        githubLabel="Open Databricks Track"
        secondaryHref="/code-practice/databricks"
        secondaryLabel="Databricks Recipes"
        kpis={[
          { label: "Databricks Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "10" },
          { label: "PDF Guides", value: "6" },
          { label: "Track Tests", value: "36" },
        ]}
        pillarsHeading="Core Databricks Pillars"
        pillars={[
          { title: "1. Unity Catalog 3-Level", detail: "Centralize RBAC, RLS/CLS masking, external locations, and column lineage across workspaces." },
          { title: "2. Auto Loader & Checkpoints", detail: "Stream millions of cloud files incrementally with rock-solid schema evolution and rescue columns." },
          { title: "3. Lakeflow SDP / DLT", detail: "Declarative Bronze→Silver→Gold pipelines with built-in expectations and quarantine flows." },
          { title: "4. Photon & Serverless", detail: "Match compute SKU to workload shape: vectorized SQL/joins on Photon, Python UDFs on JVM." },
          { title: "5. Databricks Asset Bundles", detail: "Promote jobs, pipelines, dashboards, and permissions declaratively across dev/qa/prod." },
          { title: "6. System Tables FinOps", detail: "Track DBU consumption, audit logs, and SLA health from unity system tables." },
        ]}
        snippets={[
          {
            title: "Auto Loader Streaming Ingestion with Rescue Column",
            language: "python",
            note: "Captures schema drift safely without failing the stream.",
            code: "df = (\n  spark.readStream.format(\"cloudFiles\")\n    .option(\"cloudFiles.format\", \"json\")\n    .option(\"cloudFiles.schemaLocation\", \"abfss://chk/schema\")\n    .option(\"cloudFiles.schemaEvolutionMode\", \"rescue\")\n    .load(\"abfss://raw/events/\")\n)",
          },
          {
            title: "Validate & Deploy Databricks Asset Bundle",
            language: "bash",
            note: "Always validate before deploying to a target environment.",
            code: "databricks bundle validate -t prod\ndatabricks bundle deploy -t prod",
          },
        ]}
        whiteboards={[
          { id: "databricks_ecosystem_landscape", title: "Databricks Ecosystem Landscape", note: "Lakehouse, Unity Catalog, Photon, and Mosaic AI map." },
          { id: "databricks_autoloader_checkpoints_schema", title: "Auto Loader & Schema Evolution", note: "RocksDB file tracking, rescue data, and checkpoint safety." },
          { id: "databricks_dabs_devops_pipeline", title: "DABs DevOps Promotion Pipeline", note: "GitOps deployment across Dev, QA, UAT, and Prod." },
        ]}
        resources={[
          { kind: "Official Docs", label: "Databricks Documentation", href: "https://docs.databricks.com/" },
          { kind: "Official Docs", label: "Databricks Asset Bundles (DABs)", href: "https://docs.databricks.com/en/dev-tools/bundles/index.html" },
          { kind: "Official Docs", label: "Auto Loader (cloudFiles)", href: "https://docs.databricks.com/en/ingestion/cloud-object-storage/auto-loader/index.html" },
          { kind: "Official Docs", label: "Delta Lake 3.x Docs", href: "https://docs.delta.io/" },
        ]}
        conceptsHeading="Databricks Concepts"
        items={items}
        interactiveSlot={<SparkWavesCalculator />}
      />
    </Suspense>
  );
}
