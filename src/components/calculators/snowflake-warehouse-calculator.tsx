"use client";

import { useState } from "react";
import { Snowflake } from "lucide-react";

const WAREHOUSE_SIZES = [
  { label: "XS", creditsPerHour: 1 },
  { label: "S", creditsPerHour: 2 },
  { label: "M", creditsPerHour: 4 },
  { label: "L", creditsPerHour: 8 },
  { label: "XL", creditsPerHour: 16 },
  { label: "2XL", creditsPerHour: 32 },
  { label: "3XL", creditsPerHour: 64 },
  { label: "4XL", creditsPerHour: 128 },
] as const;

const CREDIT_TIERS = [
  { label: "Standard ($2.00)", price: 2.0, isEnterprise: false },
  { label: "Enterprise ($3.00)", price: 3.0, isEnterprise: true },
  { label: "Business Critical ($4.00)", price: 4.0, isEnterprise: true },
] as const;

const AUTO_SUSPEND_OPTIONS = [1, 5, 10, 30] as const;

export function SnowflakeWarehouseCalculator() {
  const [sizeIdx, setSizeIdx] = useState(2); // Default M (4 cr/hr)
  const [creditPrice, setCreditPrice] = useState<number>(3.0);
  const [enterpriseEdition, setEnterpriseEdition] = useState(true);
  const [activeHoursPerDay, setActiveHoursPerDay] = useState(6);
  const [idleWakeupsPerDay, setIdleWakeupsPerDay] = useState(12);
  const [autoSuspendMin, setAutoSuspendMin] = useState<number>(10);
  const [clusterCount, setClusterCount] = useState(2);

  const selectedSize = WAREHOUSE_SIZES[sizeIdx] ?? WAREHOUSE_SIZES[2];
  const effectiveClusters = enterpriseEdition ? clusterCount : 1;
  const hourlyCredits = selectedSize.creditsPerHour * effectiveClusters;

  const activeDailyCredits = activeHoursPerDay * hourlyCredits;
  const idleHoursPerDay = Math.min(
    Math.max(0, 24 - activeHoursPerDay),
    (idleWakeupsPerDay * autoSuspendMin) / 60
  );
  const idleDailyCredits = idleHoursPerDay * hourlyCredits;

  const min60sIdleHoursPerDay = Math.min(
    Math.max(0, 24 - activeHoursPerDay),
    (idleWakeupsPerDay * 1) / 60
  );
  const min60sIdleDailyCredits = min60sIdleHoursPerDay * hourlyCredits;

  const ref10mIdleHoursPerDay = Math.min(
    Math.max(0, 24 - activeHoursPerDay),
    (idleWakeupsPerDay * 10) / 60
  );
  const ref10mIdleDailyCredits = ref10mIdleHoursPerDay * hourlyCredits;

  const rawMonthlyCredits = (activeDailyCredits + idleDailyCredits) * 30;
  const monthlyCredits = Math.round(rawMonthlyCredits);
  const monthlyUsd = Math.round(rawMonthlyCredits * creditPrice);
  const wastedIdleUsd = Math.round(idleDailyCredits * 30 * creditPrice);
  const savingsVs60sUsd = Math.max(
    0,
    Math.round((idleDailyCredits - min60sIdleDailyCredits) * 30 * creditPrice)
  );
  const savingsVs10mUsd = Math.max(
    0,
    Math.round((ref10mIdleDailyCredits - min60sIdleDailyCredits) * 30 * creditPrice)
  );

  const recommendation = !enterpriseEdition && clusterCount > 1
    ? "Standard Edition caps multi-cluster scaling at 1 cluster. Upgrade to Enterprise ($3/cr) for auto-scaling, or split burst BI into a dedicated XS/S warehouse."
    : autoSuspendMin > 1
      ? `Set AUTO_SUSPEND = 60 and AUTO_RESUME = TRUE to reclaim ~$${savingsVs60sUsd.toLocaleString()}/mo in idle wait burn${effectiveClusters > 1 ? "; pair with SCALING_POLICY = 'ECONOMY' for batch/BI queues" : ""}.`
      : effectiveClusters > 1
        ? "60s AUTO_SUSPEND active. Use SCALING_POLICY = 'ECONOMY' (waits ~6 min queue before adding a cluster) vs 'STANDARD' (instant spin-up) to control multi-cluster credit spikes."
        : "Optimal 60s AUTO_SUSPEND + single-cluster baseline. Right-size by profiling remote disk spill in QUERY_HISTORY before bumping warehouse size.";

  const handleEnterpriseToggle = (checked: boolean) => {
    setEnterpriseEdition(checked);
    if (checked && creditPrice < 3.0) {
      setCreditPrice(3.0);
    } else if (!checked) {
      setCreditPrice(2.0);
    }
  };

  const handleCreditTierChange = (price: number, isEnt: boolean) => {
    setCreditPrice(price);
    setEnterpriseEdition(isEnt);
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Snowflake className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
          <h2 className="text-base sm:text-lg font-bold text-balance [overflow-wrap:anywhere]">
            Interactive Snowflake Virtual Warehouse &amp; Auto-Suspend FinOps Calculator
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)] shrink-0">
          {selectedSize.label} · {hourlyCredits} cr/hr
        </span>
      </div>

      {/* Warehouse Size Selector */}
      <div className="space-y-1.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[var(--muted-foreground)] font-medium">
            Warehouse T-Shirt Size (credits / hour per cluster)
          </span>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={enterpriseEdition}
              onChange={(e) => handleEnterpriseToggle(e.target.checked)}
              className="accent-[var(--primary)]"
            />
            <span>Enterprise+ Edition (Multi-Cluster)</span>
          </label>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {WAREHOUSE_SIZES.map((sz, idx) => {
            const active = sizeIdx === idx;
            return (
              <button
                key={sz.label}
                type="button"
                onClick={() => setSizeIdx(idx)}
                aria-pressed={active}
                className={`px-2 py-1.5 rounded-lg border text-xs font-mono transition ${
                  active
                    ? "bg-sky-700 text-white border-sky-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)] e-ink:font-bold"
                    : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]"
                }`}
              >
                {sz.label} ({sz.creditsPerHour})
              </button>
            );
          })}
        </div>
      </div>

      {/* Credit Tier, Auto-Suspend & Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="space-y-1 min-w-0">
          <span className="text-[var(--muted-foreground)] block">Edition &amp; Credit Price</span>
          <div className="flex flex-col gap-1">
            {CREDIT_TIERS.map((tier) => {
              const active = creditPrice === tier.price;
              return (
                <button
                  key={tier.label}
                  type="button"
                  onClick={() => handleCreditTierChange(tier.price, tier.isEnterprise)}
                  aria-pressed={active}
                  className={`text-left px-2.5 py-1 rounded border text-[11px] font-mono transition ${
                    active
                      ? "bg-sky-700 text-white border-sky-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)] e-ink:font-bold"
                      : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]"
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1 min-w-0">
          <span className="text-[var(--muted-foreground)] block">AUTO_SUSPEND Timeout</span>
          <div className="grid grid-cols-2 gap-1.5">
            {AUTO_SUSPEND_OPTIONS.map((mins) => {
              const active = autoSuspendMin === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setAutoSuspendMin(mins)}
                  aria-pressed={active}
                  className={`px-2 py-1.5 rounded border text-xs font-mono transition ${
                    active
                      ? "bg-emerald-700 text-white border-emerald-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)] e-ink:font-bold"
                      : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]"
                  }`}
                >
                  {mins === 1 ? "60s (1m)" : `${mins} min`}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[var(--muted-foreground)] pt-0.5 text-pretty">
            Per-second billing after 60s minimum resume charge.
          </p>
        </div>

        <div className="space-y-2.5 min-w-0">
          <label className="space-y-1 block">
            <span className="text-[var(--muted-foreground)] flex justify-between gap-2">
              Active Query Hrs / Day
              <strong className="font-mono text-[var(--foreground)]">{activeHoursPerDay}h</strong>
            </span>
            <input
              type="range"
              min={0}
              max={24}
              value={activeHoursPerDay}
              onChange={(e) => setActiveHoursPerDay(+e.target.value)}
              className="w-full accent-[var(--primary)]"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-[var(--muted-foreground)] flex justify-between gap-2">
              Idle Wakeups / Day
              <strong className="font-mono text-[var(--foreground)]">{idleWakeupsPerDay}×</strong>
            </span>
            <input
              type="range"
              min={0}
              max={48}
              value={idleWakeupsPerDay}
              onChange={(e) => setIdleWakeupsPerDay(+e.target.value)}
              className="w-full accent-[var(--primary)]"
            />
          </label>
        </div>

        <div className="space-y-2.5 min-w-0">
          <label className="space-y-1 block">
            <span className="text-[var(--muted-foreground)] flex justify-between gap-2">
              Clusters (Multi-Cluster)
              <strong className="font-mono text-[var(--foreground)]">
                {effectiveClusters} {enterpriseEdition ? "" : "(cap 1)"}
              </strong>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={clusterCount}
              onChange={(e) => setClusterCount(+e.target.value)}
              className="w-full accent-[var(--primary)]"
            />
          </label>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-2 text-[11px] text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
            Active: <span className="font-mono text-[var(--foreground)]">{activeDailyCredits.toFixed(0)}</span> cr/day ·
            Idle wait: <span className="font-mono text-[var(--foreground)]">{idleDailyCredits.toFixed(1)}</span> cr/day
          </div>
        </div>
      </div>

      {/* KPI Outputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--border)]">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 min-w-0">
          <div className="text-[11px] text-[var(--muted-foreground)]">Estimated Monthly Credits</div>
          <div className="text-lg font-bold font-mono tabular-nums">
            {monthlyCredits.toLocaleString()} cr
          </div>
          <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
            30-day projection @ ${creditPrice.toFixed(2)}/cr
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 min-w-0">
          <div className="text-[11px] text-[var(--muted-foreground)]">Estimated Monthly USD</div>
          <div className="text-lg font-bold font-mono tabular-nums">
            ${monthlyUsd.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
            Includes ${wastedIdleUsd.toLocaleString()} idle-wait spend
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 min-w-0">
          <div className="text-[11px] text-[var(--muted-foreground)]">
            {autoSuspendMin > 1 ? "Savings vs 60s AUTO_SUSPEND" : "Savings vs 10m Default"}
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            ${(autoSuspendMin > 1 ? savingsVs60sUsd : savingsVs10mUsd).toLocaleString()}/mo
          </div>
          <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
            {autoSuspendMin > 1 ? "Reclaimable by dropping to 60s" : "Already at 60s optimal suspend"}
          </div>
        </div>
      </div>

      {/* Recommendation Banner */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 flex flex-wrap items-start gap-2.5 text-xs min-w-0">
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)] shrink-0">
          FinOps Guardrail
        </span>
        <p className="text-[var(--muted-foreground)] leading-relaxed text-pretty min-w-0 flex-1 [overflow-wrap:anywhere]">
          {recommendation}
        </p>
      </div>
    </div>
  );
}
