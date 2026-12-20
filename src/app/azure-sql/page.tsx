import { Suspense } from "react";
import { getAzureSql200DAL } from "@/lib/dal";
import { architectureDiagrams } from "@/data/diagrams";
import { AzureSqlClient, type AzureSqlWhiteboardSummary } from "./azure-sql-client";

export default async function AzureSqlPage() {
  const dataset = await getAzureSql200DAL();

  // Collect only the whiteboards referenced by the 200 topics (slim payload)
  const usedIds = new Set<string>();
  for (const t of dataset.topics) {
    for (const id of t.whiteboardIds) usedIds.add(id);
  }
  for (const s of dataset.sections) {
    for (const id of s.defaultWhiteboards) usedIds.add(id);
  }

  const whiteboards: AzureSqlWhiteboardSummary[] = architectureDiagrams
    .filter((d) => usedIds.has(d.id))
    .map((d) => ({
      id: d.id,
      title: d.title,
      subtitle: d.subtitle || "",
      category: d.category,
      image: d.image,
      description: d.description,
      tags: d.tags || [],
      docLink: d.docLink,
    }));

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
          <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
            <div className="w-5 h-5 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            <span>Loading Top 200 Azure SQL & Database Architecture Concepts...</span>
          </div>
        </div>
      }
    >
      <AzureSqlClient dataset={dataset} whiteboards={whiteboards} />
    </Suspense>
  );
}
