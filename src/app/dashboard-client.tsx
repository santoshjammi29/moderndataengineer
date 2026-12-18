"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Layers,
  MessageSquare,
  Route,
  Search,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";
import { useUserStore } from "@/store/useUserStore";
import { getLastTopic, getStoredExperienceTier, hasRealUserProgress } from "@/lib/user-progress";

interface PipelineStage {
  id: string;
  step: string;
  label: string;
  summary: string;
  tools: string;
  detail: string;
  href: string;
  linkLabel: string;
  icon: React.ElementType;
  badgeClass: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "ingest",
    step: "01",
    label: "Ingest",
    summary: "Batch & stream arrival",
    tools: "Kafka · Event Hubs · Auto Loader",
    detail: "Land events reliably with checkpoints, schema evolution, and dead-letter queues before transforming a single row.",
    href: "/dataops",
    linkLabel: "Open DataOps & Ingestion",
    icon: Zap,
    badgeClass: "bg-indigo-700 text-white",
  },
  {
    id: "bronze",
    step: "02",
    label: "Bronze",
    summary: "Immutable raw zone",
    tools: "Delta Lake · Iceberg · Parquet",
    detail: "Preserve raw history as append-only tables with source metadata so any downstream bug can be replayed cleanly.",
    href: "/whiteboards",
    linkLabel: "View Bronze Whiteboards",
    icon: Database,
    badgeClass: "bg-amber-700 text-white",
  },
  {
    id: "silver",
    step: "03",
    label: "Silver",
    summary: "Clean & conformed",
    tools: "PySpark · Spark SQL · dbt",
    detail: "Deduplicate records, enforce data contracts, handle late events with watermarks, and track history via SCD Type 2.",
    href: "/code-practice",
    linkLabel: "Practice Silver Drills",
    icon: Code2,
    badgeClass: "bg-sky-700 text-white",
  },
  {
    id: "gold",
    step: "04",
    label: "Gold",
    summary: "Business aggregates",
    tools: "Liquid Clustering · Star Schema",
    detail: "Model fast, metric-consistent facts and dimensions tuned with pruning, clustering, and zero-copy semantics.",
    href: "/sql",
    linkLabel: "Explore SQL & Modeling",
    icon: Layers,
    badgeClass: "bg-emerald-700 text-white",
  },
  {
    id: "serve",
    step: "05",
    label: "Serve",
    summary: "BI, APIs & AI",
    tools: "Direct Lake · DBSQL · Unity Catalog",
    detail: "Deliver sub-second dashboards, governance policies, row/column masking, and feature tables with FinOps visibility.",
    href: "/architecture",
    linkLabel: "Browse System Designs",
    icon: BarChart3,
    badgeClass: "bg-purple-700 text-white",
  },
];

const CORE_AREAS = [
  {
    id: "whiteboards",
    title: "Visual Whiteboards",
    description: `${CONTENT_COUNTS.whiteboards} hand-drawn diagrams for lakehouse, streaming, and Spark internals.`,
    href: "/whiteboards",
    meta: "Start visually",
    icon: Sparkles,
    iconClass: "bg-purple-700 text-white",
  },
  {
    id: "mindmap",
    title: "Concept Map",
    description: "Interactive map connecting SQL, Python, Spark, Delta Lake, and system design.",
    href: "/concepts?view=mindmap",
    meta: `${formatContentCount(CONTENT_COUNTS.concepts)} concepts`,
    icon: GitBranch,
    iconClass: "bg-emerald-700 text-white",
  },
  {
    id: "practice",
    title: "Coding Practice",
    description: "Real production drills across T-SQL, Python, PySpark, Spark SQL, and Databricks.",
    href: "/code-practice",
    meta: "Side-by-side matrix",
    icon: Code2,
    iconClass: "bg-sky-700 text-white",
  },
  {
    id: "interviews",
    title: "Interview Prep",
    description: "Calm Q&A flashcards plus timed coding, debugging, and architecture mock rounds.",
    href: "/qa-prep",
    meta: `${formatContentCount(CONTENT_COUNTS.qa)} questions`,
    icon: MessageSquare,
    iconClass: "bg-amber-700 text-white",
  },
];

