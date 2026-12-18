"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  DollarSign,
  GitBranch,
  Layers,
  MessageSquare,
  Plus,
  Minus,
  Route,
  Scale,
  Search,
  Sparkles,
  Star,
  Timer,
  Wrench,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/useUserStore";
import { getLastTopic, getStoredExperienceTier, hasRealUserProgress } from "@/lib/user-progress";

type ShowcaseFilter = "all" | "visuals" | "practice" | "design" | "operate";
type DiffMode = "pyspark" | "sql";

const SHOWCASE_CARDS: Array<{
  id: string;
  category: Exclude<ShowcaseFilter, "all">;
  title: string;
  subtitle: string;
  href: string;
  badge: string;
  icon: React.ElementType;
  accent: string;
}> = [
  {
    id: "whiteboards",
    category: "visuals",
    title: "75 Architecture Whiteboards",
    subtitle: "Hand-drawn lakehouse, streaming & Spark diagrams you can grasp in seconds.",
    href: "/whiteboards",
    badge: "Visual First",
    icon: Sparkles,
    accent: "bg-purple-700 text-white",
  },
  {
    id: "concept-map",
    category: "visuals",
    title: "Interactive Concept Map",
    subtitle: "5 clean areas linking SQL, Python, Spark, Delta & system design.",
    href: "/concepts?view=mindmap",
    badge: "Map",
    icon: GitBranch,
    accent: "bg-emerald-700 text-white",
  },
  {
    id: "code-practice",
    category: "practice",
    title: "Coding Problems",
    subtitle: "T-SQL, Python, PySpark, Spark SQL & Databricks drills with side-by-side solutions.",
    href: "/code-practice",
    badge: "Hands-On",
    icon: Code2,
    accent: "bg-cyan-700 text-white",
  },
  {
    id: "spark-lab",
    category: "practice",
    title: "Spark Execution Lab",
    subtitle: "Visualize Catalyst plans, shuffle skew, memory spills & slow-job fixes.",
    href: "/spark-engine",
    badge: "Interactive",
    icon: Cpu,
    accent: "bg-indigo-700 text-white",
  },
  {
    id: "compare-code",
    category: "practice",
    title: "Compare Code Matrix",
    subtitle: "See the exact same transformation across PySpark, SQL, DuckDB & Snowflake.",
    href: "/code-practice?tab=matrix",
    badge: "2-Engine View",
    icon: Scale,
    accent: "bg-sky-700 text-white",
  },
  {
    id: "system-design",
    category: "design",
    title: "System Design Scenarios",
    subtitle: "Problem first, architecture canvas, trade-offs & constraint shocks.",
    href: "/architecture",
    badge: "3,457 Scenarios",
    icon: Layers,
    accent: "bg-purple-700 text-white",
  },
  {
    id: "troubleshooting",
    category: "operate",
    title: "Incident Runbooks",
    subtitle: "Search by symptom, inspect real evidence & verify production recovery.",
    href: "/cheat-sheet",
    badge: "Production",
    icon: Wrench,
    accent: "bg-amber-700 text-white",
  },
  {
    id: "finops",
    category: "operate",
    title: "Cost & FinOps Playbooks",
    subtitle: "Estimate DBU spend, diagnose spikes & compare optimization mitigations.",
    href: "/modern-stack?tab=cost",
    badge: "Savings",
    icon: DollarSign,
    accent: "bg-emerald-700 text-white",
  },
];

