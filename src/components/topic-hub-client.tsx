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
} from "lucide-react";

export interface TopicConcept {
  id: string;
  term: string;
  category?: string;
  difficulty?: string;
  definition?: string;
  explanation?: string;
  keyPoints?: string[];
}

export interface TopicSnippet {
  title: string;
  language: string;
  code: string;
  note?: string;
}

export interface TopicResource {
  label: string;
  href: string;
  kind?: string;
}

export interface TopicHubProps {
  badgeLabel: string;
  badgeClass: string;
  stackLabel: string;
  title: string;
  subtitle: string;
  githubUrl: string;
  githubLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
  kpis: Array<{ label: string; value: string }>;
  pillarsHeading: string;
  pillars: Array<{ title: string; detail: string }>;
  whiteboards: Array<{ id: string; title: string; note: string }>;
  snippets?: TopicSnippet[];
  resources?: TopicResource[];
  conceptsHeading: string;
  items: TopicConcept[];
}

const HUB_NAV: Array<{ label: string; href: string }> = [
  { label: "SQL", href: "/sql" },
  { label: "Python", href: "/python" },
  { label: "Spark", href: "/spark-engine" },
  { label: "Table Formats", href: "/table-formats" },
  { label: "Data Modeling", href: "/data-modeling" },
  { label: "dbt", href: "/dbt" },
  { label: "Streaming", href: "/streaming" },
  { label: "Fabric", href: "/fabric" },
  { label: "Power BI", href: "/powerbi" },
  { label: "Airflow", href: "/airflow" },
  { label: "DataOps", href: "/dataops" },
  { label: "IaC", href: "/iac" },
  { label: "Git & Scripting", href: "/git-devops" },
  { label: "Data Quality", href: "/data-quality" },
  { label: "Security", href: "/security" },
  { label: "Governance", href: "/governance" },
  { label: "Banking ALM", href: "/banking" },
  { label: "FinOps", href: "/finops" },
  { label: "Resilience", href: "/resilience" },
  { label: "AI & RAG", href: "/ai-rag" },
];

function difficultyBadge(diff?: string): string {
  switch ((diff || "").toLowerCase()) {
    case "beginner":
    case "l1":
      return "bg-emerald-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    case "intermediate":
    case "l2":
      return "bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    case "advanced":
    case "l3":
      return "bg-amber-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    default:
      return "bg-slate-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
  }
}

export function TopicHubClient({
  badgeLabel,
  badgeClass,
  stackLabel,
  title,
  subtitle,
  githubUrl,
  githubLabel,
  secondaryHref,
  secondaryLabel,
  kpis,
  pillarsHeading,
  pillars,
  whiteboards,
  snippets = [],
  resources = [],
  conceptsHeading,
  items,
}: TopicHubProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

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
      const hay = [c.term, c.category, c.definition, c.explanation, ...(c.keyPoints || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, category]);

  const copySnippet = async (idx: number, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((p) => (p === idx ? null : p)), 1500);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 min-w-0">
        {/* Cross-Topic Navigation Strip */}
        <nav
          aria-label="Topic Hubs"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[var(--border)]"
        >
          {HUB_NAV.map((nav) => (
            <Link
              key={nav.href}
              href={nav.href}
              className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] text-[11px] font-medium whitespace-nowrap hover:border-[var(--primary)] transition shrink-0"
            >
              {nav.label}
            </Link>
          ))}
        </nav>

        <header className="space-y-4 border-b border-[var(--border)] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)] ${badgeClass}`}
            >
              {badgeLabel}
            </span>
            <span className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] font-mono text-[var(--muted-foreground)]">
              {stackLabel}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed text-pretty">
                {subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href={secondaryHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-medium hover:border-[var(--primary)] transition"
              >
                {secondaryLabel}
              </Link>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium hover:opacity-90 transition e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)] ${badgeClass}`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                {githubLabel}
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {kpis.map((k) => (
              <div
                key={k.label}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5"
              >
                <div className="text-[11px] text-[var(--muted-foreground)]">{k.label}</div>
                <div className="text-lg font-bold font-mono tabular-nums">{k.value}</div>
              </div>
            ))}
          </div>
        </header>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            {pillarsHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-1.5 min-w-0"
              >
                <h3 className="text-sm font-semibold text-balance">{p.title}</h3>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
                  {p.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {snippets.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)] flex items-center gap-1.5">
              <Code2 className="w-4 h-4" aria-hidden="true" />
              Production Reference Snippets
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {snippets.map((s, idx) => (
                <div
                  key={s.title}
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-balance">{s.title}</div>
                      {s.note && (
                        <div className="text-[11px] text-[var(--muted-foreground)] text-pretty">
                          {s.note}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => copySnippet(idx, s.code)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--background)] text-[11px] font-medium hover:border-[var(--primary)] transition shrink-0"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-3 h-3" aria-hidden="true" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" /> {s.language}
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                    <code>{s.code}</code>
                  </pre>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
              Architecture Whiteboards
            </h2>
            <Link
              href="/whiteboards"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
            >
              All 85 whiteboards <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {whiteboards.map((w) => (
              <Link
                key={w.id}
                href={`/whiteboards?diagram=${w.id}`}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--primary)] transition space-y-1.5 min-w-0"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted-foreground)]">
                  <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Whiteboard
                </div>
                <div className="text-sm font-semibold text-balance">{w.title}</div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
                  {w.note}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {resources.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
              Official Docs &amp; Primary Resources
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {resources.map((r) => (
                <a
                  key={r.href}
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--primary)] transition flex items-start justify-between gap-2 min-w-0"
                >
                  <div className="space-y-0.5 min-w-0">
                    {r.kind && (
                      <div className="text-[10px] font-mono uppercase text-[var(--muted-foreground)]">
                        {r.kind}
                      </div>
                    )}
                    <div className="text-xs sm:text-sm font-medium leading-snug text-pretty">
                      {r.label}
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0 mt-0.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-lg font-bold">
                {conceptsHeading} ({filtered.length} of {items.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Filtered live from <code className="font-mono">data_concepts.json</code>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search concepts..."
                  aria-label={`Search ${title} concepts`}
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

          <div className="space-y-2.5">
            {filtered.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-4 py-3 flex items-start justify-between gap-3 hover:bg-[var(--background)]/40 transition"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {item.difficulty && (
                          <span
                            className={`px-2 py-0.5 rounded-full font-medium capitalize ${difficultyBadge(item.difficulty)}`}
                          >
                            {item.difficulty}
                          </span>
                        )}
                        {item.category && (
                          <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]">
                            {item.category}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-balance leading-snug">
                        {item.term}
                      </h3>
                      {item.definition && (
                        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
                          {item.definition}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 mt-1 text-[var(--muted-foreground)]">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--border)] px-4 py-3.5 space-y-3 bg-[var(--background)]/30 text-xs sm:text-sm">
                      {item.explanation && (
                        <p className="leading-relaxed text-pretty">{item.explanation}</p>
                      )}
                      {item.keyPoints && item.keyPoints.length > 0 && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                            Key Engineering Points
                          </h4>
                          <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed">
                            {item.keyPoints.map((kp, i) => (
                              <li key={i}>{kp}</li>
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
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)]">
                No concepts match your current filter.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
