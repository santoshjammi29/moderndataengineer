"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Cloud,
  Database,
  ExternalLink,
  Layers,
  MessageSquare,
  Network,
  Search,
  Sparkles,
  X,
  ZoomIn,
} from "lucide-react";
import type { AzureSqlDataset, AzureSqlTopic } from "@/types/data";
import { resolveGitHubVisualAsset } from "@/lib/github-visual-assets";
import { cn } from "@/lib/utils";

export interface AzureSqlWhiteboardSummary {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  image: string;
  description: string;
  tags: string[];
  docLink?: string;
}

type ViewMode = "tracks" | "all" | "whiteboards";
type DifficultyFilter = "ALL" | "EASY" | "MEDIUM" | "HARD" | "ARCHITECT";

const DIFF_BADGE_STYLES: Record<string, string> = {
  EASY: "bg-emerald-700 text-white border-emerald-700 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]",
  MEDIUM: "bg-sky-700 text-white border-sky-700 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]",
  HARD: "bg-amber-700 text-white border-amber-700 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]",
  ARCHITECT: "bg-rose-700 text-white border-rose-700 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]",
  STAFF: "bg-purple-700 text-white border-purple-700 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]",
};

interface AzureSqlClientProps {
  dataset: AzureSqlDataset;
  whiteboards: AzureSqlWhiteboardSummary[];
}

