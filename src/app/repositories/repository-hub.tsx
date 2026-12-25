"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Database,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LEARNING_PATHS,
  REPOSITORIES,
  REPOSITORY_FILTERS,
  type RepositoryFilter,
  type ProjectRepository,
} from "@/data/repositories";

const CATEGORY_STYLES: Record<string, string> = {
  Platform: "border-cyan-500/30 bg-cyan-500/10 text-cyan-800 dark:text-cyan-200 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
  Handbooks: "border-blue-500/30 bg-blue-500/10 text-blue-800 dark:text-blue-200 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
  "Azure & Blueprints": "border-violet-500/30 bg-violet-500/10 text-violet-800 dark:text-violet-200 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
  Experiments: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
  Profile: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
};

const FEATURE_LINKS = [
  {
    title: "Architecture explorer",
    description: "Browse whiteboard blueprints, distributed-system scenarios, and visual architecture references.",
    href: "/architecture?tab=diagrams",
    label: "Open diagrams",
    icon: Layers,
    accent: "text-purple-700 dark:text-purple-300 e-ink:text-[#111111]",
  },
  {
    title: "PySpark practice",
    description: "Work through hands-on DataFrame, Spark SQL, performance, and troubleshooting drills.",
    href: "/code-practice?db=pyspark",
    label: "Open PySpark drills",
    icon: Code2,
    accent: "text-cyan-700 dark:text-cyan-300 e-ink:text-[#111111]",
  },
  {
    title: "SQL practice",
    description: "Practise query patterns, execution order, joins, window functions, and optimization.",
    href: "/sql?tab=drills",
    label: "Open SQL drills",
    icon: Database,
    accent: "text-emerald-700 dark:text-emerald-300 e-ink:text-[#111111]",
  },
  {
    title: "Code and runbooks",
    description: "Read syntax-highlighted examples and production-oriented code across the engineering stack.",
    href: "/code-practice",
    label: "Explore code practice",
    icon: Terminal,
    accent: "text-amber-700 dark:text-amber-300 e-ink:text-[#111111]",
  },
  {
    title: "Learning paths",
    description: "Follow a staged route from foundations through distributed compute to architecture.",
    href: "/guided-learning?tab=curricula",
    label: "View learning paths",
    icon: GraduationCap,
    accent: "text-blue-700 dark:text-blue-300 e-ink:text-[#111111]",
  },
  {
    title: "My progress",
    description: "Return to your personal study workspace, saved material, and learning progress.",
    href: "/studio",
    label: "Open my studio",
    icon: CheckCircle2,
    accent: "text-teal-700 dark:text-teal-300 e-ink:text-[#111111]",
  },
];

