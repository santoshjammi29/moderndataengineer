import { Suspense } from "react";
import { getCurriculum1200DAL } from "@/lib/dal";
import { Curriculum1200Client } from "./curriculum-1200-client";

export default async function Curriculum1200Page() {
  const dataset = await getCurriculum1200DAL();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
          <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
            <div className="w-5 h-5 border-2 border-sky-700 border-t-transparent rounded-full animate-spin" />
            <span>Loading Data Engineering 1200 Curriculum...</span>
          </div>
        </div>
      }
    >
      <Curriculum1200Client dataset={dataset} />
    </Suspense>
  );
}
