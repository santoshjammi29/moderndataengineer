"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

export function FinOpsCalculator() {
  const [workers, setWorkers] = useState(8);
  const [dbuPerNode, setDbuPerNode] = useState(2);
  const [dbuPrice, setDbuPrice] = useState(0.55);
  const [runMinutes, setRunMinutes] = useState(45);
  const [photonSpeedup, setPhotonSpeedup] = useState(2.2);
  const [photonMult, setPhotonMult] = useState(2.0);
  const [successRate, setSuccessRate] = useState(92);

  const hours = runMinutes / 60;
  const jvmDbus = workers * dbuPerNode * hours;
  const jvmCost = jvmDbus * dbuPrice;

  const photonHours = hours / photonSpeedup;
  const photonDbus = workers * dbuPerNode * photonMult * photonHours;
  const photonCost = photonDbus * dbuPrice;

  const photonWins = photonCost < jvmCost;
  const deltaPct = jvmCost > 0 ? ((photonCost - jvmCost) / jvmCost) * 100 : 0;
  const bestCost = Math.min(jvmCost, photonCost);
  const effectiveUnitCost = successRate > 0 ? bestCost / (successRate / 100) : 0;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold">
            Interactive Photon Break-Even &amp; Unit Cost Calculator
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]">
          Illustrative model
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Workers <strong className="font-mono text-[var(--foreground)]">{workers}</strong>
          </span>
          <input type="range" min={2} max={64} value={workers} onChange={(e) => setWorkers(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            JVM Runtime (min) <strong className="font-mono text-[var(--foreground)]">{runMinutes}m</strong>
          </span>
          <input type="range" min={5} max={240} step={5} value={runMinutes} onChange={(e) => setRunMinutes(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Photon Speedup <strong className="font-mono text-[var(--foreground)]">{photonSpeedup.toFixed(1)}×</strong>
          </span>
          <input type="range" min={1.0} max={5.0} step={0.1} value={photonSpeedup} onChange={(e) => setPhotonSpeedup(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Success Rate <strong className="font-mono text-[var(--foreground)]">{successRate}%</strong>
          </span>
          <input type="range" min={50} max={100} value={successRate} onChange={(e) => setSuccessRate(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)]">DBU / Node / hr</span>
          <input type="number" min={0.5} max={16} step={0.5} value={dbuPerNode} onChange={(e) => setDbuPerNode(Math.max(0.5, +e.target.value))} className="w-full px-2 py-1 rounded border border-[var(--border)] bg-[var(--background)] font-mono" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)]">DBU Price ($)</span>
          <input type="number" min={0.1} max={2.0} step={0.05} value={dbuPrice} onChange={(e) => setDbuPrice(Math.max(0.05, +e.target.value))} className="w-full px-2 py-1 rounded border border-[var(--border)] bg-[var(--background)] font-mono" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)]">Photon DBU Multiplier</span>
          <input type="number" min={1.0} max={4.0} step={0.1} value={photonMult} onChange={(e) => setPhotonMult(Math.max(1.0, +e.target.value))} className="w-full px-2 py-1 rounded border border-[var(--border)] bg-[var(--background)] font-mono" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-[var(--border)]">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Standard JVM Cost</div>
          <div className="text-lg font-bold font-mono tabular-nums">${jvmCost.toFixed(2)}</div>
          <div className="text-[10px] font-mono text-[var(--muted-foreground)]">{jvmDbus.toFixed(1)} DBUs · {runMinutes}m</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Photon Cost</div>
          <div className="text-lg font-bold font-mono tabular-nums">${photonCost.toFixed(2)}</div>
          <div className="text-[10px] font-mono text-[var(--muted-foreground)]">{photonDbus.toFixed(1)} DBUs · {(runMinutes / photonSpeedup).toFixed(0)}m</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Recommendation</div>
          <div className={`text-sm font-bold ${photonWins ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
            {photonWins ? "Enable Photon" : "Stay on JVM"}
          </div>
          <div className="text-[10px] font-mono text-[var(--muted-foreground)]">
            {deltaPct >= 0 ? "+" : ""}{deltaPct.toFixed(1)}% vs JVM
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Effective Unit Cost</div>
          <div className="text-lg font-bold font-mono tabular-nums">${effectiveUnitCost.toFixed(2)}</div>
          <div className="text-[10px] text-[var(--muted-foreground)]">per reconciled delivery</div>
        </div>
      </div>
    </div>
  );
}
