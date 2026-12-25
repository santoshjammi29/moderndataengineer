"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  Layers,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GroupedDomainHubSwitcher } from "@/components/topic-hub-client";
import { TOTAL_WHITEBOARDS_COUNT } from "@/data/whiteboards-learning-data";

export interface PythonFollowUp {
  level?: string;
  prompt?: string;
  answer?: string;
}

export interface PythonDrill {
  id: string;
  problemId?: string;
  title: string;
  level?: string;
  category?: string;
  description?: string;
  brief?: string;
  schemaOrSignature?: string;
  fixture?: string;
  expectedOutput?: string;
  hints?: string[];
  code?: string;
  wrongSolution?: {
    title?: string;
    code?: string;
    failingCase?: string;
  };
  complexityOrPhysicalWork?: string;
  assertions?: string[];
  followUps?: PythonFollowUp[];
}

const HANDBOOK_BASE =
  "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/python-fullstack-engineering";

const HANDBOOK_LINKS = [
  {
    title: "10-Level Curriculum",
    detail: "46 modules, 558 runnable examples, fundamentals to distributed architecture.",
    href: `${HANDBOOK_BASE}/curriculum`,
  },
  {
    title: "Flagship Banking Platform",
    detail: "20-module FastAPI + Polars + DuckDB + Decimal(ROUND_HALF_EVEN) reference app.",
    href: `${HANDBOOK_BASE}/flagship-platform`,
  },
  {
    title: "20 End-to-End Projects",
    detail: "Hands-on pipelines, CDC services, data quality gates, and APIs.",
    href: `${HANDBOOK_BASE}/projects`,
  },
  {
    title: "Governance & 50 Runbooks",
    detail: "32 banking controls, DevSecOps checks, and SEV-1 recovery playbooks.",
    href: `${HANDBOOK_BASE}/runbooks`,
  },
];

const PYTHON_DIAGRAMS = [
  {
    id: "python_arrow_polars_architecture",
    title: "Python Arrow & Polars Memory Architecture",
    note: "Zero-copy IPC, columnar execution, and GIL bypass.",
  },
  {
    id: "python_concurrency_gil_asyncio_execution",
    title: "Python Concurrency: GIL, asyncio & Multiprocessing",
    note: "When to pick async I/O, threads, or process pools.",
  },
  {
    id: "fastapi_idempotent_double_entry_ledger",
    title: "FastAPI Idempotent Double-Entry Ledger",
    note: "Banking precision, idempotency keys, and atomic balance checks.",
  },
  {
    id: "python_fullstack_flagship_architecture",
    title: "Python Full-Stack Flagship Platform",
    note: "End-to-end ingestion, validation, API, and observability stack.",
  },
];

const LEVEL_ORDER = ["all", "beginner", "intermediate", "advanced", "hard", "architect"];

function levelBadgeClass(level?: string): string {
  switch ((level || "").toLowerCase()) {
    case "beginner":
      return "bg-emerald-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
    case "intermediate":
      return "bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
    case "advanced":
      return "bg-amber-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
    case "hard":
    case "architect":
      return "bg-rose-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
    default:
      return "bg-slate-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
  }
}

