import { Suspense } from "react";
import dataPythonJson from "@/data/json/data_python.json";
import { PythonClient, type PythonDrill } from "./python-client";

export default function PythonPage() {
  const drills = dataPythonJson as unknown as PythonDrill[];

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
          <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
            <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <span>Loading Python Full-Stack Data Engineering Hub...</span>
          </div>
        </div>
      }
    >
      <PythonClient drills={drills} />
    </Suspense>
  );
}