export function AzureSqlClient({ dataset, whiteboards }: AzureSqlClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const rawView = (searchParams?.get("view") || "tracks").toLowerCase();
  const activeView: ViewMode =
    rawView === "all" || rawView === "whiteboards" ? rawView : "tracks";

  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("ALL");
  const [selectedSection, setSelectedSection] = useState<string>("ALL");
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const s of dataset.sections) {
      initial[s.sectionNum] = s.sectionNum === "01" || s.sectionNum === "03";
    }
    return initial;
  });
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [modalWb, setModalWb] = useState<AzureSqlWhiteboardSummary | null>(null);

  const wbMap = useMemo(() => {
    const m = new Map<string, AzureSqlWhiteboardSummary>();
    for (const w of whiteboards) m.set(w.id, w);
    return m;
  }, [whiteboards]);

  const setView = useCallback(
    (v: ViewMode) => {
      const params = new URLSearchParams(searchParams?.toString() || "");
      params.set("view", v);
      router.replace(`/azure-sql?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // Keyboard shortcuts: / focuses search, Escape clears/closes modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modalWb) {
          setModalWb(null);
          return;
        }
        if (document.activeElement === searchInputRef.current || query) {
          setQuery("");
          searchInputRef.current?.blur();
        }
      } else if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalWb, query]);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.topics.filter((t) => {
      if (difficulty !== "ALL" && t.difficulty !== difficulty) return false;
      if (selectedSection !== "ALL" && t.sectionNum !== selectedSection) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.definition.toLowerCase().includes(q) ||
        t.explanation.toLowerCase().includes(q) ||
        t.sectionTitle.toLowerCase().includes(q) ||
        String(t.num).includes(q) ||
        t.keyPoints.some((kp) => kp.toLowerCase().includes(q))
      );
    });
  }, [dataset.topics, difficulty, query, selectedSection]);

  const topicsBySection = useMemo(() => {
    const map = new Map<string, AzureSqlTopic[]>();
    for (const s of dataset.sections) map.set(s.sectionNum, []);
    for (const t of filteredTopics) {
      const list = map.get(t.sectionNum);
      if (list) list.push(t);
    }
    return map;
  }, [dataset.sections, filteredTopics]);

  const hasActiveFilters = Boolean(query.trim()) || difficulty !== "ALL" || selectedSection !== "ALL";

  const toggleSection = (secNum: string) =>
    setOpenSections((prev) => ({ ...prev, [secNum]: !prev[secNum] }));

  const toggleTopic = (id: string) =>
    setExpandedTopics((prev) => ({ ...prev, [id]: !prev[id] }));

  const expandAllVisible = () => {
    const nextSec: Record<string, boolean> = {};
    for (const s of dataset.sections) nextSec[s.sectionNum] = true;
    setOpenSections(nextSec);
    const nextTopics: Record<string, boolean> = {};
    for (const t of filteredTopics) nextTopics[t.id] = true;
    setExpandedTopics(nextTopics);
  };

  const collapseAll = () => {
    setOpenSections({});
    setExpandedTopics({});
  };

  const resetFilters = () => {
    setQuery("");
    setDifficulty("ALL");
    setSelectedSection("ALL");
  };

  const diffCounts = useMemo(() => {
    const counts: Record<DifficultyFilter, number> = {
      ALL: dataset.topics.length,
      EASY: 0,
      MEDIUM: 0,
      HARD: 0,
      ARCHITECT: 0,
    };
    for (const t of dataset.topics) {
      if (t.difficulty in counts) counts[t.difficulty as DifficultyFilter]++;
    }
    return counts;
  }, [dataset.topics]);

  const renderTopicCard = (topic: AzureSqlTopic) => {
    const isExpanded = Boolean(expandedTopics[topic.id]);
    const topicWbs = topic.whiteboardIds
      .map((id) => wbMap.get(id))
      .filter((w): w is AzureSqlWhiteboardSummary => Boolean(w));

    return (
      <article
        key={topic.id}
        id={topic.id}
        className="mineral-card rounded-xl hover:border-sky-500/40 transition-colors"
      >
        <div className="px-3.5 py-3 flex flex-col gap-2">
          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted-foreground)] border border-[var(--border)] shrink-0">
                #{String(topic.num).padStart(3, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-[var(--foreground)] leading-snug [overflow-wrap:anywhere]">
                  {topic.title}
                </h3>
                <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                  {topic.sectionNum}. {topic.sectionTitle}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className={cn(
                  "text-[11px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded border whitespace-nowrap shrink-0",
                  DIFF_BADGE_STYLES[topic.difficulty] || "bg-slate-700 text-white border-slate-700 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]"
                )}
              >
                {topic.difficulty}
              </span>
              <button
                type="button"
                onClick={() => toggleTopic(topic.id)}
                aria-expanded={isExpanded}
                aria-label={`${isExpanded ? "Collapse" : "Expand"} deep notes for ${topic.title}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] hover:bg-[var(--surface-3)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {isExpanded ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    Hide Notes
                  </>
                ) : (
                  <>
                    <ChevronRight className="w-3.5 h-3.5" />
                    Deep Notes
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Concise definition always visible */}
          <p className="text-xs leading-relaxed text-[var(--foreground)]/90 [overflow-wrap:anywhere]">
            {topic.definition}
          </p>

          {/* Linked whiteboard chips + cross-links */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {topicWbs.map((wb) => (
              <button
                key={wb.id}
                type="button"
                onClick={() => setModalWb(wb)}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded bg-sky-700 text-white hover:bg-sky-800 e-ink:bg-[#111111] e-ink:text-white transition-colors cursor-pointer"
                aria-label={`Preview whiteboard: ${wb.title}`}
              >
                <Network className="w-3 h-3 shrink-0" />
                <span className="[overflow-wrap:anywhere] text-left">{wb.title}</span>
              </button>
            ))}

            <Link
              href={`/concepts?q=${encodeURIComponent(topic.title)}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] hover:border-sky-500/50 transition-colors"
            >
              <BookOpen className="w-2.5 h-2.5" />
              Concept
            </Link>
            <Link
              href={`/qa-prep?q=${encodeURIComponent(topic.title)}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] hover:border-sky-500/50 transition-colors"
            >
              <MessageSquare className="w-2.5 h-2.5" />
              Q&A
            </Link>
            {topic.linkedScenarioId && (
              <Link
                href={`/architecture?q=${encodeURIComponent(topic.title)}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] hover:border-sky-500/50 transition-colors"
              >
                <Sparkles className="w-2.5 h-2.5" />
                Scenario
              </Link>
            )}
          </div>

          {/* Expandable deep explanation & key points */}
          {isExpanded && (
            <div className="mt-1 pt-2.5 border-t border-[var(--border)] space-y-2.5">
              <p className="text-xs leading-relaxed text-[var(--muted-foreground)] max-w-4xl [overflow-wrap:anywhere]">
                {topic.explanation}
              </p>

              <div className="mineral-well rounded-lg p-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5">
                  Production Key Takeaways
                </p>
                <ul className="space-y-1 text-xs text-[var(--foreground)] list-disc list-inside">
                  {topic.keyPoints.map((kp, i) => (
                    <li key={i} className="leading-relaxed [overflow-wrap:anywhere]">
                      {kp}
                    </li>
                  ))}
                </ul>
              </div>

              {topic.sources.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="text-[var(--muted-foreground)] font-medium">Reference:</span>
                  {topic.sources.map((src, i) => (
                    <a
                      key={i}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 e-ink:text-[#111111] hover:underline font-medium [overflow-wrap:anywhere]"
                    >
                      {src.title}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-3 sm:px-5 py-4 space-y-4">
      {/* Mineral Hero Header */}
      <header className="mineral-surface rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-sky-700 text-white e-ink:bg-[#111111] e-ink:text-white shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
                {dataset.title}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-0.5 [overflow-wrap:anywhere]">
                {dataset.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-sky-700 text-white font-semibold e-ink:bg-transparent e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]">
              {dataset.totalTopics} Topics
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-indigo-700 text-white font-semibold e-ink:bg-transparent e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]">
              {dataset.totalSections} Tracks
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold e-ink:bg-transparent e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]">
              {whiteboards.length} Whiteboards
            </span>
          </div>
        </div>

        {/* Synced Ecosystem Cross-links */}
        <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-[var(--border)] text-[11px]">
          <span className="text-[var(--muted-foreground)] font-medium">Synced across:</span>
          <Link
            href="/concepts?category=DATABASE%20ARCHITECTURE"
            className="text-sky-700 dark:text-sky-400 e-ink:text-[#111111] hover:underline font-medium"
          >
            Concepts Glossary
          </Link>
          <span className="text-[var(--muted-foreground)]">·</span>
          <Link
            href="/qa-prep?domain=Databases"
            className="text-sky-700 dark:text-sky-400 e-ink:text-[#111111] hover:underline font-medium"
          >
            Q&A Prep
          </Link>
          <span className="text-[var(--muted-foreground)]">·</span>
          <Link
            href="/architecture"
            className="text-sky-700 dark:text-sky-400 e-ink:text-[#111111] hover:underline font-medium"
          >
            Architecture Scenarios
          </Link>
          <span className="text-[var(--muted-foreground)]">·</span>
          <Link
            href="/whiteboards"
            className="text-sky-700 dark:text-sky-400 e-ink:text-[#111111] hover:underline font-medium"
          >
            Whiteboards Hub
          </Link>
          <span className="text-[var(--muted-foreground)]">·</span>
          <Link
            href="/sql"
            className="text-sky-700 dark:text-sky-400 e-ink:text-[#111111] hover:underline font-medium"
          >
            Interactive SQL Guide
          </Link>
        </div>
      </header>

      {/* Single-Roof View Switcher & Filter Deck */}
      <section className="mineral-well rounded-xl p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* View Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[var(--surface-1)] rounded-lg border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setView("tracks")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                activeView === "tracks"
                  ? "bg-sky-700 text-white font-semibold e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <Layers className="w-3.5 h-3.5" />
              20 Tracks
            </button>
            <button
              type="button"
              onClick={() => setView("all")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                activeView === "all"
                  ? "bg-sky-700 text-white font-semibold e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <Database className="w-3.5 h-3.5" />
              All 200 ({filteredTopics.length})
            </button>
            <button
              type="button"
              onClick={() => setView("whiteboards")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                activeView === "whiteboards"
                  ? "bg-sky-700 text-white font-semibold e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <Network className="w-3.5 h-3.5" />
              Whiteboards ({whiteboards.length})
            </button>
          </div>

          {activeView !== "whiteboards" && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={expandAllVisible}
                className="px-2.5 py-1 text-[11px] font-medium rounded border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="px-2.5 py-1 text-[11px] font-medium rounded border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          )}
        </div>

        {activeView !== "whiteboards" && (
          <>
            {/* Search & Section Selector */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 flex items-center">
                <Search className="w-3.5 h-3.5 absolute left-3 text-[var(--muted-foreground)] pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search 200 topics, definitions, DMVs, waits, patterns... (Press / to focus, Esc to clear)"
                  aria-label="Search Azure SQL 200 topics"
                  className="w-full pl-9 pr-12 py-1.5 text-xs bg-[var(--surface-1)] border border-[var(--border)] rounded-md text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search query"
                    className="absolute right-2 p-0.5 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="absolute right-2 px-1.5 py-0.5 text-[11px] font-mono bg-[var(--surface-2)] text-[var(--muted-foreground)] rounded border border-[var(--border)]">
                    /
                  </kbd>
                )}
              </div>

              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                aria-label="Filter by track section"
                className="sm:w-72 px-2.5 py-1.5 text-xs bg-[var(--surface-1)] border border-[var(--border)] rounded-md text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-sky-500"
              >
                <option value="ALL">All 20 Tracks (200 Topics)</option>
                {dataset.sections.map((s) => (
                  <option key={s.sectionNum} value={s.sectionNum}>
                    {s.sectionNum}. {s.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
              <div className="flex flex-wrap items-center gap-1">
                {(["ALL", "EASY", "MEDIUM", "HARD", "ARCHITECT"] as DifficultyFilter[]).map((d) => {
                  const active = difficulty === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={cn(
                        "px-2.5 py-0.5 text-[11px] font-semibold rounded border whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                        active
                          ? "bg-sky-700 text-white border-sky-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                          : "bg-[var(--surface-1)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--surface-3)]"
                      )}
                    >
                      {d} ({diffCounts[d]})
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-mono text-[var(--muted-foreground)]">
                  Showing {filteredTopics.length} / {dataset.totalTopics}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-rose-700 dark:text-rose-400 e-ink:text-[#111111] hover:underline font-medium cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </section>

      {/* Main Content */}
      {activeView === "whiteboards" ? (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {whiteboards.map((wb) => {
            const asset = resolveGitHubVisualAsset(wb.image, "light");
            return (
              <div
                key={wb.id}
                className="mineral-card rounded-xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setModalWb(wb)}
                  className="relative group bg-white border-b border-[var(--border)] overflow-hidden text-left cursor-pointer"
                  aria-label={`Open full preview of ${wb.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.rawUrl}
                    alt={wb.title}
                    loading="lazy"
                    className="w-full h-44 object-contain bg-white"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded bg-slate-900/80 text-white opacity-90 group-hover:opacity-100">
                    <ZoomIn className="w-3 h-3" />
                    Preview
                  </span>
                </button>
                <div className="p-3.5 flex flex-col gap-1.5 flex-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 e-ink:text-[#111111]">
                    {wb.category}
                  </span>
                  <h2 className="text-base sm:text-lg font-semibold text-[var(--foreground)] leading-snug [overflow-wrap:anywhere]">
                    {wb.title}
                  </h2>
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere] flex-1">
                    {wb.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)] mt-1">
                    <button
                      type="button"
                      onClick={() => setModalWb(wb)}
                      className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 e-ink:text-[#111111] hover:underline cursor-pointer"
                    >
                      Open Zoom
                    </button>
                    <span className="text-[var(--muted-foreground)]">·</span>
                    <Link
                      href={`/whiteboards`}
                      className="text-[11px] font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:underline"
                    >
                      Whiteboards Hub
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      ) : activeView === "tracks" ? (
        <section className="space-y-3">
          {dataset.sections.map((sec) => {
            const secTopics = topicsBySection.get(sec.sectionNum) || [];
            if (hasActiveFilters && secTopics.length === 0) return null;
            const isOpen = hasActiveFilters ? true : Boolean(openSections[sec.sectionNum]);
            const secWbs = sec.defaultWhiteboards
              .map((id) => wbMap.get(id))
              .filter((w): w is AzureSqlWhiteboardSummary => Boolean(w));

            return (
              <div
                key={sec.sectionNum}
                className="mineral-surface rounded-2xl overflow-hidden"
              >
                <div className="px-4 py-3 bg-[var(--surface-1)] flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.sectionNum)}
                    aria-expanded={isOpen}
                    className="flex items-start gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 mt-1 text-sky-700 dark:text-sky-400 e-ink:text-[#111111] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 mt-1 text-[var(--muted-foreground)] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)] [overflow-wrap:anywhere]">
                        <span className="font-mono text-sky-700 dark:text-sky-400 e-ink:text-[#111111] mr-1.5">
                          {sec.sectionNum}.
                        </span>
                        {sec.title}
                        <span className="ml-2 font-mono text-xs font-normal text-[var(--muted-foreground)]">
                          ({secTopics.length} topics)
                        </span>
                      </h2>
                      <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5 [overflow-wrap:anywhere]">
                        {sec.summary}
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {secWbs.map((wb) => (
                      <button
                        key={wb.id}
                        type="button"
                        onClick={() => setModalWb(wb)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-indigo-700 text-white hover:bg-indigo-800 e-ink:bg-[#111111] e-ink:text-white whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                      >
                        <Network className="w-3 h-3 shrink-0" />
                        Whiteboard
                      </button>
                    ))}
                  </div>
                </div>

                {isOpen && (
                  <div className="p-3 grid grid-cols-1 xl:grid-cols-2 gap-2.5">
                    {secTopics.map(renderTopicCard)}
                  </div>
                )}
              </div>
            );
          })}

          {filteredTopics.length === 0 && (
            <div className="mineral-card rounded-2xl p-8 text-center">
              <p className="text-sm text-[var(--muted-foreground)]">
                No topics match your current filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 px-3 py-1 text-xs font-semibold rounded bg-sky-700 text-white hover:bg-sky-800 e-ink:bg-[#111111] e-ink:text-white cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="grid grid-cols-1 xl:grid-cols-2 3xl:grid-cols-3 gap-2.5">
          {filteredTopics.map(renderTopicCard)}
          {filteredTopics.length === 0 && (
            <div className="mineral-card col-span-full rounded-2xl p-8 text-center">
              <p className="text-sm text-[var(--muted-foreground)]">
                No topics match your current filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 px-3 py-1 text-xs font-semibold rounded bg-sky-700 text-white hover:bg-sky-800 e-ink:bg-[#111111] e-ink:text-white cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      )}

      {/* Whiteboard Preview Modal */}
      {modalWb && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={modalWb.title}
          onClick={() => setModalWb(null)}
        >
          <div
            className="mineral-surface relative w-full max-w-6xl max-h-[92vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2.5 border-b border-[var(--border)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[var(--foreground)] [overflow-wrap:anywhere]">
                  {modalWb.title}
                </h2>
                {modalWb.subtitle && (
                  <p className="text-[11px] text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                    {modalWb.subtitle}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/whiteboards"
                  className="px-2.5 py-1 text-[11px] font-semibold rounded bg-sky-700 text-white hover:bg-sky-800 e-ink:bg-[#111111] e-ink:text-white whitespace-nowrap shrink-0"
                >
                  Open in Hub
                </Link>
                <button
                  type="button"
                  onClick={() => setModalWb(null)}
                  aria-label="Close whiteboard preview"
                  className="p-1.5 rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] hover:bg-[var(--surface-3)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-3 bg-white overflow-auto flex-1 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveGitHubVisualAsset(modalWb.image, "light").rawUrl}
                alt={modalWb.title}
                className="max-w-full max-h-[75vh] object-contain"
              />
            </div>

            <div className="px-4 py-2 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)] flex flex-wrap items-center justify-between gap-2">
              <span className="break-words">{modalWb.description}</span>
              {modalWb.docLink && (
                <a
                  href={modalWb.docLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:underline font-medium shrink-0"
                >
                  Official Docs
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
