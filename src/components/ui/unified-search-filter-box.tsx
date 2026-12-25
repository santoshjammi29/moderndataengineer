"use client";

import React, { useRef, useEffect, useState, useId } from "react";
import {
  Search,
  X,
  SlidersHorizontal,
  ChevronUp,
  RotateCcw,
  BookOpen,
  Zap,
  Shuffle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterOption {
  id: string;
  label: string;
  shortLabel?: string;
  emoji?: string;
  icon?: React.ReactNode;
  count?: number;
  badgeColor?: string;
  description?: string;
}

export interface FilterLevel {
  id: string;
  title: string;
  shortTitle?: string;
  icon?: React.ReactNode;
  options: FilterOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  /**
   * Layout style for options:
   * - 'chips': wrapping responsive pills with counts (great for tech/categories)
   * - 'grid': multi-column responsive grid (great for archetypes/specs, eliminates single vertical scroll)
   * - 'segmented': tight segmented pill group (great for difficulty: ALL/EASY/MED/HARD/ARCH)
   */
  layout?: "chips" | "grid" | "segmented";
  /** Columns for grid layout: defaults to responsive 2 sm:3 md:4 lg:5 */
  columns?: 2 | 3 | 4 | 5;
  accentColor?: "blue" | "purple" | "emerald" | "amber" | "cyan" | "indigo";
}

export interface ActiveFilterItem {
  id: string;
  label: string;
  onRemove: () => void;
  color?: string;
}

export interface SearchActionButtons {
  readAll?: {
    isActive: boolean;
    onToggle: () => void;
    label?: string;
    shortcut?: string;
    count?: number;
  };
  studyMode?: {
    isActive: boolean;
    onToggle: () => void;
    label?: string;
  };
  expandCollapse?: {
    onExpandAll: () => void;
    onCollapseAll: () => void;
  };
  shuffle?: {
    isShuffled: boolean;
    onShuffle: () => void;
    onReset?: () => void;
    label?: string;
    statusAnnouncement?: string;
  };
  customActions?: React.ReactNode;
}

export interface UnifiedSearchFilterBoxProps {
  /** Search query state */
  searchQuery: string;
  /** Callback on search change */
  onSearchChange: (value: string) => void;
  /** Input placeholder */
  searchPlaceholder?: string;
  /** Match count and total count */
  matchCount?: number;
  totalCount?: number;
  countUnit?: string;
  /** Filter levels array */
  levels: FilterLevel[];
  /** Active filter chips for summary */
  activeFilters?: ActiveFilterItem[];
  /** Reset all filters callback */
  onResetAll?: () => void;
  /** Flag if any filter is active */
  hasActiveFilters?: boolean;
  /** Action buttons */
  actions?: SearchActionButtons;
  /** Color theme accent */
  themeAccent?: "blue" | "purple" | "emerald" | "cyan";
  /** Custom extra classes */
  className?: string;
  /** Custom view switcher or sub-header row */
  subHeader?: React.ReactNode;
}

export function UnifiedSearchFilterBox({
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search questions, syntax, mechanisms...",
  matchCount,
  totalCount,
  countUnit = "items",
  levels,
  activeFilters = [],
  onResetAll,
  hasActiveFilters = false,
  actions,
  themeAccent = "blue",
  className,
  subHeader,
}: UnifiedSearchFilterBoxProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // Global Keyboard Shortcut: '/' to focus search, 'Escape' to clear/blur
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.key === "Escape" && e.target === searchInputRef.current) {
          if (searchQuery) {
            onSearchChange("");
          } else {
            searchInputRef.current?.blur();
          }
        }
        return;
      }

      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchQuery, onSearchChange]);

  const accentStyles = {
    blue: {
      border: "focus-within:border-blue-500/60 focus-within:ring-blue-500/20",
      activeBg: "bg-blue-700 border-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]",
      badge: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
      indicator: "text-blue-500",
    },
    purple: {
      border: "focus-within:border-purple-500/60 focus-within:ring-purple-500/20",
      activeBg: "bg-purple-700 border-purple-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]",
      badge: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
      indicator: "text-purple-500",
    },
    emerald: {
      border: "focus-within:border-emerald-500/60 focus-within:ring-emerald-500/20",
      activeBg: "bg-emerald-700 border-emerald-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]",
      badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
      indicator: "text-emerald-500",
    },
    cyan: {
      border: "focus-within:border-cyan-500/60 focus-within:ring-cyan-500/20",
      activeBg: "bg-cyan-700 border-cyan-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]",
      badge: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
      indicator: "text-cyan-500",
    },
  }[themeAccent];

  // Helper to get active style for an option based on level accent
  const _getOptionActiveStyle = (
    levelAccent?: "blue" | "purple" | "emerald" | "amber" | "cyan" | "indigo",
    optBadgeColor?: string
  ) => {
    if (optBadgeColor && optBadgeColor.includes("bg-")) {
      return optBadgeColor;
    }
    const color = levelAccent || themeAccent;
    switch (color) {
      case "purple":
        return "bg-purple-700 border-purple-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "emerald":
        return "bg-emerald-700 border-emerald-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "amber":
        return "bg-amber-700 border-amber-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "cyan":
        return "bg-cyan-700 border-cyan-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "indigo":
        return "bg-indigo-700 border-indigo-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "blue":
      default:
        return "bg-blue-700 border-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
    }
  };

  const _getDifficultyColor = (id: string, isSelected: boolean) => {
    if (!isSelected) {
      return "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]";
    }
    const upper = id.toUpperCase();
    switch (upper) {
      case "EASY":
      case "BEGINNER":
        return "bg-emerald-700 text-white border-emerald-700 shadow-xs font-bold e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "MEDIUM":
      case "INTERMEDIATE":
        return "bg-sky-700 text-white border-sky-700 shadow-xs font-bold e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "HARD":
      case "ADVANCED":
        return "bg-amber-700 text-white border-amber-700 shadow-xs font-bold e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "ARCHITECT":
        return "bg-purple-700 text-white border-purple-700 shadow-xs font-bold e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]";
      case "ALL":
      default:
        return accentStyles.activeBg;
    }
  };

  const displayedLevels = levels;

  return (
    <section
      role="search"
      aria-label="Unified Search and Multi-Level Filter Hub"
      className={cn(
        "mineral-surface rounded-2xl transition-all",
        accentStyles.border,
        className
      )}
    >
      {/* ─── LEVEL 0: UNIFIED COMMAND & SEARCH BAR ─── */}
      <div className="p-2.5 sm:p-3 flex flex-col md:flex-row items-stretch md:items-center gap-2">
        {/* Search Input Box */}
        <div className="relative flex-1 min-w-0 sm:min-w-[220px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] shrink-0 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id={inputId}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="mineral-well w-full pl-9 pr-20 py-1.5 rounded-lg text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] outline-none focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
            aria-label="Search items"
          />

          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("");
                  searchInputRef.current?.focus();
                }}
                className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                aria-label="Clear search query"
                title="Clear search query (Esc)"
              >
                <X size={13} />
              </button>
            ) : (
              <kbd
                className="hidden sm:inline-flex items-center justify-center font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-1)] text-[var(--muted-foreground)] select-none"
                title="Press / to focus search"
              >
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Action Controls & Result Counter */}
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-between md:justify-end">
          {/* Matched Count Badge */}
          {matchCount !== undefined && (
            <div className="mineral-well px-2.5 py-1 rounded-xl text-xs font-semibold text-[var(--foreground)] whitespace-nowrap shrink-0 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse e-ink:bg-[#111111]" />
              <span>
                <strong className="font-mono">{matchCount.toLocaleString()}</strong>
                {totalCount !== undefined && (
                  <span className="text-[var(--muted-foreground)] font-normal text-[11px] ml-1">
                    / {totalCount.toLocaleString()}
                  </span>
                )}{" "}
                <span className="text-[var(--muted-foreground)] text-[11px]">{countUnit}</span>
              </span>
            </div>
          )}

          {/* Action: Read All Toggle */}
          {actions?.readAll && (
            <button
              type="button"
              onClick={actions.readAll.onToggle}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0",
                actions.readAll.isActive
                  ? "bg-emerald-700 border-emerald-700 text-white shadow-emerald-700/20 font-bold e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                  : "mineral-well text-[var(--foreground)] hover:bg-[var(--surface-3)]"
              )}
              title="Toggle Read All continuous mode (Shortcut: Shift + E)"
              aria-pressed={actions.readAll.isActive}
            >
              <BookOpen size={13} className={cn(actions.readAll.isActive && "animate-pulse")} />
              <span>{actions.readAll.label || (actions.readAll.isActive ? "Reading All" : "Read All")}</span>
              {actions.readAll.shortcut && (
                <kbd className="hidden lg:inline-block text-[11px] px-1 py-0.2 rounded bg-black/20 text-current border border-white/20 font-mono ml-0.5">
                  {actions.readAll.shortcut}
                </kbd>
              )}
              {actions.readAll.isActive && (
                <span className="px-1 py-0.2 rounded-full bg-emerald-800 text-[11px] text-white font-mono e-ink:bg-white e-ink:text-[#111111]">
                  ON
                </span>
              )}
            </button>
          )}

          {/* Action: Study Mode Toggle */}
          {actions?.studyMode && (
            <button
              type="button"
              onClick={actions.studyMode.onToggle}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0",
                actions.studyMode.isActive
                  ? "bg-purple-700 border-purple-700 text-white font-bold e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                  : "mineral-well text-[var(--foreground)] hover:bg-[var(--surface-3)]"
              )}
              title="Toggle Flashcard Study Mode"
              aria-pressed={actions.studyMode.isActive}
            >
              <Zap size={13} />
              <span>{actions.studyMode.label || (actions.studyMode.isActive ? "Exit Study" : "Study Mode")}</span>
            </button>
          )}

          {/* Action: Shuffle Button */}
          {actions?.shuffle && (
            <div className="inline-flex items-center gap-1 shrink-0">
              {actions.shuffle.statusAnnouncement && (
                <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
                  {actions.shuffle.statusAnnouncement}
                </div>
              )}
              <button
                type="button"
                onClick={actions.shuffle.onShuffle}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-indicator)]",
                  actions.shuffle.isShuffled
                    ? "bg-purple-700 border-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                    : "mineral-well text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                )}
                aria-label={actions.shuffle.label || (actions.shuffle.isShuffled ? "Reshuffle items order" : "Shuffle items order")}
                title={actions.shuffle.label || (actions.shuffle.isShuffled ? "Reshuffle items order" : "Shuffle items order")}
              >
                <Shuffle size={12} className={cn(actions.shuffle.isShuffled && "rotate-180 transition-transform duration-300 motion-reduce:transition-none")} aria-hidden="true" />
                <span>{actions.shuffle.label || (actions.shuffle.isShuffled ? "Reshuffle" : "Shuffle")}</span>
              </button>
              {actions.shuffle.isShuffled && actions.shuffle.onReset && (
                <button
                  type="button"
                  onClick={actions.shuffle.onReset}
                  className="px-2 py-1 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
                  title="Reset to default canonical order"
                  aria-label="Reset to default canonical order"
                >
                  Reset
                </button>
              )}
            </div>
          )}

          {/* Action: Expand / Collapse All */}
          {actions?.expandCollapse && (
            <div className="mineral-well hidden sm:inline-flex items-center gap-0.5 p-0.5 rounded-xl shrink-0">
              <button
                type="button"
                onClick={actions.expandCollapse.onExpandAll}
                className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-all cursor-pointer whitespace-nowrap shrink-0"
                title="Expand all cards"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={actions.expandCollapse.onCollapseAll}
                className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-all cursor-pointer whitespace-nowrap shrink-0"
                title="Collapse all cards"
              >
                Collapse All
              </button>
            </div>
          )}

          {/* Custom Action Slots */}
          {actions?.customActions}

          {/* Expand/Collapse Filters Deck Button */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="mineral-well p-1.5 rounded-xl hover:bg-[var(--surface-3)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-all cursor-pointer shrink-0"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Collapse filter levels" : "Expand filter levels"}
            title={isExpanded ? "Collapse filter levels" : "Expand filter levels"}
          >
            {isExpanded ? <ChevronUp size={15} /> : <SlidersHorizontal size={15} />}
          </button>
        </div>
      </div>

      {/* Optional Sub-header */}
      {subHeader && <div className="px-3 pb-2 border-b border-[var(--border)]">{subHeader}</div>}

      {/* ─── WRAPPING HORIZONTAL FILTER SLICERS ─── */}
      {isExpanded && levels.length > 0 && (
        <div className="border-t border-[var(--border)] p-2.5 sm:p-3 space-y-2.5">
          {displayedLevels.map((level, levelIdx) => (
            <div
              key={level.id}
              className={cn(
                "space-y-1.5",
                levelIdx > 0 && "pt-2 border-t border-[var(--border)]/60"
              )}
            >
              {/* Level Header Label */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--foreground)] min-w-0">
                  {level.icon}
                  <span className="tracking-wide">{level.title}</span>
                  <span className="text-[11px] font-normal text-[var(--muted-foreground)]">
                    ({level.options.length})
                  </span>
                </div>

                {level.selectedId !== "ALL" && level.selectedId !== "" && (
                  <button
                    type="button"
                    onClick={() => level.onSelect("ALL")}
                    className="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--text-link)] underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Wrapping Pill Track Container — never clips pills mid-word */}
              <div
                role="radiogroup"
                aria-label={level.title}
                className="mineral-well flex flex-wrap items-center gap-1 p-1 rounded-xl max-w-full"
              >
                {level.options.map((opt) => {
                  const isSelected = level.selectedId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => level.onSelect(opt.id)}
                      title={opt.description || opt.label}
                      className={cn(
                        "px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0",
                        isSelected
                          ? "bg-blue-700 text-white shadow-xs font-bold e-ink:bg-[#111111] e-ink:text-white"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]/60 font-medium"
                      )}
                    >
                      {opt.emoji && <span className="shrink-0">{opt.emoji}</span>}
                      {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                      <span>{opt.shortLabel || opt.label}</span>
                      {opt.count !== undefined && (
                        <span
                          className={cn(
                            "text-[11px] px-1.5 py-0.2 rounded-full font-mono shrink-0 ml-0.5",
                            isSelected
                              ? "bg-white/20 text-white font-bold e-ink:bg-white e-ink:text-[#111111]"
                              : "bg-[var(--surface-3)] text-[var(--muted-foreground)] e-ink:bg-white e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]/30"
                          )}
                        >
                          {opt.count.toLocaleString()}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── ACTIVE FILTER CHIPS & RESET ROW ─── */}
      {(hasActiveFilters || activeFilters.length > 0) && (
        <div className="flex items-center gap-1.5 flex-wrap px-3 py-2 border-t border-[var(--border)]/70 bg-[var(--surface-2)]/60 rounded-b-2xl text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] flex items-center gap-1 mr-1">
            <SlidersHorizontal size={11} /> Active:
          </span>

          {activeFilters.map((af) => (
            <button
              key={af.id}
              type="button"
              onClick={af.onRemove}
              aria-label={`Remove filter: ${af.label}`}
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium transition-all cursor-pointer hover:opacity-80 shadow-2xs e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111]",
                af.color || "bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-400"
              )}
              title={`Remove filter: ${af.label}`}
            >
              <span>{af.label}</span>
              <X size={11} aria-hidden="true" />
            </button>
          ))}

          {onResetAll && (
            <button
              type="button"
              onClick={onResetAll}
              className="text-[11px] text-[var(--muted-foreground)] hover:text-amber-600 dark:hover:text-amber-400 underline cursor-pointer ml-1 font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <RotateCcw size={11} />
              <span>Reset all</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
