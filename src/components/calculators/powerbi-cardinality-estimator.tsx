"use client";

import { useState } from "react";
import { Database } from "lucide-react";

export function PowerBiCardinalityEstimator() {
  const [rowsMillions, setRowsMillions] = useState(50);
  const [distinctValues, setDistinctValues] = useState(1_000_000);
  const [avgBytes, setAvgBytes] = useState(16);

  // Rough illustrative VertiPaq dictionary + bit-packed estimate
  const dictMb = (distinctValues * avgBytes) / (1024 * 1024);
  const bitsPerRow = Math.max(1, Math.ceil(Math.log2(Math.max(2, distinctValues))));
  const dataMb = (rowsMillions * 1_000_000 * bitsPerRow) / 8 / (1024 * 1024);
  const totalMb = dictMb + dataMb;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold">
            Interactive VertiPaq Column RAM Estimator
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]">
          Illustrative model
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Table Rows (M) <strong className="font-mono text-[var(--foreground)]">{rowsMillions}M</strong>
          </span>
          <input type="range" min={1} max={500} value={rowsMillions} onChange={(e) => setRowsMillions(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Distinct Values <strong className="font-mono text-[var(--foreground)]">{distinctValues.toLocaleString()}</strong>
          </span>
          <input type="range" min={100} max={20_000_000} step={10000} value={distinctValues} onChange={(e) => setDistinctValues(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Avg Value Bytes <strong className="font-mono text-[var(--foreground)]">{avgBytes} B</strong>
          </span>
          <input type="range" min={4} max={64} step={4} value={avgBytes} onChange={(e) => setAvgBytes(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
      </div>
      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[var(--border)]">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Dictionary Est.</div>
          <div className="text-lg font-bold font-mono">{dictMb.toFixed(1)} MB</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Bit-Packed Data</div>
          <div className="text-lg font-bold font-mono">{dataMb.toFixed(1)} MB</div>
          <div className="text-[10px] text-[var(--muted-foreground)]">{bitsPerRow} bits/row</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Total Column RAM</div>
          <div className={`text-lg font-bold font-mono ${totalMb < 100 ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
            {totalMb.toFixed(1)} MB
          </div>
        </div>
      </div>
    </div>
  );
}
