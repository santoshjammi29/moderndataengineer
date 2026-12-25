"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Printer,
  Search,
  ShieldCheck,
  Square,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SchemaContractDiff } from "@/components/calculators/schema-contract-diff";
import { GroupedDomainHubSwitcher } from "@/components/topic-hub-client";
import { TOTAL_WHITEBOARDS_COUNT } from "@/data/whiteboards-learning-data";

export interface QualityConcept {
  id: string;
  term: string;
  category?: string;
  difficulty?: string;
  definition?: string;
  explanation?: string;
  keyPoints?: string[];
}

const QUALITY_PILLARS = [
  {
    title: "1. Write-Audit-Publish (WAP)",
    detail:
      "Write to an isolated branch/staging snapshot, run automated assertions before commit, and promote atomically only on green.",
  },
  {
    title: "2. Quarantine Isolation",
    detail:
      "Route invalid keys, null primaries, and schema-drift payloads to a dead-letter/quarantine table instead of halting downstream SLAs.",
  },
  {
    title: "3. Data Contracts & Schema Gates",
    detail:
      "Enforce versioned producer-consumer schemas, column-level semantics, and backward-compatibility checks in Slim CI.",
  },
  {
    title: "4. Source-to-Target Reconciliation",
    detail:
      "Compare independent batch IDs and monetary sums (Decimal ROUND_HALF_EVEN) — row counts alone miss omissions offset by duplicates.",
  },
  {
    title: "5. Freshness & Volume Anomaly Checks",
    detail:
      "Alert on late arrivals, silent zero-row loads, distribution skew, and SLA breaches before executive dashboards refresh.",
  },
  {
    title: "6. Idempotency & Replay Safety",
    detail:
      "Combine sequence-ordered CDC deduplication, delete markers (tombstones), and deterministic MERGE keys so replays stay invariant.",
  },
];

const QUALITY_WHITEBOARDS = [
  {
    id: "data_quality_wap_quarantine_architecture",
    title: "Write-Audit-Publish & Quarantine Pipeline",
    note: "Isolated staging, automated gate checks, and dead-letter routing.",
  },
  {
    id: "streaming_dlq_recovery_flow_architecture",
    title: "Streaming DLQ & Recovery Flow",
    note: "Poison-pill isolation, replay safety, and offset governance.",
  },
  {
    id: "lakehouse_cicd_promotion_lifecycle_architecture",
    title: "Lakehouse CI/CD Promotion Lifecycle",
    note: "Automated test gates from Dev to QA to UAT to Production.",
  },
];

function difficultyBadge(diff?: string): string {
  switch ((diff || "").toLowerCase()) {
    case "beginner":
    case "l1":
      return "bg-emerald-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
    case "intermediate":
    case "l2":
      return "bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
    case "advanced":
    case "l3":
      return "bg-amber-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
    default:
      return "bg-slate-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]";
  }
}

