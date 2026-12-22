import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Senior → Distinguished Data Engineering Interview & Portfolio Hub",
  description:
    "Role-tiered interview defense (Junior to Distinguished), 7,425 Q&As, 156 company profiles, 9 tailored executive résumé PDFs, and 8 verified case studies.",
  path: "/interview",
  ogImage: "/icon-512.png",
});

const PAT = /\b(interview|architect|staff|principal|distinguished|trade-off|star method|design|benchmark|production|optimization|governance)\b/i;

export default function InterviewPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition].filter(Boolean).join(" "))
  ).slice(0, 120);
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Interview Hub...</div>}>
      <TopicHubClient
        slug="interview"
        badgeLabel="Interview & Career Defense"
        badgeClass="bg-emerald-700 text-white"
        stackLabel="Junior → Staff → Principal → Distinguished"
        title="Interview Prep, Case Studies & Portfolio"
        subtitle="Structured architectural defense across 7,425 Q&As, 3,477 scenarios, 156 company profiles, 9 role-tailored executive PDFs, and 8 verified engineering case studies."
        githubUrl="https://github.com/santoshjammi29/SantoshJammiProfile"
        githubLabel="Open Profile & 9 Résumé PDFs"
        secondaryHref="/qa-prep"
        secondaryLabel="7,425 Q&A Bank"
        kpis={[
          { label: "Q&A Bank Items", value: "7,425" },
          { label: "Role Résumé PDFs", value: "9" },
          { label: "Company Profiles", value: "156" },
          { label: "Verified Cases", value: "8" },
        ]}
        pillarsHeading="Interview Defense Framework"
        pillars={[
          { title: "1. Clarify Scale & SLAs First", detail: "Ask daily volume, peak EPS, latency SLA, retention, and regulatory constraints before drawing." },
          { title: "2. State Explicit Trade-Offs", detail: "Always name what you rejected and why (e.g., Photon vs JVM, Iceberg vs Delta, Batch vs Stream)." },
          { title: "3. Quantify Unit Economics", detail: "Frame decisions in cost per reconciled delivery and operational toil — not just raw speed." },
          { title: "4. Design Failure Recovery", detail: "Cover retries, DLQs, forward-repair vs rollback, backfills, and reconciliation before wrapping." },
          { title: "5. Tie to Real Incidents", detail: "Use concise STAR / SEV-1 stories showing root-cause diagnosis, blast radius, and prevention." },
          { title: "6. Keep Live Metrics Synced", detail: "Ensure résumé, GitHub README, and portfolio counts match live automated audits." },
        ]}
        snippets={[
          {
            title: "60-Second System Design Opener Checklist",
            language: "text",
            note: "Use this structure at the start of every Staff/Principal design round.",
            code: "1. Scope & Users (batch vs real-time, downstream consumers)\n2. Scale Math (rows/day, avg row size, peak/avg ratio, SLA)\n3. Correctness (grain, idempotency, late data, deletes)\n4. Security & Governance (PII, RBAC/RLS, lineage, retention)\n5. Cost & Ops (unit cost, monitoring, backfill, DR tier)",
          },
          {
            title: "STAR / Incident Narrative Template",
            language: "text",
            note: "Keep under 90 seconds with measurable outcome.",
            code: "Situation: Regulated banking cutover / SLA breach context\nTask: Target correctness, latency, or cost invariant\nAction: Exact root-cause check + minimal safe fix\nResult: Quantified metric + automated guardrail added",
          },
        ]}
        whiteboards={[
          { id: "tsql_architect_interview_patterns_cheatsheet", title: "SQL Architect Interview Patterns", note: "Gaps/islands, dedupe, windows, and plan tuning." },
          { id: "spark_symptom_to_fix_triage_map", title: "Spark Symptom-to-Fix Triage Map", note: "Rapid diagnostic decisions under interview pressure." },
          { id: "databricks_medallion_architecture", title: "Medallion Lakehouse Blueprint", note: "End-to-end Bronze → Silver → Gold reference answer." },
        ]}
        resources={[
          { kind: "Portfolio", label: "Live GitHub Pages Portfolio", href: "https://santoshjammi29.github.io/SantoshJammiProfile/" },
          { kind: "Handbook", label: "90 Master Talking Points", href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/INTERVIEW_AND_ARCHITECTURE_TALKING_POINTS.md" },
          { kind: "Prep Bank", label: "20 Pillars Interview Hub", href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/interview-preparation" },
          { kind: "Hub Route", label: "156 Company Profiles", href: "https://moderndataengineer.uk/company-research" },
        ]}
        conceptsHeading="Core Architect Concepts (Sample)"
        items={items}
      />
    </Suspense>
  );
}