const QUICK_TOOLS = [
  {
    title: "System Design",
    subtitle: `${formatContentCount(CONTENT_COUNTS.scenarios)} scenarios`,
    href: "/architecture",
    icon: Layers,
  },
  {
    title: "Spark Execution Lab",
    subtitle: "Catalyst, skew & spills",
    href: "/spark-engine",
    icon: Cpu,
  },
  {
    title: "Incident Runbooks",
    subtitle: "Symptom-first fixes",
    href: "/cheat-sheet",
    icon: Wrench,
  },
  {
    title: "Guided Paths",
    subtitle: "Step-by-step checklists",
    href: "/guided-learning",
    icon: Route,
  },
];

export function DashboardClient() {
  const [isClient, setIsClient] = useState(false);
  const [activeStageId, setActiveStageId] = useState<string>("silver");

  const activeTier = isClient ? getStoredExperienceTier() : "associate";
  const lastTopic = getLastTopic(activeTier);
  const bookmarks = useUserStore((s) => s.bookmarks);
  const userData = useUserStore((s) => s.userData);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const hasProgress = isClient && hasRealUserProgress();
  const activeStage = PIPELINE_STAGES.find((s) => s.id === activeStageId) || PIPELINE_STAGES[0];
  const ActiveStageIcon = activeStage.icon;

  const openCommandPalette = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 pb-12">
      {/* 1. Clean, Focused Hero */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-6 sm:p-8 lg:p-10">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-2)] px-3 py-1 text-xs font-semibold text-[var(--foreground)]">
            <BookOpen size={14} aria-hidden="true" />
            <span>Visual Data Engineering Workbench</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1] text-[var(--foreground)] text-balance">
            Learn lakehouse systems visually.
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-[var(--muted-foreground)] max-w-2xl">
            Start with clear architecture diagrams, connect concepts step by step, and practice the exact SQL, PySpark, and design drills used in production.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              prefetch={false}
              href={hasProgress ? lastTopic.href : "/whiteboards"}
              className="editorial-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold"
            >
              <span>{hasProgress ? `Resume: ${lastTopic.title}` : "Explore Whiteboards"}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link
              prefetch={false}
              href="/concepts?view=mindmap"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-3)]"
            >
              <GitBranch size={16} aria-hidden="true" />
              <span>Open Concept Map</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={openCommandPalette}
            className="flex w-full max-w-xl items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-left text-sm text-[var(--muted-foreground)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)] cursor-pointer"
            aria-label="Search all learning topics"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Search size={16} className="shrink-0" aria-hidden="true" />
              <span className="truncate">
                Search {formatContentCount(CONTENT_COUNTS.searchDocuments)} topics, SQL, Spark, Delta...
              </span>
            </span>
            <kbd className="hidden sm:inline-flex shrink-0 items-center rounded border border-[var(--border)] bg-[var(--surface-1)] px-2 py-0.5 font-mono text-xs text-[var(--muted-foreground)]">
              ⌘K
            </kbd>
          </button>
        </div>
      </section>

      {/* 2. Interactive Visual Cue: End-to-End Lakehouse Flow */}
      <section className="space-y-4" aria-labelledby="lakehouse-flow-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="lakehouse-flow-heading" className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)]">
              How data flows in a lakehouse
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Select a stage to inspect its role and jump straight to the guide.
            </p>
          </div>
          <Link
            prefetch={false}
            href="/whiteboards"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-link)] hover:underline"
          >
            <span>All {CONTENT_COUNTS.whiteboards} diagrams</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
          role="tablist"
          aria-label="Lakehouse architecture stages"
        >
          {PIPELINE_STAGES.map((stage) => {
            const Icon = stage.icon;
            const isSelected = stage.id === activeStageId;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveStageId(stage.id)}
                className={cn(
                  "flex flex-col items-start gap-2.5 rounded-xl border p-4 text-left transition-all cursor-pointer",
                  isSelected
                    ? "border-[var(--border-interactive)] bg-[var(--surface-selected)] shadow-sm e-ink:border-[#111111] e-ink:bg-[#111111] e-ink:text-white"
                    : "border-[var(--border)] bg-[var(--surface-1)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-2)]"
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className={cn("inline-flex h-8 w-8 items-center justify-center rounded-lg shrink-0", stage.badgeClass)}>
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "font-mono text-xs font-bold",
                      isSelected ? "text-[var(--foreground)] e-ink:text-white" : "text-[var(--muted-foreground)]"
                    )}
                  >
                    {stage.step}
                  </span>
                </div>
                <div className="min-w-0">
                  <div
                    className={cn(
                      "text-sm font-bold",
                      isSelected ? "text-[var(--foreground)] e-ink:text-white" : "text-[var(--foreground)]"
                    )}
                  >
                    {stage.label}
                  </div>
                  <div
                    className={cn(
                      "text-xs leading-snug mt-0.5",
                      isSelected ? "text-[var(--text-secondary)] e-ink:text-white/90" : "text-[var(--muted-foreground)]"
                    )}
                  >
                    {stage.summary}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Detail Card */}
        <div
          role="tabpanel"
          aria-label={`${activeStage.label} stage details`}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] p-5"
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <span className={cn("inline-flex h-10 w-10 items-center justify-center rounded-lg shrink-0 mt-0.5", activeStage.badgeClass)}>
              <ActiveStageIcon size={18} aria-hidden="true" />
            </span>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[var(--foreground)]">
                  {activeStage.step} · {activeStage.label}
                </h3>
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-secondary)]">
                  {activeStage.tools}
                </span>
              </div>
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed max-w-2xl">
                {activeStage.detail}
              </p>
            </div>
          </div>

          <Link
            prefetch={false}
            href={activeStage.href}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-3)]"
          >
            <span>{activeStage.linkLabel}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 3. Four Core Starting Points */}
      <section className="space-y-4" aria-labelledby="start-here-heading">
        <div>
          <h2 id="start-here-heading" className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)]">
            Start studying
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Four focused tracks covering diagrams, concepts, code, and interviews.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CORE_AREAS.map((area) => {
            const Icon = area.icon;
            return (
              <Link
                key={area.id}
                prefetch={false}
                href={area.href}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] p-5 transition-all hover:border-[var(--border-hover)] hover:bg-[var(--surface-2)]"
              >
                <div className="flex items-start gap-4">
                  <span className={cn("inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg", area.iconClass)}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[var(--foreground)]">
                        {area.title}
                      </h3>
                      <span className="font-mono text-xs text-[var(--muted-foreground)]">
                        {area.meta}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                      {area.description}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-link)] group-hover:underline">
                  <span>Open</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Quick Explore Tools */}
      <section className="space-y-4" aria-labelledby="deep-tools-heading">
        <h2 id="deep-tools-heading" className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)]">
          Go deeper
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {QUICK_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                prefetch={false}
                href={tool.href}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] p-4 transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-2)]"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)]">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--foreground)]">
                    {tool.title}
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {tool.subtitle}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Compact Workspace Status Bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] px-5 py-4">
        <p className="text-sm text-[var(--muted-foreground)]">
          {hasProgress ? (
            <>
              <strong className="font-semibold text-[var(--foreground)]">{bookmarks.length}</strong> saved ·{" "}
              <strong className="font-semibold text-[var(--foreground)]">{userData.reviewedCount}</strong> reviewed in your local browser workspace.
            </>
          ) : (
            "Your bookmarks, notes, and review progress are saved locally in your browser — no account required."
          )}
        </p>
        <Link
          prefetch={false}
          href="/studio"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--text-link)] hover:underline"
        >
          <span>Open My Studio</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
