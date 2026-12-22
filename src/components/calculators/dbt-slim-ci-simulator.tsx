"use client";

import { useState } from "react";
import { GitMerge } from "lucide-react";

const MODELS = [
  { id: "stg_orders", label: "stg_orders", mins: 2, downstream: ["int_orders", "fct_orders", "mart_finance", "mart_exec"] },
  { id: "int_orders", label: "int_orders", mins: 4, downstream: ["fct_orders", "mart_finance", "mart_exec"] },
  { id: "fct_orders", label: "fct_orders", mins: 8, downstream: ["mart_finance", "mart_exec"] },
  { id: "stg_customers", label: "stg_customers", mins: 2, downstream: ["dim_customers", "mart_exec"] },
  { id: "dim_customers", label: "dim_customers", mins: 5, downstream: ["mart_exec"] },
  { id: "mart_finance", label: "mart_finance", mins: 6, downstream: [] },
  { id: "mart_exec", label: "mart_exec", mins: 9, downstream: [] },
];

export function DbtSlimCiSimulator() {
  const [changed, setChanged] = useState("mart_finance");
  const mod = MODELS.find((m) => m.id === changed) || MODELS[5];
  const selectedIds = new Set([mod.id, ...mod.downstream]);
  const fullMins = MODELS.reduce((a, b) => a + b.mins, 0);
  const slimMins = MODELS.filter((m) => selectedIds.has(m.id)).reduce((a, b) => a + b.mins, 0);
  const savingsPct = Math.round(((fullMins - slimMins) / fullMins) * 100);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitMerge className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold">
            Interactive dbt Slim CI (state:modified+) Cost Simulator
          </h2>
        </div>
        <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
          Saves {savingsPct}% CI compute
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MODELS.map((m) => {
          const isSrc = m.id === changed;
          const isRun = selectedIds.has(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setChanged(m.id)}
              className={`px-2.5 py-1 rounded-full text-xs font-mono border transition ${
                isSrc
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : isRun
                  ? "bg-sky-700 text-white border-sky-700"
                  : "bg-[var(--background)] border-[var(--border)] text-[var(--muted-foreground)]"
              }`}
            >
              {m.label} ({m.mins}m)
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-[var(--border)]">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Full CI Build</div>
          <div className="text-lg font-bold font-mono">{fullMins} min</div>
          <div className="text-[10px] text-[var(--muted-foreground)]">{MODELS.length} models</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Slim CI (modified+)</div>
          <div className="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-400">{slimMins} min</div>
          <div className="text-[10px] text-[var(--muted-foreground)]">{selectedIds.size} models</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Command</div>
          <code className="text-[10px] font-mono break-all">dbt build -s state:modified+ --defer</code>
        </div>
      </div>
    </div>
  );
}
