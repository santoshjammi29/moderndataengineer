"use client";

import { useState } from "react";
import { Activity } from "lucide-react";

export function QueueDrainCalculator() {
  const [arrivalRate, setArrivalRate] = useState(1000);
  const [serviceRate, setServiceRate] = useState(800);
  const [durationMin, setDurationMin] = useState(5);
  const [recoveryRate, setRecoveryRate] = useState(1200);

  const netBuildPerSec = Math.max(0, arrivalRate - serviceRate);
  const peakBacklog = netBuildPerSec * durationMin * 60;
  const drainRate = recoveryRate - arrivalRate;
  const drainMinutes = peakBacklog === 0 ? 0 : drainRate > 0 ? peakBacklog / (drainRate * 60) : Infinity;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold">
            Interactive Streaming Queue-Drain &amp; Recovery Calculator
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]">
          Constant-rate model
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Arrival / sec <strong className="font-mono text-[var(--foreground)]">{arrivalRate}</strong>
          </span>
          <input type="range" min={100} max={5000} step={50} value={arrivalRate} onChange={(e) => setArrivalRate(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Spike Service / sec <strong className="font-mono text-[var(--foreground)]">{serviceRate}</strong>
          </span>
          <input type="range" min={100} max={5000} step={50} value={serviceRate} onChange={(e) => setServiceRate(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Spike Duration <strong className="font-mono text-[var(--foreground)]">{durationMin} min</strong>
          </span>
          <input type="range" min={1} max={60} value={durationMin} onChange={(e) => setDurationMin(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--muted-foreground)] flex justify-between">
            Recovery Service / sec <strong className="font-mono text-[var(--foreground)]">{recoveryRate}</strong>
          </span>
          <input type="range" min={200} max={6000} step={50} value={recoveryRate} onChange={(e) => setRecoveryRate(+e.target.value)} className="w-full accent-[var(--primary)]" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--border)]">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Peak Backlog</div>
          <div className="text-lg font-bold font-mono tabular-nums">{peakBacklog.toLocaleString()}</div>
          <div className="text-[10px] text-[var(--muted-foreground)]">+{netBuildPerSec}/s during spike</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Drain Headroom</div>
          <div className="text-lg font-bold font-mono tabular-nums">{drainRate > 0 ? `+${drainRate}/s` : `${drainRate}/s`}</div>
          <div className="text-[10px] text-[var(--muted-foreground)]">recovery minus arrivals</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Time to Recover</div>
          <div className={`text-lg font-bold font-mono tabular-nums ${Number.isFinite(drainMinutes) ? "" : "text-rose-700 dark:text-rose-400"}`}>
            {Number.isFinite(drainMinutes) ? `${drainMinutes.toFixed(1)} min` : "Never (unbounded)"}
          </div>
          <div className="text-[10px] text-[var(--muted-foreground)]">fix sink pressure before readers</div>
        </div>
      </div>
    </div>
  );
}
