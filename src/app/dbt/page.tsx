import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { DbtSlimCiSimulator } from "@/components/calculators/dbt-slim-ci-simulator";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "dbt & Analytics Engineering Hub — Mesh, Microbatch & Contracts",
  description:
    "Modern dbt analytics engineering: dbt Mesh, microbatch incremental models, model contracts, unit tests, Slim CI, and Semantic Layer.",
  path: "/dbt",
  ogImage: "/icon-512.png",
});

const PAT = /\b(dbt|analytics engineering|dbt mesh|microbatch|semantic layer|slim ci|data contract|jinja|incremental model)\b/i;

export default function DbtPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading dbt Hub...</div>}>
      <TopicHubClient
        badgeLabel="Analytics Engineering"
        badgeClass="bg-emerald-700 text-white"
        stackLabel="dbt Core · Mesh · Microbatch · Contracts · Slim CI"
        title="dbt & Analytics Engineering"
        subtitle="Declarative SQL DAGs, dbt Mesh governance, microbatch incremental processing, schema contracts, unit tests, and Slim CI."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/dbt"
        githubLabel="Open dbt Track"
        secondaryHref="/sql"
        secondaryLabel="SQL Hub"
        kpis={[
          { label: "dbt Concepts", value: String(items.length) },
          { label: "Track Files", value: "74" },
          { label: "SQL Models", value: "10" },
          { label: "Track Words", value: "56.9K" },
        ]}
        pillarsHeading="Core dbt Pillars"
        pillars={[
          { title: "1. Layered DAG Architecture", detail: "Separate staging, intermediate, and marts models for clear ownership and reuse." },
          { title: "2. Microbatch Incrementals", detail: "Process bounded event-time windows independently for safe backfills and partial retries." },
          { title: "3. Model Contracts", detail: "Enforce explicit column names, data types, and nullability constraints at build time." },
          { title: "4. dbt Unit Tests", detail: "Validate complex SQL business logic deterministically against mocked inputs in CI." },
          { title: "5. Slim CI State Comparison", detail: "Run only modified models and downstream children with state:modified+." },
          { title: "6. dbt Mesh & Semantic Layer", detail: "Decouple cross-team models via public contracts and centralize metric definitions." },
        ]}
        whiteboards={[
          { id: "dbt_analytics_engineering_dag", title: "dbt Analytics Engineering DAG", note: "Staging → intermediate → marts lineage and tests." },
          { id: "kimball_dimensional_star_schema", title: "Dimensional Star Schema Marts", note: "Exact-grain fact and conformed dimension outputs." },
          { id: "data_quality_wap_quarantine_architecture", title: "WAP & Quality Gate Pattern", note: "Pre-publish assertions and quarantine routing." },
        ]}
        resources={[
          { kind: "Hands-On Lab", label: "dbt Mesh Producer & Consumer Lab", href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/dbt/labs/dbt_mesh_producer_consumer" },
          { kind: "Hands-On Lab", label: "dbt Grain & Microbatch Lab (Python)", href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/sql/dbt/labs/dbt_grain_and_microbatch_lab.py" },
          { kind: "Official Docs", label: "dbt Documentation", href: "https://docs.getdbt.com/" },
          { kind: "Official Docs", label: "dbt Model Contracts & Mesh", href: "https://docs.getdbt.com/docs/mesh/govern/model-contracts" },
        ]}
        conceptsHeading="dbt Concepts"
        items={items}
        interactiveSlot={<DbtSlimCiSimulator />}
      />
    </Suspense>
  );
}