const EDITORIAL_FEATURES = [
  {
    icon: Sparkles,
    title: "Visual before verbose",
    body: "Every complex topic starts with a hand-drawn whiteboard or interactive flow so you build intuition before reading syntax.",
  },
  {
    icon: GitBranch,
    title: "Connected, not scattered",
    body: "Jump seamlessly from a Concept Map node to its coding drill, whiteboard, incident runbook, and interview follow-up.",
  },
  {
    icon: Code2,
    title: "Real production drills",
    body: "Practice deduplication, SCD Type 2, late events, and skew triage across SQL, Python, PySpark, and Databricks.",
  },
  {
    icon: Cpu,
    title: "Engine-level clarity",
    body: "See why Catalyst picks a SortMergeJoin, why executors spill to disk, and exactly how AQE changes the plan at runtime.",
  },
  {
    icon: Timer,
    title: "Interview-ready fast",
    body: "Switch between calm untimed flashcards and timed mock rounds for coding, debugging, and system design defence.",
  },
  {
    icon: ShieldCheck,
    title: "Local-first & private",
    body: "Your bookmarks, notes, review queue, and progress stay right in your browser—no clutter, paywalls, or lock-in.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Where should I start if I'm a visual learner?",
    a: "Open Whiteboards (/whiteboards) to browse 75 hand-drawn architecture diagrams, or jump into the Concept Map (/concepts?view=mindmap) to click through how SQL, Spark, Delta Lake, and system design connect.",
  },
  {
    q: "Are all existing paths, labs, and coding drills still available?",
    a: "Yes. Every route, query parameter, lab tree, coding drill, whiteboard, and saved bookmark remains intact—organized in the sidebar with quick jumps to Boards and Map pinned at the top.",
  },
  {
    q: "How do I practice for interviews without distractions?",
    a: "Use Q&A Flashcards (/qa-prep) for untimed study, or jump straight into Mock Interviews (/qa-prep?mode=mock) for timed coding, debugging, and architecture rounds.",
  },
  {
    q: "Does this support Dark, Light, and E-Ink reading modes?",
    a: "Yes. Light mode uses the warm sand (#F0EEEB) and deep plum-ink (#200E32) editorial palette, while Dark, Grey, and E-Ink modes remain available in the sidebar switcher with WCAG AA contrast.",
  },
];

