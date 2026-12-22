import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { DataQualityClient, type QualityConcept } from "./data-quality-client";

const QUALITY_PATTERN =
  /\b(data quality|wap|write-audit-publish|quarantine|data contract|reconciliation|great expectations|soda|schema evolution|schema enforcement|dead letter|dlq|freshness|observability|anomaly|idempotenc)\b/i;

export default function DataQualityPage() {
  const allConcepts = dataConceptsJson as unknown as QualityConcept[];
  const items = allConcepts.filter((c) => {
    const text = [
      c.term,
      c.category,
      c.definition,
      c.explanation,
      ...(Array.isArray(c.keyPoints) ? c.keyPoints : []),
    ]
      .filter(Boolean)
      .join(" ");
    return QUALITY_PATTERN.test(text);
  });

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
          <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
            <div className="w-5 h-5 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" />
            <span>Loading Data Quality, Contracts &amp; Observability Hub...</span>
          </div>
        </div>
      }
    >
      <DataQualityClient items={items} />
    </Suspense>
  );
}
