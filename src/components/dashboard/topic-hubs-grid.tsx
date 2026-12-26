"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { DOMAIN_HUB_GROUPS } from "@/data/navigation-data";

const ACCENT_BADGES: Record<string, string> = {
  blue: "bg-blue-700 text-white",
  indigo: "bg-indigo-700 text-white",
  teal: "bg-teal-700 text-white",
  amber: "bg-amber-700 text-white",
  emerald: "bg-emerald-700 text-white",
  purple: "bg-purple-700 text-white",
};

interface TopicHubsGridProps {
  embedded?: boolean;
}

export function TopicHubsGrid({ embedded = false }: TopicHubsGridProps) {
  const [selectedCluster, setSelectedCluster] = useState<string>("all");

  const visibleGroups =
    selectedCluster === "all"
      ? DOMAIN_HUB_GROUPS
      : DOMAIN_HUB_GROUPS.filter((g) => g.id === selectedCluster);

  const totalHubCount = DOMAIN_HUB_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  const clusterCount = DOMAIN_HUB_GROUPS.length;

  return (
    <section
      className={cn(
        embedded
          ? "space-y-4"
          : "mineral-surface rounded-2xl p-4 sm:p-5 space-y-4"
      )}
      aria-labelledby={embedded ? undefined : "topic-hubs-grid-heading"}
      aria-label={embedded ? "Engineering Domain Hubs" : undefined}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {!embedded ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
              <Compass size={14} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="topic-hubs-grid-heading"
                className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)] text-balance"
              >
                Engineering Domain Hubs ({totalHubCount})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Grouped into {clusterCount} technical clusters across platforms, languages &amp; formats, compute &amp; AI, architecture, and operations.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] min-w-0">
            {totalHubCount} engineering hubs grouped into {clusterCount} technical clusters across platforms, languages &amp; formats, compute &amp; AI, architecture, and operations.
          </p>
        )}

        <Link
          prefetch={false}
          href="/labs"
          className="mineral-well inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--text-link)] hover:border-[var(--border-hover)] transition-[border-color,background-color] duration-150 whitespace-nowrap shrink-0 self-start md:self-auto e-ink:border-[#111111] e-ink:text-[#111111]"
        >
          <Wrench size={13} aria-hidden="true" />
          <span>Open 12 interactive calculators</span>
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>

      {/* Cluster Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter domain hub clusters"
        className="mineral-well flex flex-wrap items-center gap-1.5 rounded-xl p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCluster === "all"}
          onClick={() => setSelectedCluster("all")}
          className={cn(
            "rounded-lg px-3 py-1 text-xs font-semibold transition-[background-color,color] duration-150 cursor-pointer whitespace-nowrap",
            selectedCluster === "all"
              ? "bg-blue-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
              : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] e-ink:text-[#111111]"
          )}
        >
          All {clusterCount} Clusters
        </button>
        {DOMAIN_HUB_GROUPS.map((group) => {
          const isSelected = selectedCluster === group.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedCluster(group.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-[background-color,color] duration-150 cursor-pointer whitespace-nowrap",
                isSelected
                  ? "bg-blue-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] e-ink:text-[#111111]"
              )}
            >
              <span>{group.shortTitle}</span>
              <span
                className={cn(
                  "font-mono text-[11px]",
                  isSelected
                    ? "text-white/90 e-ink:text-white"
                    : "text-[var(--muted-foreground)] e-ink:text-[#111111]"
                )}
              >
                {group.items.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grouped Cluster Grid */}
      <div
        className={cn(
          "grid gap-3.5",
          visibleGroups.length === 1 ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-2"
        )}
      >
        {visibleGroups.map((group) => {
          const badgeClass = ACCENT_BADGES[group.accentColor] || "bg-blue-700 text-white";
          return (
            <div
              key={group.id}
              className="mineral-well rounded-xl p-3.5 space-y-3 min-w-0"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[var(--mineral-border,var(--border))] pb-2">
                <div className="min-w-0 space-y-0.5">
                  <h3 className="text-sm font-bold text-[var(--foreground)] text-balance">
                    {group.title}
                  </h3>
                  <p className="text-[11px] text-[var(--muted-foreground)] text-pretty [overflow-wrap:anywhere]">
                    {group.description}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold shrink-0 e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]",
                    badgeClass
                  )}
                >
                  {group.items.length} hubs
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.items.map((hub) => {
                  const Icon = hub.icon;
                  return (
                    <Link
                      key={hub.href}
                      prefetch={false}
                      href={hub.href}
                      className="mineral-card group flex items-start justify-between gap-2 rounded-lg p-2.5 min-w-0"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <Icon
                          size={14}
                          className="shrink-0 mt-0.5 text-[var(--text-link)]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-xs font-semibold leading-tight text-[var(--foreground)] group-hover:text-[var(--text-link)] [overflow-wrap:anywhere]">
                            {hub.label}
                          </div>
                          {hub.badge && (
                            <div className="text-[11px] font-mono leading-snug text-[var(--muted-foreground)]">
                              {hub.badge}
                            </div>
                          )}
                        </div>
                      </div>
                      <ArrowRight
                        size={12}
                        className="shrink-0 mt-0.5 text-[var(--muted-foreground)] group-hover:text-[var(--text-link)]"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