export function DashboardClient() {
  const [isClient, setIsClient] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showcaseFilter, setShowcaseFilter] = useState<ShowcaseFilter>("all");
  const [diffMode, setDiffMode] = useState<DiffMode>("pyspark");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeTier = isClient ? getStoredExperienceTier() : "associate";
  const topic = getLastTopic(activeTier);
  const bookmarks = useUserStore((s) => s.bookmarks);
  const userData = useUserStore((s) => s.userData);

  useEffect(() => {
    setIsClient(true);
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hasProgress = isClient && hasRealUserProgress();
  const visibleShowcase =
    showcaseFilter === "all"
      ? SHOWCASE_CARDS
      : SHOWCASE_CARDS.filter((c) => c.category === showcaseFilter);

  return (
    <div className="w-full -mx-2 sm:mx-0 pb-12 text-[var(--ink-primary)]">
      {/* 1. Morphing Floating Top Bar */}
      <div className="sticky top-2 z-20 hidden sm:flex justify-center px-4 mb-6 pointer-events-none">
        <div
          className={cn(
            "pointer-events-auto flex items-center justify-between gap-6 w-full max-w-6xl px-4 py-2.5 transition-all duration-300",
            isScrolled
              ? "rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] shadow-lg"
              : "bg-transparent border border-transparent"
          )}
        >
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-md editorial-ink-tile flex items-center justify-center font-black text-xs">
              M
            </span>
            <span className="font-bold text-sm tracking-tight text-[var(--ink-primary)]">
              Modern Data Engineer
            </span>
          </div>

          <nav aria-label="Homepage quick links" className="hidden md:flex items-center gap-5 text-sm font-medium">
            <Link prefetch={false} href="/whiteboards" className="text-[var(--text-body)] hover:text-[var(--ink-primary)] transition-colors">
              Visuals
            </Link>
            <Link prefetch={false} href="/code-practice" className="text-[var(--text-body)] hover:text-[var(--ink-primary)] transition-colors">
              Practice
            </Link>
            <Link prefetch={false} href="/architecture" className="text-[var(--text-body)] hover:text-[var(--ink-primary)] transition-colors">
              Design
            </Link>
            <Link prefetch={false} href="/qa-prep" className="text-[var(--text-body)] hover:text-[var(--ink-primary)] transition-colors">
              Interviews
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              prefetch={false}
              href="/search-topics"
              className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Search size={13} aria-hidden="true" />
              <span>Search</span>
              <kbd className="font-mono text-[10px] opacity-70">⌘K</kbd>
            </Link>
            <Link
              prefetch={false}
              href="/whiteboards"
              className="editorial-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <span>Start now</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Asymmetric Split Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <p className="uppercase font-semibold text-sm sm:text-base tracking-[-0.01em] text-[var(--text-strong)]">
              Visual Data Engineering Workbench
            </p>

            <h1 className="font-black text-[42px] sm:text-[58px] xl:text-[70px] leading-[1.03] tracking-[-0.04em] text-[var(--ink-primary)] text-balance">
              Master lakehouse systems visually.
            </h1>

            <p className="text-lg sm:text-[20px] leading-[1.65] text-[var(--text-body)] max-w-[500px]">
              Browse 75 hand-drawn whiteboards, trace how Spark &amp; Delta connect, solve real production drills, and walk into interviews ready.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                prefetch={false}
                href={hasProgress ? topic.href : "/whiteboards"}
                className="editorial-btn-primary inline-flex items-center justify-center gap-2.5 h-14 sm:h-16 px-8 text-base sm:text-lg"
              >
                <span>{hasProgress ? "Resume learning" : "Explore whiteboards"}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                prefetch={false}
                href="/concepts?view=mindmap"
                className="editorial-btn-secondary inline-flex items-center justify-center gap-2 h-14 sm:h-16 px-6 text-sm sm:text-base"
              >
                <GitBranch size={16} aria-hidden="true" />
                <span>Concept Map</span>
              </Link>
            </div>

            {/* Trust Stack */}
            <div className="flex items-center gap-3 pt-2">
              <div className="flex -space-x-2.5" aria-hidden="true">
                <span className="w-8 h-8 rounded-full bg-purple-700 border-2 border-[var(--bg-canvas)] text-white text-[10px] font-bold flex items-center justify-center">
                  DE
                </span>
                <span className="w-8 h-8 rounded-full bg-emerald-700 border-2 border-[var(--bg-canvas)] text-white text-[10px] font-bold flex items-center justify-center">
                  SP
                </span>
                <span className="w-8 h-8 rounded-full bg-amber-700 border-2 border-[var(--bg-canvas)] text-white text-[10px] font-bold flex items-center justify-center">
                  DB
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-[var(--text-body)]">
                <strong className="text-[var(--ink-primary)] font-bold">11,629+</strong> curated visuals, scenarios &amp; interview guides
              </p>
            </div>
          </div>

          {/* Right Column: Floating Artifact Sheet + Overlapping Proof Cards */}
          <div className="lg:col-span-6 relative pb-10 sm:pb-6">
            <div className="rounded-3xl bg-[var(--surface-elevated)] border border-[var(--border)] editorial-float p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                    Live Architecture Blueprint
                  </div>
                  <div className="text-lg font-black tracking-tight text-[var(--ink-primary)]">
                    Medallion Lakehouse Flow
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-700 text-white text-[10px] font-semibold">
                  Interactive
                </span>
              </div>

              {/* Clean Visual Pipeline Vignette */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[var(--surface-raised)] border border-[var(--border)] p-3.5 space-y-1.5">
                  <div className="w-7 h-7 rounded-md bg-amber-700 text-white flex items-center justify-center">
                    <Database size={14} aria-hidden="true" />
                  </div>
                  <div className="text-xs font-bold text-[var(--ink-primary)]">Bronze</div>
                  <div className="text-[11px] text-[var(--text-body)] leading-snug">Raw Kafka &amp; Auto Loader</div>
                </div>
                <div className="rounded-2xl bg-[var(--surface-raised)] border border-[var(--border)] p-3.5 space-y-1.5">
                  <div className="w-7 h-7 rounded-md bg-sky-700 text-white flex items-center justify-center">
                    <Zap size={14} aria-hidden="true" />
                  </div>
                  <div className="text-xs font-bold text-[var(--ink-primary)]">Silver</div>
                  <div className="text-[11px] text-[var(--text-body)] leading-snug">Dedup, SCD2 &amp; quality</div>
                </div>
                <div className="rounded-2xl bg-[var(--surface-raised)] border border-[var(--border)] p-3.5 space-y-1.5">
                  <div className="w-7 h-7 rounded-md bg-emerald-700 text-white flex items-center justify-center">
                    <Layers size={14} aria-hidden="true" />
                  </div>
                  <div className="text-xs font-bold text-[var(--ink-primary)]">Gold</div>
                  <div className="text-[11px] text-[var(--text-body)] leading-snug">Star schema &amp; BI serving</div>
                </div>
              </div>

              <div className="rounded-2xl editorial-code-panel p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider opacity-80 font-semibold">
                    Quick Action
                  </div>
                  <div className="text-sm font-bold">
                    Open the 75-board visual atlas
                  </div>
                </div>
                <Link
                  prefetch={false}
                  href="/whiteboards"
                  className="shrink-0 w-9 h-9 rounded-xl bg-[var(--surface-elevated)] text-[var(--ink-primary)] border border-[var(--border)] flex items-center justify-center hover:scale-105 transition-transform"
                  aria-label="Open whiteboards gallery"
                >
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Overlapping Floating Social-Proof Cards */}
            <div className="hidden sm:block absolute -left-6 -bottom-4 rounded-[20px] bg-[var(--surface-elevated)] border border-[var(--border)] editorial-float px-4 py-3 max-w-[230px]">
              <div className="flex items-center gap-1 text-amber-500 mb-1" aria-hidden="true">
                <Star size={13} fill="currentColor" />
                <Star size={13} fill="currentColor" />
                <Star size={13} fill="currentColor" />
                <Star size={13} fill="currentColor" />
                <Star size={13} fill="currentColor" />
              </div>
              <p className="text-xs font-bold text-[var(--ink-primary)] leading-snug">
                3,457 production scenarios
              </p>
              <p className="text-[11px] text-[var(--text-body)]">With trade-offs &amp; failures</p>
            </div>

            <div className="hidden sm:flex items-center gap-2.5 absolute right-4 -bottom-5 rounded-[20px] bg-[var(--surface-elevated)] border border-[var(--border)] editorial-float px-4 py-2.5">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" aria-hidden="true" />
              <div className="text-xs font-bold text-[var(--ink-primary)]">
                {hasProgress ? `${bookmarks.length} saved · ${userData.reviewedCount} done` : "Local progress saved"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Unboxed 3-Column Trust Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-[var(--border)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-3.5">
            <Sparkles size={24} className="text-[var(--ink-primary)] shrink-0 mt-0.5 opacity-80" aria-hidden="true" />
            <p className="text-base font-bold leading-snug text-[var(--ink-primary)]">
              75 hand-drawn boards
              <span className="block text-sm font-normal text-[var(--text-body)] mt-0.5">
                Understand architecture before memorizing APIs.
              </span>
            </p>
          </div>
          <div className="flex items-start gap-3.5">
            <Code2 size={24} className="text-[var(--ink-primary)] shrink-0 mt-0.5 opacity-80" aria-hidden="true" />
            <p className="text-base font-bold leading-snug text-[var(--ink-primary)]">
              Multi-engine drills
              <span className="block text-sm font-normal text-[var(--text-body)] mt-0.5">
                SQL, Python, PySpark, Spark SQL &amp; Databricks.
              </span>
            </p>
          </div>
          <div className="flex items-start gap-3.5">
            <Timer size={24} className="text-[var(--ink-primary)] shrink-0 mt-0.5 opacity-80" aria-hidden="true" />
            <p className="text-base font-bold leading-snug text-[var(--ink-primary)]">
              Built for interviews
              <span className="block text-sm font-normal text-[var(--text-body)] mt-0.5">
                7,225+ Q&amp;A flashcards &amp; timed mock rounds.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 4. 4-Step Zoomed-In "Micro-UI" Feature Rows */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-20 sm:space-y-28">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="uppercase text-xs sm:text-sm font-semibold tracking-wider text-[var(--text-strong)]">
            How it works
          </p>
          <h2 className="font-black text-[30px] sm:text-[46px] leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
            Four calm steps from concept to interview.
          </h2>
        </div>

        {/* Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] gap-10 lg:gap-16 items-center">
          <div className="rounded-3xl bg-[var(--surface-cream)] border border-[var(--border)] p-6 sm:p-8 editorial-float space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-[var(--surface-elevated)] text-[var(--ink-primary)] border border-[var(--border-strong)] text-xs font-bold shadow-xs">
                All Boards
              </span>
              <span className="px-3 py-1 rounded-full border border-[var(--border-strong)] text-xs font-medium text-[var(--text-body)]">
                Spark
              </span>
              <span className="px-3 py-1 rounded-full border border-[var(--border-strong)] text-xs font-medium text-[var(--text-body)]">
                Delta Lake
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4 space-y-2">
                <div className="h-2 w-12 rounded-full bg-purple-600/30" />
                <div className="text-xs font-bold text-[var(--ink-primary)]">AQE Skew Join</div>
                <div className="h-10 rounded-lg bg-[var(--surface-raised)]" />
              </div>
              <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4 space-y-2">
                <div className="h-2 w-12 rounded-full bg-emerald-600/30" />
                <div className="text-xs font-bold text-[var(--ink-primary)]">Kafka → DLQ</div>
                <div className="h-10 rounded-lg bg-[var(--surface-raised)]" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <span className="text-sm font-black font-mono text-purple-700 dark:text-purple-400">01</span>
            <h3 className="font-black text-2xl sm:text-4xl tracking-[-0.025em] leading-[1.08] text-[var(--ink-primary)]">
              See the big picture first
            </h3>
            <p className="text-base sm:text-lg text-[var(--text-body)] leading-relaxed">
              Start with clean hand-drawn whiteboards instead of walls of documentation. Filter by topic and rehearse flows visually.
            </p>
            <Link prefetch={false} href="/whiteboards" className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)] underline underline-offset-4 hover:text-purple-700">
              Browse whiteboards <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] gap-10 lg:gap-16 items-center">
          <div className="rounded-3xl bg-[var(--surface-cream)] border border-[var(--border)] p-6 sm:p-8 editorial-float space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--ink-primary)]">
                Pipelines &amp; Compute
              </span>
              <ArrowRight size={14} className="text-[var(--text-body)]" aria-hidden="true" />
              <span className="px-3 py-1.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--ink-primary)]">
                Spark
              </span>
              <ArrowRight size={14} className="text-[var(--text-body)]" aria-hidden="true" />
              <span className="px-3 py-1.5 rounded-lg editorial-ink-tile shadow-xs">
                AQE
              </span>
            </div>
            <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4 space-y-1.5">
              <div className="text-xs font-bold text-[var(--ink-primary)]">Adaptive Query Execution</div>
              <p className="text-[11px] text-[var(--text-body)] leading-relaxed">
                Coalesces shuffle partitions, converts SortMergeJoin to BroadcastJoin, and splits skewed partitions dynamically.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <span className="text-sm font-black font-mono text-emerald-700 dark:text-emerald-400">02</span>
            <h3 className="font-black text-2xl sm:text-4xl tracking-[-0.025em] leading-[1.08] text-[var(--ink-primary)]">
              Connect every concept
            </h3>
            <p className="text-base sm:text-lg text-[var(--text-body)] leading-relaxed">
              Click through 5 clear topic areas in the Concept Map. Every node links straight to a matching drill, diagram, and prerequisite.
            </p>
            <Link prefetch={false} href="/concepts?view=mindmap" className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)] underline underline-offset-4 hover:text-purple-700">
              Open Concept Map <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Row 3: Interactive Micro-UI Toggle */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] gap-10 lg:gap-16 items-center">
          <div className="rounded-3xl bg-[var(--surface-cream)] border border-[var(--border)] p-6 sm:p-8 editorial-float space-y-4">
            <div className="inline-flex rounded-xl bg-[var(--surface-2)] p-1 border border-[var(--border)]" role="tablist" aria-label="Code preview language">
              <button
                type="button"
                role="tab"
                aria-selected={diffMode === "pyspark"}
                onClick={() => setDiffMode("pyspark")}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                  diffMode === "pyspark"
                    ? "editorial-ink-tile shadow-xs"
                    : "text-[var(--text-body)] hover:text-[var(--ink-primary)]"
                )}
              >
                PySpark
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={diffMode === "sql"}
                onClick={() => setDiffMode("sql")}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                  diffMode === "sql"
                    ? "editorial-ink-tile shadow-xs"
                    : "text-[var(--text-body)] hover:text-[var(--ink-primary)]"
                )}
              >
                Spark SQL
              </button>
            </div>
            <pre className="rounded-2xl editorial-code-panel p-4 text-[11px] sm:text-xs font-mono leading-relaxed overflow-x-auto">
              {diffMode === "pyspark"
                ? `w = Window.partitionBy("order_id")\n  .orderBy(F.col("ts").desc(), F.col("seq").desc())\ndf.withColumn("rn", F.row_number().over(w))\n  .filter("rn = 1")`
                : `SELECT * FROM orders\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY order_id\n  ORDER BY ts DESC, seq DESC\n) = 1;`}
            </pre>
          </div>

          <div className="space-y-4">
            <span className="text-sm font-black font-mono text-cyan-700 dark:text-cyan-400">03</span>
            <h3 className="font-black text-2xl sm:text-4xl tracking-[-0.025em] leading-[1.08] text-[var(--ink-primary)]">
              Practice side-by-side
            </h3>
            <p className="text-base sm:text-lg text-[var(--text-body)] leading-relaxed">
              Solve the same problem in SQL, Python, PySpark, and Databricks. Compare outputs side by side to lock in the pattern.
            </p>
            <Link prefetch={false} href="/code-practice?tab=matrix" className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)] underline underline-offset-4 hover:text-purple-700">
              Compare code engines <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Row 4 */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] gap-10 lg:gap-16 items-center">
          <div className="relative rounded-3xl bg-[var(--surface-cream)] border border-[var(--border)] p-6 sm:p-8 editorial-float">
            <div className="grid grid-cols-2 gap-3 opacity-95">
              <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4 -rotate-1 space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">Coding</div>
                <div className="text-xs font-bold text-[var(--ink-primary)]">45m timed round</div>
              </div>
              <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4 rotate-1 space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-purple-700 dark:text-purple-400">Design</div>
                <div className="text-xs font-bold text-[var(--ink-primary)]">60m system defence</div>
              </div>
            </div>
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-700 text-white text-xs font-bold shadow-md">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Ready for Staff &amp; Senior loops</span>
            </div>
          </div>

          <div className="space-y-4">
            <span className="text-sm font-black font-mono text-amber-700 dark:text-amber-400">04</span>
            <h3 className="font-black text-2xl sm:text-4xl tracking-[-0.025em] leading-[1.08] text-[var(--ink-primary)]">
              Walk into interviews ready
            </h3>
            <p className="text-base sm:text-lg text-[var(--text-body)] leading-relaxed">
              Rehearse timed mock rounds, review company expectations, and retry missed questions right from My Studio.
            </p>
            <Link prefetch={false} href="/qa-prep?mode=mock" className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)] underline underline-offset-4 hover:text-purple-700">
              Start a mock interview <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Filterable Artifact Showcase Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[var(--border)] space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="uppercase text-xs font-semibold tracking-wider text-[var(--text-strong)]">
              Explore the library
            </p>
            <h2 className="font-black text-[30px] sm:text-[48px] leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
              Every tool, one calm place.
            </h2>
          </div>

          {/* Pill-chip filter bar */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter study tools">
            {(
              [
                { id: "all", label: "All" },
                { id: "visuals", label: "Visuals" },
                { id: "practice", label: "Practice" },
                { id: "design", label: "Design" },
                { id: "operate", label: "Operate" },
              ] as Array<{ id: ShowcaseFilter; label: string }>
            ).map((pill) => {
              const active = showcaseFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setShowcaseFilter(pill.id)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer",
                    active
                      ? "bg-[var(--surface-elevated)] text-[var(--ink-primary)] border-2 border-[var(--ink-primary)] shadow-xs"
                      : "bg-transparent text-[var(--text-body)] border border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  )}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleShowcase.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.id}
                prefetch={false}
                href={card.href}
                className="flex flex-col justify-between rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] p-5 editorial-float hover:-translate-y-1 transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn("w-9 h-9 rounded-md flex items-center justify-center shrink-0", card.accent)}>
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-body)]">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--ink-primary)] leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[var(--text-body)] leading-relaxed">
                    {card.subtitle}
                  </p>
                </div>
                <span className="mt-4 pt-3 border-t border-[var(--border)] text-xs font-bold text-[var(--ink-primary)] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Open <ArrowRight size={13} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium text-[var(--text-body)]">
          <span>SQL &amp; Python</span>
          <span aria-hidden="true">•</span>
          <span>PySpark &amp; Databricks</span>
          <span aria-hidden="true">•</span>
          <span>Delta &amp; Iceberg</span>
          <span aria-hidden="true">•</span>
          <span>Microsoft Fabric</span>
          <span aria-hidden="true">•</span>
          <span>Free &amp; local-first</span>
        </div>
      </section>

      {/* 6. Unboxed Editorial Feature Grid (3×2) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[var(--border)] space-y-12">
        <div className="max-w-2xl space-y-2">
          <p className="uppercase text-xs font-semibold tracking-wider text-[var(--text-strong)]">
            Why learners stay
          </p>
          <h2 className="font-black text-[30px] sm:text-[46px] leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
            Designed to feel calm, tactile &amp; obvious.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          {EDITORIAL_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="space-y-3">
                <div className="w-11 h-11 rounded-md editorial-ink-tile flex items-center justify-center">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="text-[20px] font-bold tracking-tight text-[var(--ink-primary)]">
                  {feat.title}
                </h3>
                <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">
                  {feat.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Cream Quick-Route Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              quote: "“Jump straight to the ordered beginner → architect checklist with hands-on labs.”",
              label: "Guided Learning Paths",
              href: "/guided-learning",
              icon: Route,
            },
            {
              quote: "“Trace query execution step by step, master window functions, and compare SQL dialects.”",
              label: "SQL Visual Guide",
              href: "/sql",
              icon: Database,
            },
            {
              quote: "“Review company expectations, practise untimed Q&A, or launch a timed mock round.”",
              label: "Interview Prep Hub",
              href: "/qa-prep",
              icon: MessageSquare,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                prefetch={false}
                href={item.href}
                className="flex flex-col justify-between rounded-2xl bg-[var(--surface-cream)] border border-[var(--border)] shadow-md p-6 hover:-translate-y-0.5 transition-all space-y-6"
              >
                <p className="text-sm sm:text-base italic text-[var(--text-strong)] leading-relaxed">
                  {item.quote}
                </p>
                <div className="flex items-center gap-3 pt-2 border-t border-[var(--border)]">
                  <span className="w-8 h-8 rounded-full editorial-ink-tile flex items-center justify-center shrink-0">
                    <Icon size={14} aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold text-[var(--ink-primary)] underline underline-offset-2">
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 8. Minimal Hairline FAQ Accordion */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="space-y-2 mb-10">
          <p className="uppercase text-xs font-semibold tracking-wider text-[var(--text-strong)]">
            FAQ
          </p>
          <h2 className="font-black text-[30px] sm:text-[46px] leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
            Common questions
          </h2>
        </div>

        <div className="border-b-2 border-[var(--border)]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="border-t-2 border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 py-6 text-left cursor-pointer group"
                >
                  <span className="text-base sm:text-lg font-bold text-[var(--ink-primary)] group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                    {item.q}
                  </span>
                  <span className="shrink-0 text-[var(--ink-primary)]" aria-hidden="true">
                    {isOpen ? <Minus size={20} /> : <Plus size={20} />}
                  </span>
                </button>
                {isOpen && (
                  <p className="pb-6 text-sm sm:text-base text-[var(--text-body)] leading-relaxed max-w-3xl">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
