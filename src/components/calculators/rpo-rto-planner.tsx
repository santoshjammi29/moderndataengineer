"use client";

import { useState } from "react";
import { Shield } from "lucide-react";

const TIERS = [
  {
    id: "t0",
    label: "Tier 0 · Active-Active",
    rpo: "≈ 0 sec",
    rto: "< 5 min",
    cost: "2.0× – 2.5×",
    pattern: "Multi-region synchronous or geo-replicated writes with automated DNS traffic failover.",
    fit: "Core payments ledger, real-time fraud scoring, mission-critical auth.",
  },
  {
    id: "t1",
    label: "Tier 1 · Warm Standby",
    rpo: "5 – 15 min",
    rto: "15 – 60 min",
    cost: "1.3× – 1.6×",
    pattern: "Continuous Delta Deep Clone / GRS storage + pre-warmed secondary Unity Catalog metastore.",
    fit: "Regulatory risk marts, daily liquidity reporting, Tier-1 executive BI.",
  },
  {
    id: "t2",
    label: "Tier 2 · Pilot Light",
    rpo: "1 – 6 hrs",
    rto: "2 – 6 hrs",
    cost: "1.1× – 1.25×",
    pattern: "Replicated data + IaC blueprints (Terraform/Bicep) ready to spin compute on failover.",
    fit: "Internal analytics warehouses, batch ML feature stores.",
  },
  {
    id: "t3",
    label: "Tier 3 · Cold Backup",
    rpo: "24 hrs",
    rto: "12 – 48 hrs",
    cost: "1.02× – 1.08×",
    pattern: "Immutable daily snapshots in geo-redundant cold storage with periodic restore drills.",
    fit: "Historical archives, non-SLA sandbox datasets.",
  },
];

export function RpoRtoPlanner() {
  const [selected, setSelected] = useState("t1");
  const tier = TIERS.find((t) => t.id === selected) || TIERS[1];

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold">
            Interactive BCDR RPO / RTO Architecture Selector
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelected(t.id)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                selected === t.id
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
              }`}
            >
              {t.id.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Target RPO (Data Loss)</div>
          <div className="text-lg font-bold font-mono">{tier.rpo}</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Target RTO (Downtime)</div>
          <div className="text-lg font-bold font-mono">{tier.rto}</div>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <div className="text-[11px] text-[var(--muted-foreground)]">Infra Cost Multiplier</div>
          <div className="text-lg font-bold font-mono">{tier.cost}</div>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-1 text-xs">
        <div className="font-semibold text-sm">{tier.label}</div>
        <p className="text-[var(--muted-foreground)]">
          <strong className="text-[var(--foreground)]">Pattern:</strong> {tier.pattern}
        </p>
        <p className="text-[var(--muted-foreground)]">
          <strong className="text-[var(--foreground)]">Best Fit:</strong> {tier.fit}
        </p>
      </div>
    </div>
  );
}