function RepositoryCard({ repository }: { repository: ProjectRepository }) {
  return (
    <article
      className={cn(
        "mineral-card group flex h-full flex-col rounded-2xl p-5 min-w-0 hover:-translate-y-0.5 hover:border-[var(--border-interactive)]",
        repository.featured && "ring-1 ring-blue-500/15"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="mineral-well flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--foreground)]">
            <FolderGit2 size={19} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold tracking-tight text-[var(--foreground)] sm:text-base [overflow-wrap:anywhere]">
              {repository.title}
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
              {repository.name}
            </p>
          </div>
        </div>
        <span className={cn("shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold", CATEGORY_STYLES[repository.category])}>
          {repository.category}
        </span>
      </div>

      <p className="mt-4 flex-1 text-sm leading-6 text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
        {repository.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {repository.tags.map((tag) => (
          <span
            key={tag}
            className="mineral-well rounded-md px-2 py-1 text-[11px] font-medium text-[var(--muted-foreground)]"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--mineral-border,var(--border))] pt-3">
        {repository.portalHref && (
          repository.portalHref.startsWith("http") ? (
            <a
              href={repository.portalHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[32px] items-center gap-1.5 py-1.5 text-xs font-semibold text-[var(--text-link)] hover:underline"
            >
              {repository.portalLabel ?? "Open project"}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          ) : (
            <Link
              prefetch={false}
              href={repository.portalHref}
              className="inline-flex min-h-[32px] items-center gap-1.5 py-1.5 text-xs font-semibold text-[var(--text-link)] hover:underline"
            >
              {repository.portalLabel ?? "Explore in portal"}
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          )
        )}
        <a
          href={repository.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="ml-auto inline-flex min-h-[32px] items-center gap-1.5 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
        >
          GitHub
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

export function RepositoryHub() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<RepositoryFilter>("All");

  const filteredRepositories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return REPOSITORIES.filter((repository) => {
      const categoryMatches =
        activeFilter === "All" || repository.category === activeFilter;

      if (!categoryMatches) return false;
      if (!normalizedQuery) return true;

      const searchableText = [
        repository.title,
        repository.name,
        repository.description,
        repository.category,
        ...repository.tags,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [activeFilter, query]);

  const openGlobalSearch = () => {
    window.dispatchEvent(new Event("open-command-palette"));
  };

  const handbookCount = REPOSITORIES.filter(
    (repository) => repository.category === "Handbooks"
  ).length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 pb-16">
      <section className="mineral-surface rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)] lg:items-end">
          <div className="space-y-5 min-w-0">
            <div className="mineral-well inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]">
              <Sparkles size={13} className="text-[var(--text-link)]" aria-hidden="true" />
              <span>Open engineering ecosystem</span>
            </div>

            <div className="space-y-3">
              <h1 className="max-w-3xl text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
                One library. Every layer of modern data engineering.
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-[var(--muted-foreground)] sm:text-base">
                Explore the connected handbooks, architecture blueprints, experiments, and interactive learning tools behind the Modern Data Engineer platform.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={openGlobalSearch}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-800 cursor-pointer e-ink:bg-[#111111] e-ink:text-white"
              >
                <Search size={14} aria-hidden="true" />
                Search the knowledge base
                <kbd className="rounded-md border border-white/25 bg-white/15 px-1.5 py-0.5 font-mono text-[11px]">
                  ⌘K
                </kbd>
              </button>
              <Link
                prefetch={false}
                href="/guided-learning?tab=curricula"
                className="mineral-well inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-3)]"
              >
                <GraduationCap size={14} aria-hidden="true" />
                Explore learning paths
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="mineral-well rounded-2xl p-4">
              <p className="text-3xl font-black tabular-nums font-mono text-[var(--foreground)]">{REPOSITORIES.length}</p>
              <p className="mt-1 text-xs font-medium text-[var(--muted-foreground)]">Learning resources</p>
            </div>
            <div className="mineral-well rounded-2xl p-4">
              <p className="text-3xl font-black tabular-nums font-mono text-[var(--foreground)]">{handbookCount}</p>
              <p className="mt-1 text-xs font-medium text-[var(--muted-foreground)]">Focused handbooks</p>
            </div>
            <div className="mineral-well col-span-2 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-[var(--text-link)]">
                <FolderGit2 size={15} aria-hidden="true" />
                <span className="text-xs font-bold">GitHub remains the source of truth</span>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-[var(--muted-foreground)]">
                Each card links to its source repository or track. GitHub access is required to open private sources.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="repositories-heading" className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--text-link)]">Project directory</p>
            <h2 id="repositories-heading" className="text-xl font-bold tracking-tight text-[var(--foreground)]">
              Explore the learning tracks and projects
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Filter by domain or search across project names, descriptions, and technologies.
            </p>
          </div>

          <label className="relative block w-full lg:max-w-sm">
            <span className="sr-only">Search repositories</span>
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Spark, SQL, Databricks..."
              className="mineral-well h-11 w-full rounded-xl pl-10 pr-10 text-sm text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted-foreground)] focus:border-[var(--border-interactive)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear repository search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </label>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter repositories by category">
          {REPOSITORY_FILTERS.map((filter) => {
            const selected = filter === activeFilter;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveFilter(filter)}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                  selected
                    ? "bg-blue-700 border-blue-700 text-white e-ink:bg-[#111111] e-ink:border-[#111111] e-ink:text-white"
                    : "mineral-well text-[var(--muted-foreground)] hover:border-[var(--border-hover)] hover:text-[var(--foreground)]"
                )}
              >
                {filter}
              </button>
            );
          })}
          <span className="ml-auto self-center text-xs tabular-nums font-mono text-[var(--muted-foreground)]">
            {filteredRepositories.length} of {REPOSITORIES.length}
          </span>
        </div>

        {filteredRepositories.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredRepositories.map((repository) => (
              <RepositoryCard key={repository.slug} repository={repository} />
            ))}
          </div>
        ) : (
          <div className="mineral-well rounded-2xl border border-dashed px-6 py-12 text-center">
            <Search size={24} className="mx-auto text-[var(--muted-foreground)]" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-bold text-[var(--foreground)]">No matching repositories</h3>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">Try another keyword or clear the current filters.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveFilter("All");
              }}
              className="mt-4 text-xs font-semibold text-[var(--text-link)] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      <section aria-labelledby="paths-heading" className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[var(--text-link)]">Curated progression</p>
            <h2 id="paths-heading" className="text-xl font-bold tracking-tight text-[var(--foreground)]">
              Learning paths through the ecosystem
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              A practical sequence that connects the source repositories to the interactive lessons and labs already available in the portal.
            </p>
          </div>
          <Link
            prefetch={false}
            href="/guided-learning?tab=curricula"
            className="inline-flex min-h-[32px] items-center gap-1.5 py-1.5 text-xs font-semibold text-[var(--text-link)] hover:underline"
          >
            Full learning catalogue <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {LEARNING_PATHS.map((path) => (
            <article key={path.number} className="mineral-card flex flex-col rounded-2xl p-4 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[var(--text-link)]">{path.number}</span>
                <span className="h-px w-12 bg-[var(--mineral-border,var(--border))]" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-[var(--foreground)] [overflow-wrap:anywhere]">{path.title}</h3>
              <p className="mt-2 flex-1 text-xs leading-5 text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{path.description}</p>
              <p className="mt-3 text-[11px] font-semibold text-[var(--text-link)]">{path.focus}</p>
              <Link
                prefetch={false}
                href={path.href}
                className="mt-3 inline-flex min-h-[32px] items-center gap-1.5 py-1.5 text-xs font-bold text-[var(--text-link)] hover:underline"
              >
                Start this stage <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <a
                href={REPOSITORIES.find((repository) => repository.slug === path.repository)?.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex min-h-[32px] items-center gap-1 py-1.5 font-mono text-[11px] text-[var(--muted-foreground)] transition-colors hover:text-[var(--text-link)]"
              >
                Source: {path.repositoryLabel} <ExternalLink size={10} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="toolkit-heading" className="space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[var(--text-link)]">One connected workspace</p>
          <h2 id="toolkit-heading" className="text-xl font-bold tracking-tight text-[var(--foreground)]">
            Learn, practise, visualize, and track
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            These are existing platform capabilities surfaced together here, not parallel tools that need separate accounts or setup.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {FEATURE_LINKS.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link
                prefetch={false}
                key={feature.title}
                href={feature.href}
                className="mineral-card group rounded-2xl p-5 min-w-0"
              >
                <div className="flex items-center justify-between">
                  <Icon size={19} className={feature.accent} aria-hidden="true" />
                  <ArrowUpRight size={14} className="text-[var(--muted-foreground)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--text-link)]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-[var(--foreground)]">{feature.title}</h3>
                <p className="mt-1.5 min-h-10 text-xs leading-5 text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{feature.description}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-link)]">
                  {feature.label} <ArrowRight size={12} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mineral-surface overflow-hidden rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mineral-well rounded-xl p-2.5 text-emerald-700 dark:text-emerald-300 e-ink:text-[#111111]">
              <ShieldCheck size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--foreground)]">Your learning progress stays in your workspace</h2>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--muted-foreground)]">
                Use My Studio to return to saved topics and review your progress. The catalogue is available here. Private source links require GitHub access.
              </p>
            </div>
          </div>
          <Link
            prefetch={false}
            href="/studio"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 e-ink:bg-[#111111] e-ink:text-white"
          >
            Open My Studio <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <p className="text-center text-xs leading-5 text-[var(--muted-foreground)]">
        Repository catalogue is a directory of learning tracks and projects. Source code, history, issues, and contribution workflows remain in GitHub.
      </p>
    </div>
  );
}
