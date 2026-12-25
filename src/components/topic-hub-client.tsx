"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Copy,
  ExternalLink,
  Layers,
  Printer,
  Search,
  Square,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DOMAIN_HUB_GROUPS, type DomainHubGroup } from "@/data/navigation-data";
import { TOTAL_WHITEBOARDS_COUNT } from "@/data/whiteboards-learning-data";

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

export interface TopicRunbook {
  symptom: string;
  check: string;
  fix: string;
}

export interface TopicHubProps {
  slug?: string;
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
  runbooks?: TopicRunbook[];
  resources?: TopicResource[];
  conceptsHeading: string;
  items: TopicConcept[];
  interactiveSlot?: React.ReactNode;
}

const DEFAULT_RUNBOOKS: TopicRunbook[] = [
  {
    symptom: "Pipeline or job fails unexpectedly after deployment",
    check: "Compare immutable artifact digest, config env vars, and schema diff against last green release.",
    fix: "Roll back if backward-compatible; otherwise apply forward-repair migration and quarantine affected batch.",
  },
  {
    symptom: "Latency spikes 3x to 10x with unchanged row volume",
    check: "Inspect execution plan, skew ratio (max vs median task), lock waits, or downstream sink saturation.",
    fix: "Eliminate skewed keys/spills, restore sargable filters, or scale the actual bottleneck layer.",
  },
  {
    symptom: "Downstream KPI or row count disagrees with source",
    check: "Reconcile independent primary IDs and monetary sums (Decimal), not just total row counts.",
    fix: "Detect missing vs duplicate IDs, enforce tombstone-safe CDC ordering, and hold publish until green.",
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

function findGroupForPath(pathname: string | null): DomainHubGroup {
  if (pathname) {
    const match = DOMAIN_HUB_GROUPS.find((g) =>
      g.items.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    );
    if (match) return match;
  }
  return DOMAIN_HUB_GROUPS[0];
}

export function GroupedDomainHubSwitcher({
  currentHref,
  className,
}: {
  currentHref?: string;
  className?: string;
}) {
  const pathname = usePathname();
  const activePath = currentHref || pathname || "/";
  const activeGroup = useMemo(() => findGroupForPath(activePath), [activePath]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>(activeGroup.id);

  useEffect(() => {
    setSelectedGroupId(activeGroup.id);
  }, [activeGroup.id]);

  const displayedGroup =
    DOMAIN_HUB_GROUPS.find((g) => g.id === selectedGroupId) || activeGroup;

  return (
    <nav
      aria-label="Domain Hub Switcher"
      className={cn(
        "mineral-surface rounded-2xl p-3 sm:p-3.5 space-y-2.5 print:hidden",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground)] min-w-0">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-700 text-white e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="text-balance">Domain Engineering Hubs</span>
        </div>

        <div
          role="tablist"
          aria-label="Domain hub clusters"
          className="mineral-well flex items-center gap-1 rounded-xl p-1 overflow-x-auto scrollbar-none"
        >
          {DOMAIN_HUB_GROUPS.map((group) => {
            const isSelected = group.id === displayedGroup.id;
            const containsCurrent = group.id === activeGroup.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedGroupId(group.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-[background-color,color,border-color] duration-150 shrink-0 cursor-pointer",
                  isSelected
                    ? "bg-blue-700 text-white font-semibold shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                )}
              >
                <span>{group.shortTitle}</span>
                <span
                  className={cn(
                    "font-mono text-[11px]",
                    isSelected ? "text-white/90" : "text-[var(--muted-foreground)]"
                  )}
                >
                  {group.items.length}
                </span>
                {containsCurrent && !isSelected && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-blue-500 e-ink:bg-[#111111]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        aria-label={displayedGroup.title}
        className="mineral-well rounded-xl p-1.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none"
      >
        {displayedGroup.items.map((hub) => {
          const isCurrent =
            activePath === hub.href || activePath.startsWith(`${hub.href}/`);
          const Icon = hub.icon;
          return (
            <Link
              key={hub.href}
              prefetch={false}
              href={hub.href}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-[background-color,color,border-color] duration-150 shrink-0",
                isCurrent
                  ? "bg-blue-700 text-white font-semibold shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                  : "border border-[var(--mineral-border,var(--border))] bg-[var(--surface-1)] text-[var(--foreground)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-3)]"
              )}
            >
              <Icon
                className={cn(
                  "w-3.5 h-3.5 shrink-0",
                  isCurrent ? "text-white" : "text-[var(--text-link)]"
                )}
                aria-hidden="true"
              />
              <span>{hub.shortLabel || hub.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function TopicHubClient({
  slug,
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
  runbooks,
  resources = [],
  conceptsHeading,
  items,
  interactiveSlot,
}: TopicHubProps) {
  const storageKey = `mde-mastery:${slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [checkedPillars, setCheckedPillars] = useState<Record<number, boolean>>({});

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setCheckedPillars(JSON.parse(saved) as Record<number, boolean>);
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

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

  const masteredCount = pillars.filter((_, i) => checkedPillars[i]).length;
  const masteryPct = pillars.length > 0 ? Math.round((masteredCount / pillars.length) * 100) : 0;
  const activeRunbooks = runbooks && runbooks.length > 0 ? runbooks : DEFAULT_RUNBOOKS;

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
    <div className="min-h-screen text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 min-w-0">
        {/* Grouped Domain Hub Switcher */}
        <GroupedDomainHubSwitcher currentHref={slug ? `/${slug}` : undefined} />

        {/* Mineral Hero */}
        <header className="mineral-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111] ${badgeClass}`}
            >
              {badgeLabel}
            </span>
            <span className="mineral-well px-2.5 py-1 rounded-full font-mono text-[var(--muted-foreground)]">
              {stackLabel}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                {subtitle}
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
                href={secondaryHref}
                className="mineral-well inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium hover:border-[var(--border-hover)] transition-[border-color,background-color] duration-150"
              >
                {secondaryLabel}
              </Link>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium hover:opacity-90 transition-[opacity,background-color] duration-150 e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111] ${badgeClass}`}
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
                className="mineral-well rounded-xl px-3.5 py-2.5 min-w-0"
              >
                <div className="text-[11px] text-[var(--muted-foreground)]">{k.label}</div>
                <div className="text-lg font-bold font-mono tabular-nums [overflow-wrap:anywhere]">{k.value}</div>
              </div>
            ))}
          </div>
        </header>

        {/* Optional Interactive Calculator / Tool Slot */}
        {interactiveSlot && <section className="space-y-3">{interactiveSlot}</section>}

        {/* Interactive Mastery Pillars */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
              {pillarsHeading}
            </h2>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[var(--muted-foreground)]">
                Mastery: {masteredCount}/{pillars.length} ({masteryPct}%)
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
            {pillars.map((p, i) => {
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

        {/* Production Snippets */}
        {snippets.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-semibold text-[var(--foreground)] flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[var(--text-link)]" aria-hidden="true" />
              Production Reference Snippets
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {snippets.map((s, idx) => (
                <div
                  key={s.title}
                  className="mineral-card p-3.5 space-y-2 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-balance [overflow-wrap:anywhere]">{s.title}</div>
                      {s.note && (
                        <div className="text-[11px] text-[var(--muted-foreground)] text-pretty [overflow-wrap:anywhere]">
                          {s.note}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => copySnippet(idx, s.code)}
                      className="mineral-well inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium hover:border-[var(--border-hover)] transition-[border-color,background-color] duration-150 shrink-0 print:hidden cursor-pointer"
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
                  <pre className="mineral-well rounded-lg p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                    <code>{s.code}</code>
                  </pre>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SEV-1 Incident Triage & Runbooks */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-semibold text-[var(--foreground)] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 e-ink:text-[#111111]" aria-hidden="true" />
            SEV-1 Incident Triage &amp; Runbook Matrix
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeRunbooks.map((rb, idx) => (
              <div
                key={idx}
                className="mineral-card p-4 space-y-2 text-xs min-w-0"
              >
                <div className="font-semibold text-sm leading-snug text-balance [overflow-wrap:anywhere]">
                  {rb.symptom}
                </div>
                <p className="text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                  <strong className="text-[var(--foreground)]">Check:</strong> {rb.check}
                </p>
                <p className="text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                  <strong className="text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111]">Fix:</strong> {rb.fix}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Whiteboards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
              Architecture Whiteboards
            </h2>
            <Link
              prefetch={false}
              href="/whiteboards"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-link)] hover:underline"
            >
              All {TOTAL_WHITEBOARDS_COUNT} whiteboards <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {whiteboards.map((w) => (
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

        {/* Resources */}
        {resources.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
              Official Docs &amp; Primary Resources
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {resources.map((r) => (
                <a
                  key={r.href}
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mineral-card p-3.5 flex items-start justify-between gap-2 min-w-0"
                >
                  <div className="space-y-0.5 min-w-0">
                    {r.kind && (
                      <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
                        {r.kind}
                      </div>
                    )}
                    <div className="text-xs sm:text-sm font-medium leading-snug text-pretty [overflow-wrap:anywhere]">
                      {r.label}
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0 mt-0.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Concepts Accordion */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <h2 className="text-lg font-bold">
                {conceptsHeading} ({filtered.length} of {items.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Filtered live from <code className="font-mono">data_concepts.json</code>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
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
                          <span
                            className={`px-2 py-0.5 rounded-full font-medium capitalize ${difficultyBadge(item.difficulty)}`}
                          >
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
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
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
                No concepts match your current filter.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
