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
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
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
      return "bg-emerald-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    case "intermediate":
      return "bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    case "advanced":
      return "bg-amber-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    case "hard":
    case "architect":
      return "bg-rose-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    default:
      return "bg-slate-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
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
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 min-w-0">
        {/* Hero */}
        <header className="space-y-4 border-b border-[var(--border)] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-700 text-white font-medium e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              Python Full-Stack Track
            </span>
            <span className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] font-mono text-[var(--muted-foreground)]">
              Python 3.12+ · FastAPI · Pydantic v2 · Polars · DuckDB
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
                Python Full-Stack Data Engineering Hub
              </h1>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed text-pretty">
                Explore {drills.length} production Python drills with Bad-vs-Good anti-patterns,
                complexity trade-offs, and multi-tier interview follow-ups — directly bridged to the
                400-file <code className="font-mono text-xs px-1 py-0.5 rounded bg-[var(--card)] border border-[var(--border)]">python-fullstack-engineering</code> handbook track.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href="/code-practice"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-medium hover:border-[var(--primary)] transition"
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                Code Practice
              </Link>
              <a
                href={HANDBOOK_BASE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:opacity-90 transition e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]"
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
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5"
              >
                <div className="text-[11px] text-[var(--muted-foreground)]">{kpi.label}</div>
                <div className="text-lg font-bold font-mono tabular-nums">{kpi.value}</div>
              </div>
            ))}
          </div>
        </header>

        {/* GitHub Handbook Bridge */}
        <section aria-labelledby="handbook-heading" className="space-y-3">
          <h2 id="handbook-heading" className="text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Companion Handbook Modules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {HANDBOOK_LINKS.map((item) => (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--primary)] transition flex flex-col justify-between gap-2 min-w-0"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-balance">{item.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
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
            <h2 id="diagrams-heading" className="text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
              Python Architecture Whiteboards
            </h2>
            <Link
              href="/whiteboards"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
            >
              All {TOTAL_WHITEBOARDS_COUNT} whiteboards <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PYTHON_DIAGRAMS.map((d) => (
              <Link
                key={d.id}
                href={`/whiteboards?diagram=${d.id}`}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--primary)] transition space-y-1.5 min-w-0"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted-foreground)]">
                  <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Whiteboard
                </div>
                <div className="text-sm font-semibold text-balance">{d.title}</div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
                  {d.note}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Filter Bar + Interactive Drills */}
        <section aria-labelledby="drills-heading" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 id="drills-heading" className="text-lg font-bold">
                Production Python Drills ({filtered.length} of {drills.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Expand any drill for runnable code, anti-pattern comparison, assertions, and interview follow-ups.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search drills or code..."
                  aria-label="Search Python drills"
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)] w-52 focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] max-w-[220px]"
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
          <div className="flex flex-wrap items-center gap-1.5">
            {LEVEL_ORDER.filter((lv) => lv === "all" || (levelCounts[lv] ?? 0) > 0).map((lv) => {
              const active = level === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition capitalize ${
                    active
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                      : "bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--primary)]"
                  }`}
                >
                  {lv} <span className="font-mono opacity-80">({levelCounts[lv] ?? 0})</span>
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
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : drill.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 hover:bg-[var(--background)]/40 transition"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${levelBadgeClass(drill.level)}`}>
                          {drill.level || "core"}
                        </span>
                        {drill.category && (
                          <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]">
                            {drill.category}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-balance leading-snug">
                        {drill.title}
                      </h3>
                      {drill.description && (
                        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
                          {drill.description}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 mt-1 text-[var(--muted-foreground)]">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--border)] px-4 py-4 space-y-4 bg-[var(--background)]/30">
                      {drill.brief && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                            Problem Brief
                          </h4>
                          <p className="text-xs sm:text-sm leading-relaxed text-pretty">{drill.brief}</p>
                        </div>
                      )}

                      {drill.schemaOrSignature && (
                        <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 overflow-x-auto">
                          <code className="font-mono text-xs">{drill.schemaOrSignature}</code>
                        </div>
                      )}

                      {(drill.fixture || drill.expectedOutput) && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                          {drill.fixture && (
                            <div className="space-y-1 min-w-0">
                              <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                                Input Fixture
                              </h4>
                              <pre className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                                {drill.fixture}
                              </pre>
                            </div>
                          )}
                          {drill.expectedOutput && (
                            <div className="space-y-1 min-w-0">
                              <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                                Expected Output
                              </h4>
                              <pre className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                                {drill.expectedOutput}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}

                      {drill.code && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                              Production Solution
                            </h4>
                            <button
                              type="button"
                              onClick={() => copyCode(drill.id, drill.code!)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--card)] text-[11px] font-medium hover:border-[var(--primary)] transition"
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
                          <pre className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 text-xs font-mono overflow-x-auto leading-relaxed">
                            <code>{drill.code}</code>
                          </pre>
                        </div>
                      )}

                      {drill.wrongSolution && (
                        <div className="rounded-lg border border-rose-700/40 bg-rose-700/5 p-3 space-y-1.5">
                          <div className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                            Anti-Pattern: {drill.wrongSolution.title || "Common Pitfall"}
                          </div>
                          {drill.wrongSolution.code && (
                            <pre className="text-xs font-mono overflow-x-auto bg-[var(--card)] border border-[var(--border)] rounded p-2">
                              <code>{drill.wrongSolution.code}</code>
                            </pre>
                          )}
                          {drill.wrongSolution.failingCase && (
                            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                              <strong>Why it fails:</strong> {drill.wrongSolution.failingCase}
                            </p>
                          )}
                        </div>
                      )}

                      {drill.complexityOrPhysicalWork && (
                        <div className="text-xs rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2">
                          <strong className="text-[var(--foreground)]">Complexity &amp; Physical Work:</strong>{" "}
                          <span className="text-[var(--muted-foreground)]">{drill.complexityOrPhysicalWork}</span>
                        </div>
                      )}

                      {drill.assertions && drill.assertions.length > 0 && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)] flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            Verification Assertions
                          </h4>
                          <ul className="list-disc pl-5 space-y-1 text-xs font-mono">
                            {drill.assertions.map((a, idx) => (
                              <li key={idx} className="break-words">{a}</li>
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
                            className="text-xs font-medium text-[var(--primary)] hover:underline"
                          >
                            {hintsVisible ? "Hide hints" : `Show ${drill.hints.length} hint(s)`}
                          </button>
                          {hintsVisible && (
                            <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--muted-foreground)]">
                              {drill.hints.map((h, idx) => (
                                <li key={idx}>{h}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      {drill.followUps && drill.followUps.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                            Interview Follow-Ups
                          </h4>
                          <div className="space-y-2">
                            {drill.followUps.map((f, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 space-y-1 text-xs"
                              >
                                <div className="font-semibold">
                                  {f.level && (
                                    <span className="font-mono text-[var(--primary)] mr-1.5">{f.level}:</span>
                                  )}
                                  {f.prompt}
                                </div>
                                {f.answer && (
                                  <p className="text-[var(--muted-foreground)] leading-relaxed">{f.answer}</p>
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
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)]">
                No Python drills match your current filter. Try clearing your search or selecting &ldquo;all&rdquo;.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