export function DataQualityClient({ items }: { items: QualityConcept[] }) {
  const storageKey = "mde-mastery:data-quality";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);
  const [checkedPillars, setCheckedPillars] = useState<Record<number, boolean>>({});

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setCheckedPillars(JSON.parse(saved) as Record<number, boolean>);
    } catch {
      // ignore storage errors
    }
  }, []);

  const togglePillar = (idx: number) => {
    setCheckedPillars((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const masteredCount = QUALITY_PILLARS.filter((_, i) => checkedPillars[i]).length;
  const masteryPct = Math.round((masteredCount / QUALITY_PILLARS.length) * 100);

  const categories = useMemo(() => {
    const uniq = Array.from(
      new Set(items.map((c) => c.category).filter((v): v is string => Boolean(v)))
    );
    return ["all", ...uniq.sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((c) => {
      if (category !== "all" && c.category !== category) return false;
      if (!q) return true;
      const hay = [
        c.term,
        c.category,
        c.definition,
        c.explanation,
        ...(c.keyPoints || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, category]);

  return (
    <div className="min-h-screen text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 min-w-0">
        {/* Grouped Domain Hub Switcher */}
        <GroupedDomainHubSwitcher currentHref="/data-quality" />

        {/* Mineral Hero */}
        <header className="mineral-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-700 text-white font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Testing &amp; Data Quality Hub
            </span>
            <span className="mineral-well px-2.5 py-1 rounded-full font-mono text-[var(--muted-foreground)]">
              WAP, Contracts, Quarantine, Observability, Reconciliation
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
                Data Quality, Contracts &amp; Observability
              </h1>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                Production-grade data reliability patterns across Write-Audit-Publish, quarantine tables,
                schema enforcement, and banking-grade reconciliation — unifying {items.length} concepts
                with the ecosystem&rsquo;s automated test suites and DataOps CI/CD gates.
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
                href="/dataops"
                className="mineral-well inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium hover:border-[var(--border-hover)] transition-[border-color,background-color] duration-150"
              >
                DataOps &amp; CI/CD
              </Link>
              <a
                href="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-medium hover:opacity-90 transition-[opacity,background-color] duration-150 e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                Open DataOps Track
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { label: "Quality Concepts", value: String(items.length) },
              { label: "MDE Automated Tests", value: "71 + 3 E2E" },
              { label: "Handbook Core Tracks", value: "6 Tracks" },
              { label: "Related Whiteboards", value: "3" },
            ].map((k) => (
              <div
                key={k.label}
                className="mineral-well rounded-xl px-3.5 py-2.5 min-w-0"
              >
                <div className="text-[11px] text-[var(--muted-foreground)]">{k.label}</div>
                <div className="text-lg font-bold font-mono tabular-nums [overflow-wrap:anywhere]">{k.value}</div>
              </div>
            ))}
          </div>
        </header>

        {/* 6 Mastery Pillars */}
        <section aria-labelledby="pillars-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="pillars-heading" className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
              Six Production Quality Pillars
            </h2>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[var(--muted-foreground)]">
                Mastery: {masteredCount}/{QUALITY_PILLARS.length} ({masteryPct}%)
              </span>
              <div className="mineral-well w-24 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full w-full origin-left bg-emerald-700 transition-transform duration-200 motion-reduce:transition-none e-ink:bg-[#111111]"
                  style={{ transform: `scaleX(${masteryPct / 100})` }}
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {QUALITY_PILLARS.map((p, i) => {
              const done = !!checkedPillars[i];
              return (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => togglePillar(i)}
                  aria-pressed={done}
                  className={cn(
                    "mineral-card text-left p-4 space-y-1.5 min-w-0 cursor-pointer",
                    done && "border-emerald-700 bg-emerald-700/10 e-ink:border-[#111111]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-balance [overflow-wrap:anywhere]">{p.title}</h3>
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 e-ink:text-[#111111]" aria-hidden="true" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--muted-foreground)] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                    {p.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Whiteboards */}
        <section aria-labelledby="wb-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="wb-heading" className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
              Quality &amp; Promotion Whiteboards
            </h2>
            <Link
              prefetch={false}
              href="/whiteboards"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-link)] hover:underline"
            >
              All {TOTAL_WHITEBOARDS_COUNT} whiteboards <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {QUALITY_WHITEBOARDS.map((w) => (
              <Link
                key={w.id}
                prefetch={false}
                href={`/whiteboards?diagram=${w.id}`}
                className="mineral-card p-4 space-y-1.5 min-w-0"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted-foreground)]">
                  <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Whiteboard
                </div>
                <div className="text-sm font-semibold text-balance [overflow-wrap:anywhere]">{w.title}</div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                  {w.note}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Interactive Schema Contract Gate */}
        <section aria-label="Interactive schema contract compatibility gate">
          <SchemaContractDiff />
        </section>

        {/* Searchable Concepts */}
        <section aria-labelledby="concepts-heading" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <h2 id="concepts-heading" className="text-lg font-bold">
                Concepts &amp; Controls ({filtered.length} of {items.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Filtered live from <code className="font-mono">data_concepts.json</code> across WAP, contracts, schema evolution, reconciliation, and observability.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search quality concepts..."
                  aria-label="Search data quality concepts"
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

          <div className="space-y-2.5">
            {filtered.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <article
                  key={item.id}
                  className="mineral-card overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-4 py-3 flex items-start justify-between gap-3 hover:bg-[var(--surface-2)]/50 transition-[background-color] duration-150 cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {item.difficulty && (
                          <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${difficultyBadge(item.difficulty)}`}>
                            {item.difficulty}
                          </span>
                        )}
                        {item.category && (
                          <span className="mineral-well px-2 py-0.5 rounded-full text-[var(--muted-foreground)]">
                            {item.category}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-balance leading-snug [overflow-wrap:anywhere]">
                        {item.term}
                      </h3>
                      {item.definition && (
                        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                          {item.definition}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 mt-1 text-[var(--muted-foreground)]">
                      {isOpen ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--mineral-border,var(--border))] px-4 py-3.5 space-y-3 bg-[var(--surface-2)]/40 text-xs sm:text-sm">
                      {item.explanation && (
                        <p className="leading-relaxed text-pretty [overflow-wrap:anywhere]">{item.explanation}</p>
                      )}
                      {item.keyPoints && item.keyPoints.length > 0 && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">
                            Key Engineering Points
                          </h4>
                          <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed">
                            {item.keyPoints.map((kp, i) => (
                              <li key={i} className="[overflow-wrap:anywhere]">{kp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}

            {filtered.length === 0 && (
              <div className="mineral-card p-8 text-center text-sm text-[var(--muted-foreground)]">
                No data quality concepts match your current filter.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
