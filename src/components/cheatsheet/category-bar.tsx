"use client";

import React from "react";
import {
  Search,
  Zap,
  AlertTriangle,
  Flame,
  Activity,
  ArrowLeftRight,
  Database,
  RefreshCw,
  DollarSign,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CheatCodeCategory } from "@/types/data";

export interface EmergencyScenario {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge: string;
}

export const EMERGENCY_SCENARIOS: EmergencyScenario[] = [
  { id: "ALL", label: "All Codes", icon: Zap, badge: "53 Items" },
  { id: "p0_outages", label: "P0 Sev-1 Outages", icon: AlertTriangle, badge: "Incident Triage" },
  { id: "oom_memory", label: "OOM & Memory Crashes", icon: Flame, badge: "Heap & Exit 137" },
  { id: "skew_stragglers", label: "Skew & Stragglers", icon: Activity, badge: "Salting & BNLJ" },
  { id: "shuffle_spill", label: "Shuffles & Disk Spills", icon: ArrowLeftRight, badge: "I/O & Retries" },
  { id: "lakehouse_storage", label: "Lakehouse & Storage", icon: Database, badge: "Delta & Iceberg" },
  { id: "concurrency_locks", label: "Locks & Concurrency", icon: RefreshCw, badge: "Deadlocks & OCC" },
  { id: "finops_scaling", label: "FinOps & Cloud Scaling", icon: DollarSign, badge: "Spot & Policies" },
];

interface CategoryBarProps {
  categories: CheatCodeCategory[];
  categoryCounts: Record<string, number>;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedImpact: string;
  onSelectImpact: (impact: string) => void;
  selectedScenario: string;
  onSelectScenario: (scenario: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalFiltered: number;
  totalCount: number;
}

const IMPACT_OPTIONS: { label: string; value: string }[] = [
  { label: "ALL", value: "ALL" },
  { label: "Critical", value: "Critical" },
  { label: "High Impact", value: "High Impact" },
  { label: "Architect", value: "Architect Level" },
  { label: "Quick Win", value: "Quick Win" },
];

export function CategoryBar({
  categories,
  categoryCounts,
  selectedCategory,
  onSelectCategory,
  selectedImpact,
  onSelectImpact,
  selectedScenario,
  onSelectScenario,
  searchQuery,
  onSearchChange,
  totalFiltered,
  totalCount,
}: CategoryBarProps) {
  return (
    <div className="mineral-well space-y-2.5 p-2.5 sm:p-3 rounded-xl shadow-xs">
      {/* LINE 1: DOMAINS (TOPICS) SLICERS */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shadow-xs">
        <button
          type="button"
          onClick={() => {
            onSelectCategory("ALL");
            onSelectScenario("ALL");
          }}
          className={cn(
            "px-3 sm:px-4 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 cursor-pointer",
            selectedCategory === "ALL" && selectedScenario === "ALL"
              ? "bg-blue-700 text-white shadow-xs e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]"
              : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          )}
        >
          All Topics ({totalCount})
        </button>

        {categories.map((cat) => {
          const isSelected = selectedCategory === cat && selectedScenario === "ALL";
          const count = categoryCounts[cat] || 0;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                onSelectCategory(cat);
                onSelectScenario("ALL");
              }}
              className={cn(
                "px-3 sm:px-3.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 cursor-pointer",
                isSelected
                  ? "bg-blue-700 text-white shadow-xs e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <span>{cat}</span>
              <span className="ml-1 opacity-80 text-[11px]">({count})</span>
            </button>
          );
        })}
      </div>

      {/* LINE 2: SEARCH FILTER + DIFFICULTY / IMPACT + STRETCH SLICERS */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1.5 border-t border-[var(--border)]">
        <div className="relative flex-1 min-w-0">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search runbooks by problem, exit code, symptom, mechanism (e.g. OOM, Kryo, Salting, Exit 137)..."
            className="w-full pl-9 pr-12 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer whitespace-nowrap shrink-0"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Difficulty / Impact Selector Pills */}
          <div className="flex flex-wrap items-center gap-0.5 p-0.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shadow-xs">
            {IMPACT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSelectImpact(opt.value)}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
                  selectedImpact === opt.value
                    ? "bg-blue-700 text-white shadow-xs e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-[var(--muted-foreground)] whitespace-nowrap pl-1 hidden lg:inline">
            <strong className="text-[var(--foreground)]">{totalFiltered}</strong> / {totalCount} runbooks
          </span>
        </div>
      </div>
    </div>
  );
}
