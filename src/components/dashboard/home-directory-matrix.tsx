"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronRight, Compass, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CURRICULUM_SECTIONS,
  RESOURCE_FOOTER_ITEMS,
  UTILITY_NAV_ITEMS,
} from "@/data/navigation-data";

const SECTION_BADGE_CLASSES: Record<string, string> = {
  learn: "bg-indigo-700 text-white",
  platforms: "bg-blue-700 text-white",
  design: "bg-purple-700 text-white",
  operate: "bg-teal-700 text-white",
  interviews: "bg-amber-700 text-white",
};

interface HomeDirectoryMatrixProps {
  embedded?: boolean;
}

export function HomeDirectoryMatrix({ embedded = false }: HomeDirectoryMatrixProps) {
  const [filterText, setFilterText] = useState("");
  const [expandAllSubpages, setExpandAllSubpages] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const isFiltering = filterText.trim().length > 0;

  const toggleItemSubpages = (id: string) => {
    setExpandedItems((prev) => {
      const current = expandAllSubpages ? prev[id] !== false : Boolean(prev[id]);
      return { ...prev, [id]: !current };
    });
  };

  const toggleAllSubpages = () => {
    const next = !expandAllSubpages;
    setExpandAllSubpages(next);
    setExpandedItems({});
  };

  const totalCounts = useMemo(() => {
    let pages = 0;
    let subpages = 0;
    for (const section of CURRICULUM_SECTIONS) {
      pages += section.items.length;
      for (const item of section.items) {
        subpages += item.subItems?.length || 0;
      }
    }
    pages += UTILITY_NAV_ITEMS.length + RESOURCE_FOOTER_ITEMS.length;
    for (const item of [...UTILITY_NAV_ITEMS, ...RESOURCE_FOOTER_ITEMS]) {
      subpages += item.subItems?.length || 0;
    }
    return { pages, subpages };
  }, []);

  const utilityItems = useMemo(() => [...UTILITY_NAV_ITEMS, ...RESOURCE_FOOTER_ITEMS], []);

  const filteredUtilities = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return utilityItems;
    return utilityItems
      .map((item) => {
        const itemMatches =
          "utilities & resources".includes(q) ||
          item.label.toLowerCase().includes(q) ||
          (item.shortLabel && item.shortLabel.toLowerCase().includes(q)) ||
          item.href.toLowerCase().includes(q);
        const matchedSubs = item.subItems?.filter(
          (sub) =>
            itemMatches ||
            sub.label.toLowerCase().includes(q) ||
            sub.href.toLowerCase().includes(q)
        );
        if (itemMatches || (matchedSubs && matchedSubs.length > 0)) {
          return {
            ...item,
            subItems: itemMatches ? item.subItems : matchedSubs,
          };
        }
        return null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [filterText, utilityItems]);

  const filteredSections = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return CURRICULUM_SECTIONS;

    return CURRICULUM_SECTIONS.map((section) => {
      const sectionMatches =
        section.title.toLowerCase().includes(q) ||
        (section.badge && section.badge.toLowerCase().includes(q));

      const matchedItems = section.items
        .map((item) => {
          const itemMatches =
            sectionMatches ||
            item.label.toLowerCase().includes(q) ||
            (item.shortLabel && item.shortLabel.toLowerCase().includes(q)) ||
            item.href.toLowerCase().includes(q) ||
            (item.subGroup && item.subGroup.toLowerCase().includes(q));
          const matchedSubs = item.subItems?.filter(
            (sub) =>
              itemMatches ||
              sub.label.toLowerCase().includes(q) ||
              sub.href.toLowerCase().includes(q)
          );
          if (itemMatches || (matchedSubs && matchedSubs.length > 0)) {
            return {
              ...item,
              subItems: itemMatches ? item.subItems : matchedSubs,
            };
          }
          return null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      return { ...section, items: matchedItems };
    }).filter((section) => section.items.length > 0);
  }, [filterText]);

  const isItemSubExpanded = (id: string, hasSubItems: boolean) => {
    if (!hasSubItems) return false;
    if (isFiltering) return true;
    if (id in expandedItems) return expandedItems[id];
    return expandAllSubpages;
  };

  return (
    <section
      id="all-pages-directory"
      className={cn(
        embedded
          ? "space-y-4"
          : "mineral-surface rounded-2xl p-4 sm:p-5 space-y-4"
      )}
      aria-labelledby={embedded ? undefined : "directory-matrix-heading"}
      aria-label={embedded ? "Every Page and Subpage Directory" : undefined}
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {!embedded ? (
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
                <Compass size={12} aria-hidden="true" />
                <span>1-Click Directory</span>
              </span>
              <h2
                id="directory-matrix-heading"
                className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)]"
              >
                Every Page &amp; Subpage
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
              {totalCounts.pages} route hubs and {totalCounts.subpages} direct subpages across all 5 study pillars and utilities.
            </p>
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] min-w-0">
            {totalCounts.pages} route hubs and {totalCounts.subpages} direct subpages across all 5 study pillars and utilities.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleAllSubpages}
            aria-pressed={expandAllSubpages}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap",
              expandAllSubpages
                ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                : "mineral-well text-[var(--foreground)] hover:bg-[var(--surface-3)] e-ink:border-[#111111] e-ink:text-[#111111]"
            )}
          >
            {expandAllSubpages ? (
              <ChevronDown size={13} aria-hidden="true" />
            ) : (
              <ChevronRight size={13} aria-hidden="true" />
            )}
            <span>{expandAllSubpages ? "Collapse subpages" : "Expand all subpages"}</span>
          </button>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Jump to any page or tab..."
              aria-label="Filter pages and subpages"
              className="mineral-well w-full rounded-lg py-1.5 pl-8 pr-7 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--border-interactive)] focus:outline-none"
            />
            {filterText && (
              <button
                type="button"
                onClick={() => setFilterText("")}
                aria-label="Clear directory filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Curriculum Grid */}
      {filteredSections.length === 0 && filteredUtilities.length === 0 ? (
        <div className="mineral-well rounded-xl border border-dashed p-5 text-center text-xs text-[var(--muted-foreground)]">
          No pages or subpages match &ldquo;{filterText}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredSections.map((section) => {
            const badgeClass = SECTION_BADGE_CLASSES[section.id] || "bg-indigo-700 text-white";
            let lastSubGroup: string | undefined;
            return (
              <div
                key={section.id}
                className="mineral-well flex flex-col gap-2.5 rounded-xl p-3.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--mineral-border,var(--border))] pb-2">
                  <h3 className="text-sm font-bold text-[var(--foreground)]">
                    {section.title}
                  </h3>
                  {section.badge && (
                    <span className={cn("inline-flex items-center rounded px-2 py-0.5 text-[11px] font-bold shrink-0 e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]", badgeClass)}>
                      {section.badge}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
                    const subExpanded = isItemSubExpanded(item.id, hasSubItems);
                    const showSubGroupHeader =
                      Boolean(item.subGroup) && item.subGroup !== lastSubGroup;
                    if (item.subGroup) {
                      lastSubGroup = item.subGroup;
                    }

                    return (
                      <div key={item.id} className="space-y-1.5 min-w-0">
                        {showSubGroupHeader && (
                          <div className="pt-1 text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                            {item.subGroup}
                          </div>
                        )}
                        <div className="flex items-stretch gap-1.5 min-w-0">
                          <Link
                            prefetch={false}
                            href={item.href}
                            className="mineral-card group flex flex-1 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-bold text-[var(--foreground)] min-w-0"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <Icon size={14} className="shrink-0 text-[var(--text-link)]" aria-hidden="true" />
                              <span className="[overflow-wrap:anywhere]">{item.label}</span>
                            </span>
                            <span className="flex items-center gap-1.5 shrink-0">
                              {item.pill?.text && (
                                <span className="mineral-well rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--muted-foreground)]">
                                  {item.pill.text}
                                </span>
                              )}
                              <ArrowRight size={12} className="text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]" aria-hidden="true" />
                            </span>
                          </Link>

                          {hasSubItems && item.subItems && (
                            <button
                              type="button"
                              onClick={() => toggleItemSubpages(item.id)}
                              aria-expanded={subExpanded}
                              aria-label={`${subExpanded ? "Hide" : "Show"} ${item.subItems.length} subpages for ${item.label}`}
                              className={cn(
                                "inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap",
                                subExpanded
                                  ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                                  : "mineral-card text-[var(--muted-foreground)] hover:text-[var(--foreground)] e-ink:text-[#111111]"
                              )}
                            >
                              <span className="font-mono">{item.subItems.length}</span>
                              {subExpanded ? (
                                <ChevronDown size={12} aria-hidden="true" />
                              ) : (
                                <ChevronRight size={12} aria-hidden="true" />
                              )}
                            </button>
                          )}
                        </div>

                        {hasSubItems && subExpanded && item.subItems && (
                          <div className="flex flex-wrap gap-1.5 pl-1">
                            {item.subItems.map((sub) => (
                              <Link
                                key={`${item.id}-${sub.href}`}
                                prefetch={false}
                                href={sub.href}
                                className="mineral-card inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--foreground)]"
                              >
                                <span>{sub.label}</span>
                                {sub.badge && (
                                  <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                                    {sub.badge}
                                  </span>
                                )}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredUtilities.length > 0 && (
            <div className="mineral-well flex flex-col gap-2.5 rounded-xl p-3.5 min-w-0">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--mineral-border,var(--border))] pb-2">
                <h3 className="text-sm font-bold text-[var(--foreground)]">
                  Utilities &amp; Resources
                </h3>
                <span className="inline-flex items-center rounded bg-slate-700 px-2 py-0.5 text-[11px] font-bold text-white shrink-0 e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
                  Tools
                </span>
              </div>

              <div className="space-y-2">
                {filteredUtilities.map((item) => {
                  const Icon = item.icon;
                  const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
                  const subExpanded = isItemSubExpanded(item.id, hasSubItems);
                  return (
                    <div key={item.id} className="space-y-1.5 min-w-0">
                      <div className="flex items-stretch gap-1.5 min-w-0">
                        <Link
                          prefetch={false}
                          href={item.href}
                          className="mineral-card group flex flex-1 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-bold text-[var(--foreground)] min-w-0"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon size={14} className="shrink-0 text-[var(--text-link)]" aria-hidden="true" />
                            <span className="[overflow-wrap:anywhere]">{item.label}</span>
                          </span>
                          <ArrowRight size={12} className="text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] shrink-0" aria-hidden="true" />
                        </Link>
                        {hasSubItems && item.subItems && (
                          <button
                            type="button"
                            onClick={() => toggleItemSubpages(item.id)}
                            aria-expanded={subExpanded}
                            aria-label={`${subExpanded ? "Hide" : "Show"} ${item.subItems.length} subpages for ${item.label}`}
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap",
                              subExpanded
                                ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                                : "mineral-card text-[var(--muted-foreground)] hover:text-[var(--foreground)] e-ink:text-[#111111]"
                            )}
                          >
                            <span className="font-mono">{item.subItems.length}</span>
                            {subExpanded ? (
                              <ChevronDown size={12} aria-hidden="true" />
                            ) : (
                              <ChevronRight size={12} aria-hidden="true" />
                            )}
                          </button>
                        )}
                      </div>
                      {hasSubItems && subExpanded && item.subItems && (
                        <div className="flex flex-wrap gap-1.5 pl-1">
                          {item.subItems.map((sub) => (
                            <Link
                              key={`${item.id}-${sub.href}`}
                              prefetch={false}
                              href={sub.href}
                              className="mineral-card inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--foreground)]"
                            >
                              <span>{sub.label}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