export function PythonClient({ drills }: { drills: PythonDrill[] }) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [category, setCategory] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(drills[0]?.id ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});

  const categories = useMemo(() => {
    const uniq = Array.from(
      new Set(drills.map((d) => d.category).filter((c): c is string => Boolean(c)))
    );
    return ["all", ...uniq.sort()];
  }, [drills]);

  const levelCounts = useMemo(() => {
    const counts: Record<string, number> = { all: drills.length };
    for (const d of drills) {
      const lv = (d.level || "other").toLowerCase();
      counts[lv] = (counts[lv] || 0) + 1;
    }
    return counts;
  }, [drills]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drills.filter((d) => {
      if (level !== "all" && (d.level || "").toLowerCase() !== level) return false;
      if (category !== "all" && d.category !== category) return false;
      if (!q) return true;
      const hay = [d.title, d.description, d.brief, d.category, d.code]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [drills, query, level, category]);

  const copyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div className="min-h-screen text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 min-w-0">
        {/* Grouped Domain Hub Switcher */}
        <GroupedDomainHubSwitcher currentHref="/python" />

        {/* Mineral Hero */}
        <header className="mineral-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-700 text-white font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              Python Full-Stack Track
            </span>
            <span className="mineral-well px-2.5 py-1 rounded-full font-mono text-[var(--muted-foreground)]">
              Python 3.12+, FastAPI, Pydantic v2, Polars, DuckDB
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
                Python Full-Stack Data Engineering Hub
              </h1>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                Explore {drills.length} production Python drills with Bad-vs-Good anti-patterns,
                complexity trade-offs, and multi-tier interview follow-ups — directly bridged to the
                400-file <code className="mineral-well font-mono text-xs px-1.5 py-0.5 rounded">python-fullstack-engineering</code> handbook track.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="mineral-well inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium hover:border-[var(--border-hover)] transition-[border-color,background-color] duration-150 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print Sheet
              </button>
              <Link
                prefetch={false}
                href="/code-practice"
                className="mineral-well inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium hover:border-[var(--border-hover)] transition-[border-color,background-color] duration-150"
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                Code Practice
              </Link>
              <a
                href={HANDBOOK_BASE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:opacity-90 transition-[opacity,background-color] duration-150 e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                Open GitHub Track
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            {[
              { label: "Interactive Drills", value: String(drills.length) },
              { label: "Handbook Files", value: "400" },
              { label: "E2E Projects", value: "20" },
              { label: "Python Whiteboards", value: "4" },
              { label: "Banking Controls", value: "32" },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="mineral-well rounded-xl px-3.5 py-2.5 min-w-0"
              >
                <div className="text-[11px] text-[var(--muted-foreground)]">{kpi.label}</div>
                <div className="text-lg font-bold font-mono tabular-nums [overflow-wrap:anywhere]">{kpi.value}</div>
              </div>
            ))}
          </div>
        </header>

        {/* GitHub Handbook Bridge */}
        <section aria-labelledby="handbook-heading" className="space-y-3">
          <h2 id="handbook-heading" className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
            Companion Handbook Modules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {HANDBOOK_LINKS.map((item) => (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mineral-card p-4 flex flex-col justify-between gap-2 min-w-0"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-balance [overflow-wrap:anywhere]">{item.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                    {item.detail}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Python Whiteboards */}
        <section aria-labelledby="diagrams-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="diagrams-heading" className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
              Python Architecture Whiteboards
            </h2>
            <Link
              prefetch={false}
              href="/whiteboards"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-link)] hover:underline"
            >
              All {TOTAL_WHITEBOARDS_COUNT} whiteboards <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PYTHON_DIAGRAMS.map((d) => (
              <Link
                key={d.id}
                prefetch={false}
                href={`/whiteboards?diagram=${d.id}`}
                className="mineral-card p-4 space-y-1.5 min-w-0"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted-foreground)]">
                  <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Whiteboard
                </div>
                <div className="text-sm font-semibold text-balance [overflow-wrap:anywhere]">{d.title}</div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                  {d.note}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Filter Bar + Interactive Drills */}
        <section aria-labelledby="drills-heading" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <h2 id="drills-heading" className="text-lg font-bold">
                Production Python Drills ({filtered.length} of {drills.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Expand any drill for runnable code, anti-pattern comparison, assertions, and interview follow-ups.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search drills or code..."
                  aria-label="Search Python drills"
                  className="mineral-well pl-8 pr-3 py-1.5 rounded-lg text-xs text-[var(--foreground)] w-52 focus:outline-none focus:border-[var(--border-interactive)]"
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="mineral-well px-2.5 py-1.5 rounded-lg text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--border-interactive)] max-w-[220px]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "All Categories" : c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Level Pills */}
          <div className="flex flex-wrap items-center gap-1.5 print:hidden">
            {LEVEL_ORDER.filter((lv) => lv === "all" || (levelCounts[lv] ?? 0) > 0).map((lv) => {
              const active = level === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium border transition-[background-color,color,border-color] duration-150 capitalize cursor-pointer",
                    active
                      ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                      : "mineral-well text-[var(--foreground)] hover:border-[var(--border-hover)]"
                  )}
                >
                  {lv} <span className="font-mono opacity-85">({levelCounts[lv] ?? 0})</span>
                </button>
              );
            })}
          </div>

          {/* Drill List */}
          <div className="space-y-3">
            {filtered.map((drill) => {
              const isOpen = expandedId === drill.id;
              const hintsVisible = !!showHints[drill.id];
              return (
                <article
                  key={drill.id}
                  className="mineral-card overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : drill.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 hover:bg-[var(--surface-2)]/50 transition-[background-color] duration-150 cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${levelBadgeClass(drill.level)}`}>
                          {drill.level || "core"}
                        </span>
                        {drill.category && (
                          <span className="mineral-well px-2 py-0.5 rounded-full text-[var(--muted-foreground)]">
                            {drill.category}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-balance leading-snug [overflow-wrap:anywhere]">
                        {drill.title}
                      </h3>
                      {drill.description && (
                        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                          {drill.description}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 mt-1 text-[var(--muted-foreground)]">
                      {isOpen ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--mineral-border,var(--border))] px-4 py-4 space-y-4 bg-[var(--surface-2)]/40">
                      {drill.brief && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">
                            Problem Brief
                          </h4>
                          <p className="text-xs sm:text-sm leading-relaxed text-pretty [overflow-wrap:anywhere]">{drill.brief}</p>
                        </div>
                      )}

                      {drill.schemaOrSignature && (
                        <div className="mineral-well rounded-lg px-3 py-2 overflow-x-auto">
                          <code className="font-mono text-xs">{drill.schemaOrSignature}</code>
                        </div>
                      )}

                      {(drill.fixture || drill.expectedOutput) && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                          {drill.fixture && (
                            <div className="space-y-1 min-w-0">
                              <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">
                                Input Fixture
                              </h4>
                              <pre className="mineral-well rounded-lg p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                                {drill.fixture}
                              </pre>
                            </div>
                          )}
                          {drill.expectedOutput && (
                            <div className="space-y-1 min-w-0">
                              <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">
                                Expected Output
                              </h4>
                              <pre className="mineral-well rounded-lg p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                                {drill.expectedOutput}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}

                      {drill.code && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                              Production Solution
                            </h4>
                            <button
                              type="button"
                              onClick={() => copyCode(drill.id, drill.code!)}
                              className="mineral-well inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium hover:border-[var(--border-hover)] transition-[border-color,background-color] duration-150 cursor-pointer print:hidden"
                            >
                              {copiedId === drill.id ? (
                                <>
                                  <Check className="w-3 h-3" aria-hidden="true" /> Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" aria-hidden="true" /> Copy
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="mineral-well rounded-lg p-3.5 text-xs font-mono overflow-x-auto leading-relaxed">
                            <code>{drill.code}</code>
                          </pre>
                        </div>
                      )}

                      {drill.wrongSolution && (
                        <div className="rounded-lg border border-rose-700/40 bg-rose-700/5 p-3 space-y-1.5">
                          <div className="text-xs font-semibold text-rose-700 dark:text-rose-400 e-ink:text-[#111111]">
                            Anti-Pattern: {drill.wrongSolution.title || "Common Pitfall"}
                          </div>
                          {drill.wrongSolution.code && (
                            <pre className="mineral-well text-xs font-mono overflow-x-auto rounded p-2">
                              <code>{drill.wrongSolution.code}</code>
                            </pre>
                          )}
                          {drill.wrongSolution.failingCase && (
                            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">
                              <strong>Why it fails:</strong> {drill.wrongSolution.failingCase}
                            </p>
                          )}
                        </div>
                      )}

                      {drill.complexityOrPhysicalWork && (
                        <div className="mineral-well text-xs rounded-lg px-3 py-2">
                          <strong className="text-[var(--foreground)]">Complexity &amp; Physical Work:</strong>{" "}
                          <span className="text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{drill.complexityOrPhysicalWork}</span>
                        </div>
                      )}

                      {drill.assertions && drill.assertions.length > 0 && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold text-[var(--muted-foreground)] flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            Verification Assertions
                          </h4>
                          <ul className="list-disc pl-5 space-y-1 text-xs font-mono">
                            {drill.assertions.map((a, idx) => (
                              <li key={idx} className="[overflow-wrap:anywhere]">{a}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {drill.hints && drill.hints.length > 0 && (
                        <div className="space-y-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setShowHints((prev) => ({ ...prev, [drill.id]: !prev[drill.id] }))
                            }
                            className="text-xs font-medium text-[var(--text-link)] hover:underline cursor-pointer"
                          >
                            {hintsVisible ? "Hide hints" : `Show ${drill.hints.length} hint(s)`}
                          </button>
                          {hintsVisible && (
                            <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--muted-foreground)]">
                              {drill.hints.map((h, idx) => (
                                <li key={idx} className="[overflow-wrap:anywhere]">{h}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      {drill.followUps && drill.followUps.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[var(--mineral-border,var(--border))]">
                          <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">
                            Interview Follow-Ups
                          </h4>
                          <div className="space-y-2">
                            {drill.followUps.map((f, idx) => (
                              <div
                                key={idx}
                                className="mineral-well rounded-lg p-3 space-y-1 text-xs"
                              >
                                <div className="font-semibold [overflow-wrap:anywhere]">
                                  {f.level && (
                                    <span className="font-mono text-[var(--text-link)] mr-1.5">{f.level}:</span>
                                  )}
                                  {f.prompt}
                                </div>
                                {f.answer && (
                                  <p className="text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">{f.answer}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}

            {filtered.length === 0 && (
              <div className="mineral-card p-8 text-center text-sm text-[var(--muted-foreground)]">
                No Python drills match your current filter. Try clearing your search or selecting &ldquo;all&rdquo;.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
