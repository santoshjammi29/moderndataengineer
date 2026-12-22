"use client";

import { useState } from "react";
import { Gauge } from "lucide-react";

const SKUS = [
  { name: "F2", cu: 2, approxMonthly: 263 },
  { name: "F4", cu: 4, approxMonthly: 526 },
  { name: "F8", cu: 8, approxMonthly: 1051 },
  { name: "F16", cu: 16, approxMonthly: 2102 },
  { name: "F32", cu: 32, approxMonthly: 4205 },
  { name: "F64", cu: 64, approxMonthly: 8410 },
];

export function FabricCuEstimator() {
  const [cuDemand, setCuDemand] = useState(11);
  const [autoPauseHrs, setAutoPauseHrs] = useState(8);

  const recommended = SKUS.find((s) => s.cu >= cuDemand) || SKUS[SKUS.length - 1];
  const activeRatio = Math.max(0.1, (24 - autoPauseHrs) / 24);
  const pausedEst = Math.round(recommended.approxMonthly * activeRatio);
  const headroom = recommended.cu - cuDemand;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold">
            Interactive Fabric F-SKU &amp; CU FinOps Estimator
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]">
          Illustrative PAYG estimate
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Smoothed CU Demand <strong className="font-mono text-[var(--foreground)]">{cuDemand} CUs</strong>
          </span>
          <input type="range" min={1} max={64} value={cuDemand} onChange={(e) => setCuDemand(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Daily Auto-Pause Hours <strong className="font-mono text-[var(--foreground)]">{autoPauseHrs} hrs</strong>
          </span>
          <input type="range" min={0} max={18} value={autoPauseHrs} onChange={(e) => setAutoPauseHrs(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[var(--border)] text-xs">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Recommended SKU</div>
          <div className="text-lg font-bold font-mono">{recommended.name}</div>
          <div className="text-[10px] text-[var(--muted-foreground)]">+{headroom} CU headroom</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">24×7 Monthly Est.</div>
          <div className="text-lg font-bold font-mono">${recommended.approxMonthly.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">With Auto-Pause</div>
          <div className="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-400">${pausedEst.toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
}
