"use client";

import { useState } from "react";
import { Cpu } from "lucide-react";

export function SparkWavesCalculator() {
  const [executors, setExecutors] = useState(8);
  const [coresPerExec, setCoresPerExec] = useState(4);
  const [partitions, setPartitions] = useState(72);

  const totalCores = executors * coresPerExec;
  const waves = Math.ceil(partitions / totalCores);
  const capacity = waves * totalCores;
  const utilization = capacity > 0 ? (partitions / capacity) * 100 : 0;
  const idleSlots = capacity - partitions;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Cpu className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
        <h2 className="text-sm sm:text-base font-bold">
          Spark Cluster Sizing &amp; Wave Utilization Calculator
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Executors <strong className="font-mono text-[var(--foreground)]">{executors}</strong>
          </span>
          <input type="range" min={1} max={64} value={executors} onChange={(e) => setExecutors(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Cores / Exec <strong className="font-mono text-[var(--foreground)]">{coresPerExec}</strong>
          </span>
          <input type="range" min={1} max={16} value={coresPerExec} onChange={(e) => setCoresPerExec(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Partitions <strong className="font-mono text-[var(--foreground)]">{partitions}</strong>
          </span>
          <input type="range" min={4} max={512} step={4} value={partitions} onChange={(e) => setPartitions(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[var(--border)]">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Total Cores</div>
          <div className="text-lg font-bold font-mono">{totalCores}</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Full Waves</div>
          <div className="text-lg font-bold font-mono">{waves}</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Wave Efficiency</div>
          <div className={`text-lg font-bold font-mono ${utilization >= 80 ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
            {utilization.toFixed(1)}%
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Idle Tail Slots</div>
          <div className="text-lg font-bold font-mono">{idleSlots}</div>
        </div>
      </div>
    </div>
  );
}
