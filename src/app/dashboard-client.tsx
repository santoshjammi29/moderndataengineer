"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Layers,
  Search,
  CheckCircle2,
  Bookmark,
  Cpu,
  User,
  MessageSquare,
  Database,
  Wrench,
  Timer,
  GitBranch,
  Play,
  Route,
  DollarSign,
} from "lucide-react";
import { useUserStore } from "@/store/useUserStore";
import { getLastTopic, getStoredExperienceTier, hasRealUserProgress } from "@/lib/user-progress";

export function DashboardClient() {
  const [isClient, setIsClient] = useState(false);
  const activeTier = isClient ? getStoredExperienceTier() : "associate";
  const topic = getLastTopic(activeTier);
  const bookmarks = useUserStore((s) => s.bookmarks);
  const userData = useUserStore((s) => s.userData);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const hasProgress = isClient && hasRealUserProgress();
  const bookmarksCount = bookmarks.length;
  const reviewedCount = userData.reviewedCount;
  const displayProgress = isClient && hasProgress ? Math.max(topic.progress, 15) : 0;

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-2 sm:px-4 2xl:px-6">
      {/* 1. Compact Header & Quick Search */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
        <div className="space-y-1.5 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)] leading-tight text-balance">
            Modern Data Engineer
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
            Attempt a real problem cold, compare exact results, discover why plausible solutions fail, and defend the production design.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link prefetch={false}
            href="/qa-prep?mode=mock"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <Timer size={14} aria-hidden="true" />
            <span>Start Mock Interview</span>
          </Link>
          <Link prefetch={false}
            href="/search-topics"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
          >
            <Search size={14} className="text-blue-500" aria-hidden="true" />
            <span>Search</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-1)] border border-[var(--border)] text-[10px] font-mono">
              ⌘K
            </kbd>
          </Link>
        </div>
      </header>

      {/* 2. Primary First-Viewport Action: Resume Last Activity OR Recommended Starting Exercise */}
      {hasProgress ? (
        <section
          aria-labelledby="continue-learning-title"
          className="rounded-2xl border border-blue-500/30 bg-[var(--surface-1)] p-5 sm:p-6 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-2.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <BookOpen size={14} aria-hidden="true" />
                <span>Resume Last Activity · {topic.category}</span>
                {bookmarksCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium ml-2">
                    <Bookmark size={12} aria-hidden="true" />
                    {bookmarksCount} saved
                  </span>
                )}
              </div>

              <div>
                <h2 id="continue-learning-title" className="text-lg sm:text-xl font-bold text-[var(--foreground)] tracking-tight break-words">
                  {topic.title}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
                  Pick up where you left off or review missed items in My Studio.
                </p>
              </div>

              <div className="space-y-1.5 max-w-md">
                <div className="flex items-center justify-between text-xs font-medium text-[var(--muted-foreground)]">
                  <span>Track Progress</span>
                  <span className="font-mono">{displayProgress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-500 ease-out"
                    style={{ width: `${displayProgress}%` }}
                  />
                </div>
                {reviewedCount > 0 && (
                  <div className="text-[11px] text-[var(--muted-foreground)] flex items-center gap-1">
                    <CheckCircle2 size={12} className="text-emerald-500" aria-hidden="true" />
                    <span>{reviewedCount} items reviewed</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
              <Link prefetch={false}
                href={topic.href}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs"
              >
                <span>Resume</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link prefetch={false}
                href="/studio"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--foreground)] font-semibold text-xs sm:text-sm transition-colors"
              >
                My Studio
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="recommended-start-title"
          className="rounded-2xl border border-blue-500/35 bg-[var(--surface-1)] p-5 sm:p-6 shadow-xs"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <Play size={13} aria-hidden="true" />
                <span>Recommended Starting Exercise · Learn → Practise → Design → Operate</span>
              </div>
              <h2 id="recommended-start-title" className="text-lg sm:text-xl font-bold text-[var(--foreground)] tracking-tight break-words">
                Latest live status per order: ties, deletes, replay &amp; 50k events/s scale
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted-foreground)] max-w-3xl leading-relaxed">
                Attempt the 8-row CDC deduplication brief cold before revealing the solution. See why timestamp-only ranking picks the wrong row, why pre-filtering deletes resurrects cancelled orders, and how the design changes at 200 MB/s peak load.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link prefetch={false}
                href="/code-practice?db=pyspark&id=pyspark-recipe-dedup-timestamp&mode=practice"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs sm:text-sm transition-colors shadow-xs"
              >
                <span>Attempt Cold</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link prefetch={false}
                href="/concepts?view=mindmap"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--foreground)] font-semibold text-xs sm:text-sm transition-colors"
              >
                <GitBranch size={14} className="text-emerald-500" aria-hidden="true" />
                <span>Open Concept Map</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 3. Five Task-First Shortcuts */}
      <section aria-labelledby="shortcuts-title" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 id="shortcuts-title" className="text-sm sm:text-base font-bold text-[var(--foreground)] tracking-tight">
            What do you want to do right now?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Link prefetch={false}
            href="/guided-learning"
            className="flex flex-col justify-between p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-indigo-500/40 transition-all group"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                <Route size={15} aria-hidden="true" />
                <span>1 · Learn</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-indigo-500 transition-colors">
                Learn a topic
              </h3>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                Start with SQL, Python, and modelling, or explore the Concept Map.
              </p>
            </div>
            <span className="mt-3 pt-2.5 border-t border-[var(--border)] text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1">
              Learning Paths <ArrowRight size={12} aria-hidden="true" />
            </span>
          </Link>

          <Link prefetch={false}
            href="/code-practice"
            className="flex flex-col justify-between p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-cyan-500/40 transition-all group"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-cyan-600 dark:text-cyan-400">
                <Code2 size={15} aria-hidden="true" />
                <span>2 · Practise</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-cyan-500 transition-colors">
                Solve a problem
              </h3>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                Work through SQL (T-SQL), Python, PySpark, Spark SQL, and Databricks problems.
              </p>
            </div>
            <span className="mt-3 pt-2.5 border-t border-[var(--border)] text-xs font-semibold text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-1">
              Coding Problems <ArrowRight size={12} aria-hidden="true" />
            </span>
          </Link>

          <Link prefetch={false}
            href="/cheat-sheet"
            className="flex flex-col justify-between p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-emerald-500/40 transition-all group"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Wrench size={15} aria-hidden="true" />
                <span>4 · Operate</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-emerald-500 transition-colors">
                Debug a failure
              </h3>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                Start from a production symptom, inspect evidence, and verify recovery.
              </p>
            </div>
            <span className="mt-3 pt-2.5 border-t border-[var(--border)] text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
              Troubleshooting <ArrowRight size={12} aria-hidden="true" />
            </span>
          </Link>

          <Link prefetch={false}
            href="/architecture"
            className="flex flex-col justify-between p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-purple-500/40 transition-all group"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-purple-600 dark:text-purple-400">
                <Layers size={15} aria-hidden="true" />
                <span>3 · Design</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-purple-500 transition-colors">
                Design a system
              </h3>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                Size the workload, compare two architectures, and handle a constraint shock.
              </p>
            </div>
            <span className="mt-3 pt-2.5 border-t border-[var(--border)] text-xs font-semibold text-purple-600 dark:text-purple-400 inline-flex items-center gap-1">
              System Design <ArrowRight size={12} aria-hidden="true" />
            </span>
          </Link>

          <Link prefetch={false}
            href="/qa-prep?mode=mock"
            className="flex flex-col justify-between p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-amber-500/40 transition-all group"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Timer size={15} aria-hidden="true" />
                <span>5 · Interviews</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--foreground)] group-hover:text-amber-500 transition-colors">
                Start a mock interview
              </h3>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                Run a timed 45m coding, 30m debugging, or 60m architecture defence round.
              </p>
            </div>
            <span className="mt-3 pt-2.5 border-t border-[var(--border)] text-xs font-semibold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
              Mock Interviews <ArrowRight size={12} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      {/* 4. Direct Workbenches & Workspace Continuity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section
          aria-labelledby="tools-title"
          className="lg:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-5 shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 id="tools-title" className="text-sm sm:text-base font-bold text-[var(--foreground)] tracking-tight">
                Direct Workbenches
              </h2>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Jump straight to visual maps, engine labs, dialect matrices, or interview prep.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <Link prefetch={false}
              href="/concepts?view=mindmap"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <GitBranch size={15} className="text-emerald-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">Concept Map</span>
            </Link>

            <Link prefetch={false}
              href="/sql"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <Database size={15} className="text-indigo-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">SQL Guide</span>
            </Link>

            <Link prefetch={false}
              href="/spark-engine"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <Cpu size={15} className="text-purple-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">Spark Lab</span>
            </Link>

            <Link prefetch={false}
              href="/code-practice?tab=matrix"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <Code2 size={15} className="text-cyan-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">Compare Code</span>
            </Link>

            <Link prefetch={false}
              href="/whiteboards"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <Layers size={15} className="text-purple-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">Whiteboards</span>
            </Link>

            <Link prefetch={false}
              href="/modern-stack?tab=cost"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <DollarSign size={15} className="text-emerald-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">Cost &amp; FinOps</span>
            </Link>

            <Link prefetch={false}
              href="/qa-prep"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <MessageSquare size={15} className="text-amber-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">Interview Questions</span>
            </Link>

            <Link prefetch={false}
              href="/company-research"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <BookOpen size={15} className="text-amber-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">Company Research</span>
            </Link>

            <Link prefetch={false}
              href="/dataops"
              className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold transition-all min-w-0"
            >
              <Wrench size={15} className="text-blue-500 shrink-0" aria-hidden="true" />
              <span className="text-[var(--foreground)] leading-snug">DataOps</span>
            </Link>
          </div>
        </section>

        {/* Personal Studio Summary Card */}
        <section
          aria-labelledby="studio-summary-title"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-5 shadow-xs flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <User size={14} aria-hidden="true" />
              <span>My Studio</span>
            </div>
            <h2 id="studio-summary-title" className="text-sm sm:text-base font-bold text-[var(--foreground)]">
              Resume, Review Queue &amp; Bookmarks
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
              Your missed interview items, saved problems, personal notes, and progress stay local in your browser.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Saved</div>
              <div className="text-base font-bold text-[var(--foreground)] font-mono">{bookmarksCount}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="text-[10px] text-[var(--muted-foreground)]">Reviewed</div>
              <div className="text-base font-bold text-[var(--foreground)] font-mono">{reviewedCount}</div>
            </div>
          </div>

          <Link prefetch={false}
            href="/studio"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] transition-colors"
          >
            <span>Open My Studio</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
