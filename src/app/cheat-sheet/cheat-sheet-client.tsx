"use client";

import React, { useState, useMemo, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Terminal,
  Zap,
  Flame,
  Search,
  Layers,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import type { CheatCode, CheatCodeCategory, DatabricksSuiteData } from "@/types/data";
import { CheatCard } from "@/components/cheatsheet/cheat-card";
import { OptimizationFlow } from "@/components/cheatsheet/optimization-flow";
import { CategoryBar } from "@/components/cheatsheet/category-bar";
import { QuickJumpTOC } from "@/components/cheatsheet/quick-jump-toc";
import { DatabricksCheatsheetView } from "@/components/cheatsheet/databricks-cheatsheet-view";
import { VisualAtlasGitHubBanner } from "@/components/ui/visual-atlas-github-banner";
import { cn } from "@/lib/utils";
import { CONTENT_COUNTS } from "@/data/content-counts";
import { resolveQueryParam, pushUrlQuery, usePopstateSync } from "@/lib/url-tab-sync";

const CHEATSHEET_TABS = ["runbooks", "databricks"] as const;
type CheatSheetTab = (typeof CHEATSHEET_TABS)[number];

const ALL_CATEGORIES: CheatCodeCategory[] = [
  "Spark Core",
  "Spark Optimization",
  "Orchestration",
  "Debugging & Observability",
  "SQL & Storage",
  "Production Best Practices",
];

interface CheatSheetContentProps {
  initialData: CheatCode[];
  databricksData: DatabricksSuiteData;
}

function CheatSheetContent({ initialData, databricksData }: CheatSheetContentProps) {
  const cheatsheetData = initialData;
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  const [activeTab, setActiveTab] = useState<CheatSheetTab>(() =>
    resolveQueryParam(searchParams, "tab", CHEATSHEET_TABS, "runbooks")
  );

  const handleTabChange = useCallback((newTab: CheatSheetTab) => {
    setActiveTab(newTab);
    pushUrlQuery((params) => {
      params.set("tab", newTab);
      if (newTab !== "databricks") {
        params.delete("domain");
        params.delete("card");
      }
    });
  }, []);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedImpact, setSelectedImpact] = useState<string>("ALL");
  const [selectedScenario, setSelectedScenario] = useState<string>("ALL");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const syncFromParams = useCallback((params: URLSearchParams) => {
    setActiveTab(resolveQueryParam(params, "tab", CHEATSHEET_TABS, "runbooks"));

    const idParam = params.get("id");
    const catParam = params.get("category");
    const scenParam = params.get("scenario");

    if (catParam) {
      setSelectedCategory(catParam);
    }
    if (scenParam) {
      setSelectedScenario(scenParam);
    }
    if (idParam) {
      setHighlightedId(idParam);
      // Wait for DOM to render then scroll smoothly into view
      setTimeout(() => {
        const el = document.getElementById(idParam);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 250);
    }
  }, []);

  // Synchronize URL parameters on searchParams change or browser Back/Forward
  useEffect(() => {
    syncFromParams(new URLSearchParams(searchKey));
  }, [searchKey, syncFromParams]);

  usePopstateSync(
    useCallback(() => {
      syncFromParams(new URLSearchParams(window.location.search));
    }, [syncFromParams])
  );

  // Compute category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    ALL_CATEGORIES.forEach((cat) => {
      counts[cat] = cheatsheetData.filter((c) => c.category === cat).length;
    });
    return counts;
  }, [cheatsheetData]);

  // Filtered dataset
  const filteredCodes = useMemo(() => {
    return cheatsheetData.filter((code) => {
      // 1. Scenario filter
      if (selectedScenario === "p0_outages") {
        const isP0 =
          code.impact === "Critical" ||
          code.tags.some((t) => ["Sev-1", "Fault Tolerance", "Safety", "StackOverflowError"].includes(t));
        if (!isP0) return false;
      } else if (selectedScenario === "oom_memory") {
        const isOOM =
          code.tags.some((t) =>
            [
              "OOM",
              "Memory",
              "Heap",
              "Exit Code 137",
              "Garbage Collection",
              "G1GC",
              "Off-Heap",
              "StackOverflowError",
              "Memory Management",
            ].includes(t)
          ) ||
          code.problem.toLowerCase().includes("oom") ||
          code.problem.toLowerCase().includes("memory") ||
          code.problem.toLowerCase().includes("heap");
        if (!isOOM) return false;
      } else if (selectedScenario === "skew_stragglers") {
        const isSkew =
          code.tags.some((t) => ["Data Skew", "Stragglers", "Salting", "BNLJ", "AQE", "Skew"].includes(t)) ||
          code.problem.toLowerCase().includes("skew") ||
          code.problem.toLowerCase().includes("straggler");
        if (!isSkew) return false;
      } else if (selectedScenario === "shuffle_spill") {
        const isShuffle =
          code.tags.some((t) =>
            [
              "Shuffle",
              "Shuffle Spill",
              "Spill to Disk",
              "BHJ",
              "Bucketing",
              "Parallelism",
              "Network Timeout",
              "Partitions",
            ].includes(t)
          ) ||
          code.problem.toLowerCase().includes("spill") ||
          code.problem.toLowerCase().includes("shuffle");
        if (!isShuffle) return false;
      } else if (selectedScenario === "lakehouse_storage") {
        const isStorage =
          code.category === "SQL & Storage" ||
          code.tags.some((t) =>
            [
              "Delta Lake",
              "Apache Iceberg",
              "Storage",
              "VACUUM",
              "Deletion Vectors",
              "Compaction",
              "Parquet",
              "OneLake",
              "StorageLevel",
            ].includes(t)
          );
        if (!isStorage) return false;
      } else if (selectedScenario === "concurrency_locks") {
        const isConcurrency =
          code.tags.some((t) =>
            [
              "Concurrency",
              "Deadlock",
              "Wait Stats",
              "Zombie Tasks",
              "ConcurrentAppendException",
              "Locking",
              "Idempotency",
              "Connection Pooling",
            ].includes(t)
          ) ||
          code.problem.toLowerCase().includes("lock") ||
          code.problem.toLowerCase().includes("deadlock") ||
          code.problem.toLowerCase().includes("zombie") ||
          code.problem.toLowerCase().includes("concurrent");
        if (!isConcurrency) return false;
      } else if (selectedScenario === "finops_scaling") {
        const isFinOps =
          code.tags.some((t) =>
            ["FinOps", "Cost Optimization", "Spot Instances", "Scaling", "Cluster Policy", "Throughput"].includes(t)
          ) ||
          code.problem.toLowerCase().includes("cost") ||
          code.problem.toLowerCase().includes("scaling") ||
          code.problem.toLowerCase().includes("spot");
        if (!isFinOps) return false;
      }

      // 2. Category match
      if (selectedCategory !== "ALL" && code.category !== selectedCategory) {
        return false;
      }

      // 3. Impact match
      if (selectedImpact !== "ALL" && code.impact !== selectedImpact) {
        return false;
      }

      // 4. Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inTitle = code.title.toLowerCase().includes(q);
        const inProblem = code.problem.toLowerCase().includes(q);
        const inSolution = code.solution.toLowerCase().includes(q);
        const inWhy = code.whyItMatters.toLowerCase().includes(q);
        const inCode = code.codeSnippet.toLowerCase().includes(q);
        const inTags = code.tags.some((t) => t.toLowerCase().includes(q));
        const inMetrics = code.metrics.toLowerCase().includes(q);

        if (!inTitle && !inProblem && !inSolution && !inWhy && !inCode && !inTags && !inMetrics) {
          return false;
        }
      }

      return true;
    });
  }, [cheatsheetData, searchQuery, selectedCategory, selectedImpact, selectedScenario]);

  // Jump handler for the optimization flow diagram
  const handleJumpToCode = (targetId: string) => {
    setActiveTab("runbooks");
    setHighlightedId(targetId);
    setSelectedCategory("ALL");
    setSelectedScenario("ALL");
    setSelectedImpact("ALL");
    setSearchQuery("");
    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }, 100);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedImpact("ALL");
    setSelectedScenario("ALL");
    setHighlightedId(null);
  };

  const categoriesForTOC = useMemo(() => {
    return ALL_CATEGORIES.map((cat) => ({
      category: cat,
      count: categoryCounts[cat] || 0,
    }));
  }, [categoryCounts]);

  return (
    <div className="space-y-4 pb-16 w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-2 sm:px-4 2xl:px-6">
      {/* Primary View Switcher Pills */}
      <div className="mineral-well flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl max-w-full shadow-xs">
        <button
          type="button"
          onClick={() => handleTabChange("runbooks")}
          className={cn(
            "flex items-center gap-1.5 px-4 sm:px-5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
            activeTab === "runbooks"
              ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
              : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          )}
        >
          <Zap size={13} className={activeTab === "runbooks" ? "text-white" : "text-blue-500 dark:text-blue-400 e-ink:text-[#111111]"} />
          <span>Incident Runbooks</span>
          <span
            className={cn(
              "text-[11px] px-1.5 py-0.5 rounded-full font-mono",
              activeTab === "runbooks"
                ? "bg-white/20 text-white"
                : "bg-[var(--surface-3)] text-[var(--muted-foreground)] e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]"
            )}
          >
            {cheatsheetData.length}
          </span>
        </button>

          <button
            type="button"
            onClick={() => handleTabChange("databricks")}
            className={cn(
              "flex items-center gap-1.5 px-4 sm:px-5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
              activeTab === "databricks"
                ? "bg-amber-700 text-white shadow-xs e-ink:!bg-[#111111] e-ink:!text-white"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            <Flame size={13} className={activeTab === "databricks" ? "text-white" : "text-amber-700 dark:text-amber-400 e-ink:!text-[#111111]"} />
            <span>Databricks Cheat Sheets</span>
            <span
              className={cn(
                "text-[11px] px-1.5 py-0.5 rounded-full font-mono",
                activeTab === "databricks"
                  ? "bg-amber-900/40 text-amber-100 e-ink:!bg-white/20 e-ink:!text-white"
                  : "bg-amber-500/15 text-amber-800 dark:text-amber-200 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border e-ink:!border-[#111111]"
              )}
            >
            {databricksData.cards.length} Cards &amp; Posters
          </span>
        </button>
      </div>

      {/* View Branching */}
      {activeTab === "databricks" ? (
        /* --- DATABRICKS ARCHITECTURE & CODING VIEW --- */
        <div className="space-y-4">
          {/* Consolidated Subpage Banner */}
          <div className="mineral-well p-3.5 sm:p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="p-2 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-400 e-ink:!bg-transparent e-ink:!text-[#111111] e-ink:!border e-ink:!border-[#111111] shrink-0">
                <Flame size={16} />
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-amber-950 dark:text-amber-200 e-ink:!text-[#111111] [overflow-wrap:anywhere]">
                  All Databricks Coding Consolidated Under Single Subpage: /code-practice/databricks
                </div>
                <div className="text-[11px] text-amber-900 dark:text-amber-300/90 e-ink:!text-[#111111] [overflow-wrap:anywhere]">
                  All Databricks coding sheets, DBFS operations, transformations, Catalyst optimizations, and memory bottleneck playbooks now live in the dedicated Databricks Coding subpage under Code Practice.
                </div>
              </div>
            </div>
            <Link prefetch={false}
              href="/code-practice/databricks"
              className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white font-medium text-xs transition-colors flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Go to Databricks Coding Subpage</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <DatabricksCheatsheetView
            data={databricksData}
            initialDomain={searchParams.get("domain") || undefined}
            initialCardId={searchParams.get("card") || undefined}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Mineral Hero Banner */}
          <header className="mineral-surface rounded-2xl p-5 sm:p-6 shadow-xs isolate">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]">
                    <Terminal size={11} />
                    <span>Architectural Runbooks</span>
                  </span>
                  <span className="text-[11px] text-[var(--muted-foreground)]">
                    Production Incident Playbooks
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance [overflow-wrap:anywhere]">
                  Data Engineering Production Incident Runbooks
                </h1>
                <p className="text-xs sm:text-sm text-[var(--muted-foreground)] max-w-3xl leading-relaxed [overflow-wrap:anywhere]">
                  Battle-tested emergency runbooks, triage procedures, and performance knobs for Apache Spark, dbt, Airflow, and Lakehouse platforms. Structured as Problem Scenario &rarr; Root Cause Triage &rarr; Hardened Solution.
                </p>
              </div>
              <div className="mineral-well px-3.5 py-2 rounded-xl text-xs text-[var(--muted-foreground)] shrink-0 self-start sm:self-auto whitespace-nowrap">
                Showing <strong className="text-[var(--foreground)]">{filteredCodes.length}</strong> of {cheatsheetData.length} runbooks
              </div>
            </div>
          </header>

          {/* Top Double-Line Slicers & Filters Deck */}
          <section aria-labelledby="filters-heading">
            <CategoryBar
              categories={ALL_CATEGORIES}
              categoryCounts={categoryCounts}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              selectedImpact={selectedImpact}
              onSelectImpact={setSelectedImpact}
              selectedScenario={selectedScenario}
              onSelectScenario={setSelectedScenario}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              totalFiltered={filteredCodes.length}
              totalCount={cheatsheetData.length}
            />
          </section>

          {/* Main Content Area */}
          <div className="space-y-3.5" id="runbooks-content">
            {/* Interactive Optimization Flow Diagram */}
            <section aria-labelledby="optimization-flow-heading">
              <OptimizationFlow onSelectCheatCode={handleJumpToCode} />
            </section>

            {/* Databricks Architecture & Coding Cheat Sheets Promotional Banner */}
            <div className="mineral-well p-3.5 sm:p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 e-ink:!bg-transparent e-ink:!text-[#111111] e-ink:!border e-ink:!border-[#111111] flex items-center justify-center shrink-0">
                  <Flame size={18} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-xs sm:text-sm font-bold text-[var(--foreground)]">
                      Databricks Architecture &amp; Coding Cheat Sheets
                    </h4>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 e-ink:!bg-transparent e-ink:!text-[#111111] e-ink:!border-[#111111]">
                      NEW • DBR 15.4/16.0 LTS
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--muted-foreground)] e-ink:!text-[#111111] mt-0.5 [overflow-wrap:anywhere]">
                    Explore {databricksData.cards.length} comprehensive cards and view 250 DPI panoramic wall posters for Spark SQL, PySpark, Spark Core, and Python SDK.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => handleTabChange("databricks")}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white text-xs font-semibold transition-colors shadow-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore {databricksData.cards.length} Cards</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>

            {/* GitHub Visual Atlas Assets Banner */}
            <VisualAtlasGitHubBanner compact />

            {/* Whiteboard Blueprints Reference Banner */}
            <div className="mineral-well p-3 sm:p-3.5 rounded-xl border border-blue-500/30 bg-blue-500/5 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-700 dark:text-blue-400 e-ink:!bg-transparent e-ink:!text-[#111111] e-ink:!border e-ink:!border-[#111111] flex items-center justify-center shrink-0">
                  <Layers size={15} />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-[var(--foreground)]">Looking for visual system design blueprints?</h4>
                  <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">Pair your code optimization with {CONTENT_COUNTS.whiteboards} high-resolution whiteboard architecture diagrams detailing Spark memory shuffles, Catalyst query plans, Delta Lake ACID commits, and Airflow distributed workers.</p>
                </div>
              </div>
              <Link prefetch={false}
                href="/architecture?tab=diagrams"
                className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors shadow-xs"
              >
                Explore {CONTENT_COUNTS.whiteboards} Blueprints &rarr;
              </Link>
            </div>


            {/* Grid Layout + Sticky TOC Sidebar */}
            <div className="flex items-start gap-4 sm:gap-6">
              {/* Main Grid of Cards */}
              <div className="flex-1 min-w-0">
                {filteredCodes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 2xl:grid-cols-3 gap-3.5 sm:gap-4">
                    {filteredCodes.map((cheat) => (
                      <CheatCard
                        key={cheat.id}
                        cheat={cheat}
                        isHighlighted={highlightedId === cheat.id}
                        onSelectTag={(t) => {
                          setSearchQuery(t);
                          setSelectedScenario("ALL");
                          setSelectedCategory("ALL");
                        }}
                        onSelectCategory={(c) => {
                          setSelectedCategory(c);
                          setSelectedScenario("ALL");
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  /* Empty State */
                  <div className="mineral-card flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] py-16 px-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400 e-ink:bg-[#eeebe3] e-ink:text-[#111111] mb-4">
                      <Search size={22} />
                    </div>
                    <h3 className="text-base font-bold text-[var(--foreground)]">
                      No Cheat Codes Found
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)] max-w-sm">
                      We couldn&apos;t find any cheat codes matching your active filters. Try searching for &quot;OOM&quot;, &quot;Salting&quot;, &quot;Exit 137&quot;, &quot;Vacuum&quot;, or &quot;Spill&quot;.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white active:scale-95 text-white text-xs font-semibold shadow-sm whitespace-nowrap shrink-0 transition-all cursor-pointer"
                    >
                      <RefreshCw size={13} />
                      <span>Reset All Filters</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Sticky Table of Contents (xl screens) */}
              <QuickJumpTOC
                categories={categoriesForTOC}
                activeCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                activeScenario={selectedScenario}
                onSelectScenario={setSelectedScenario}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface CheatSheetClientProps {
  initialData: CheatCode[];
  databricksData: DatabricksSuiteData;
}

export function CheatSheetClient({ initialData, databricksData }: CheatSheetClientProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
          <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span>Loading Production Cheat Sheet...</span>
          </div>
        </div>
      }
    >
      <CheatSheetContent initialData={initialData} databricksData={databricksData} />
    </Suspense>
  );
}
