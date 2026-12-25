"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Code2,
  Compass,
  Cpu,
  Database,
  Eye,
  GitBranch,
  Layers,
  Maximize2,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";
import { CURRICULUM_SECTIONS, DOMAIN_HUB_GROUPS } from "@/data/navigation-data";
import { architectureDiagrams, type ArchitectureDiagramItem } from "@/data/diagrams";
import { useDiagramTheme } from "@/lib/diagram-theme";
import { ThemedWebpImage } from "@/components/ui/themed-webp-image";
import { useUserStore } from "@/store/useUserStore";
import { getLastTopic, getStoredExperienceTier, hasRealUserProgress } from "@/lib/user-progress";
import {
  HomeWhiteboardDeck,
  WhiteboardLightboxModal,
} from "@/components/dashboard/home-whiteboard-deck";
import { HomeDirectoryMatrix } from "@/components/dashboard/home-directory-matrix";
import { TopicHubsGrid } from "@/components/dashboard/topic-hubs-grid";

interface PipelineStage {
  id: string;
  step: string;
  label: string;
  summary: string;
  tools: string;
  detail: string;
  href: string;
  linkLabel: string;
  diagramId: string;
  icon: React.ElementType;
  badgeClass: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "ingest",
    step: "01",
    label: "Ingest",
    summary: "Batch & stream arrival",
    tools: "Kafka, Event Hubs, Auto Loader",
    detail:
      "Land events reliably with checkpoints, schema evolution, and dead-letter queues before transforming a single row.",
    href: "/dataops",
    linkLabel: "DataOps & Ingestion",
    diagramId: "lakehouse-ingestion-autoloader",
    icon: Zap,
    badgeClass: "bg-indigo-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-white/30",
  },
  {
    id: "bronze",
    step: "02",
    label: "Bronze",
    summary: "Immutable raw zone",
    tools: "Delta Lake, Iceberg, Parquet",
    detail:
      "Preserve raw history as append-only tables with source metadata so any downstream bug can be replayed cleanly.",
    href: "/whiteboards?category=storage-engine",
    linkLabel: "Storage Whiteboards",
    diagramId: "delta-lake-under-the-hood",
    icon: Database,
    badgeClass: "bg-amber-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-white/30",
  },
  {
    id: "silver",
    step: "03",
    label: "Silver",
    summary: "Clean & conformed",
    tools: "PySpark, Spark SQL, dbt",
    detail:
      "Deduplicate records, enforce data contracts, handle late events with watermarks, and track history via SCD Type 2.",
    href: "/code-practice",
    linkLabel: "Silver Code Drills",
    diagramId: "databricks-medallion-pipeline",
    icon: Code2,
    badgeClass: "bg-sky-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-white/30",
  },
  {
    id: "gold",
    step: "04",
    label: "Gold",
    summary: "Business aggregates",
    tools: "Liquid Clustering, Star Schema",
    detail:
      "Model fast, metric-consistent facts and dimensions tuned with pruning, clustering, and zero-copy semantics.",
    href: "/sql",
    linkLabel: "SQL & Modeling",
    diagramId: "kimball-dimensional-star-schema",
    icon: Layers,
    badgeClass: "bg-emerald-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-white/30",
  },
  {
    id: "serve",
    step: "05",
    label: "Serve",
    summary: "BI, APIs & AI",
    tools: "Direct Lake, DBSQL, Unity Catalog",
    detail:
      "Deliver sub-second dashboards, governance policies, row/column masking, and feature tables with FinOps visibility.",
    href: "/architecture",
    linkLabel: "System Designs",
    diagramId: "fabric-onelake-direct-lake-architecture",
    icon: BarChart3,
    badgeClass: "bg-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-white/30",
  },
];

const PILLAR_BENTO_META: Record<
  string,
  {
    span: string;
    accentBar: string;
    iconBg: string;
    eyebrow: string;
    description: string;
  }
> = {
  learn: {
    span: "lg:col-span-5",
    accentBar: "bg-sky-700",
    iconBg: "bg-sky-700 text-white",
    eyebrow: "Start here",
    description: "Structured paths, core lakehouse theory, and mastery checkpoints from zero to architect.",
  },
  platforms: {
    span: "lg:col-span-7",
    accentBar: "bg-indigo-700",
    iconBg: "bg-indigo-700 text-white",
    eyebrow: "Core stack",
    description: "Cloud platforms separated cleanly from engines, languages, modeling, BI, and governed AI.",
  },
  design: {
    span: "lg:col-span-4",
    accentBar: "bg-purple-700",
    iconBg: "bg-purple-700 text-white",
    eyebrow: "Build & prove",
    description: "System design scenarios, whiteboards, coding drills, labs, and banking domain patterns.",
  },
  operate: {
    span: "lg:col-span-4",
    accentBar: "bg-emerald-700",
    iconBg: "bg-emerald-700 text-white",
    eyebrow: "Run in prod",
    description: "Runbooks, DataOps SDLC, quality contracts, IaC, governance, FinOps, and HADR.",
  },
  interviews: {
    span: "lg:col-span-4",
    accentBar: "bg-amber-700",
    iconBg: "bg-amber-700 text-white",
    eyebrow: "Get hired",
    description: "Curated Q&A bank, timed mock interviews, defense frameworks, and company guides.",
  },
};

export function DashboardClient() {
  const [isClient, setIsClient] = useState(false);
  const [activeStageId, setActiveStageId] = useState<string>("silver");
  const [browseView, setBrowseView] = useState<"directory" | "clusters">("directory");
  const [lightboxDiagram, setLightboxDiagram] = useState<ArchitectureDiagramItem | null>(null);
  const [lightboxList, setLightboxList] = useState<ArchitectureDiagramItem[]>(architectureDiagrams);
  const [diagramTheme] = useDiagramTheme();
  const isDarkDiagram = diagramTheme === "dark";

  const totalDomainHubs = useMemo(
    () => DOMAIN_HUB_GROUPS.reduce((sum, g) => sum + g.items.length, 0),
    []
  );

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

  const spotlightDiagram = useMemo(
    () =>
      architectureDiagrams.find((d) => d.id === "databricks-medallion-pipeline") ||
      architectureDiagrams[0],
    []
  );

  const activeStageDiagram = useMemo(
    () =>
      architectureDiagrams.find((d) => d.id === activeStage.diagramId) || architectureDiagrams[0],
    [activeStage.diagramId]
  );

  const handleOpenLightbox = useCallback(
    (diagram: ArchitectureDiagramItem, contextList: ArchitectureDiagramItem[] = architectureDiagrams) => {
      setLightboxList(contextList.length > 0 ? contextList : architectureDiagrams);
      setLightboxDiagram(diagram);
    },
    []
  );

  const openCommandPalette = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl 2xl:max-w-[1800px] space-y-5 pb-10">
      {/* 1. Compact, High-Density Split Hero with Live Whiteboard Spotlight */}
      <section className="mineral-surface rounded-2xl p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left: Title, Search, Fast Launch Pills & Compact Metrics */}
          <div className="lg:col-span-7 space-y-3.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mineral-well inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-[var(--foreground)]">
                <BookOpen size={13} aria-hidden="true" />
                <span>Visual Data Engineering Workbench</span>
              </span>
              <span className="font-mono text-[11px] font-semibold text-[var(--muted-foreground)]">
                {formatContentCount(CONTENT_COUNTS.searchDocuments)} indexed items
              </span>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-[1.12] text-[var(--foreground)] text-balance">
                Learn lakehouse systems visually.
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[var(--muted-foreground)] max-w-2xl">
                All {CONTENT_COUNTS.whiteboards} hand-drawn whiteboards, interactive concept maps, and every page &amp; subpage are organized into 5 clear pillars below.
              </p>
            </div>

            {/* Inline Command Palette Trigger */}
            <button
              type="button"
              onClick={openCommandPalette}
              className="mineral-well flex w-full max-w-xl items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm text-[var(--muted-foreground)] transition-[border-color,color] duration-150 hover:border-[var(--border-interactive)] hover:text-[var(--foreground)] cursor-pointer"
              aria-label="Search all learning topics"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Search size={15} className="shrink-0 text-[var(--text-link)]" aria-hidden="true" />
                <span className="[overflow-wrap:anywhere]">
                  Search {formatContentCount(CONTENT_COUNTS.searchDocuments)} topics, diagrams, SQL, Spark, Delta...
                </span>
              </span>
              <kbd className="hidden sm:inline-flex shrink-0 items-center rounded border border-[var(--border)] bg-[var(--surface-1)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--foreground)]">
                ⌘K
              </kbd>
            </button>

            {/* Quick-Jump Visual Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href="#whiteboards-deck"
                className="editorial-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>Browse {CONTENT_COUNTS.whiteboards} Whiteboards</span>
              </a>
              <a
                href="#all-pages-directory"
                onClick={() => setBrowseView("directory")}
                className="mineral-well inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-3)]"
              >
                <Layers size={13} aria-hidden="true" />
                <span>All Pages</span>
              </a>
              <Link
                prefetch={false}
                href="/concepts?view=mindmap"
                className="mineral-well inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-3)]"
              >
                <GitBranch size={13} aria-hidden="true" />
                <span>Concept Map</span>
              </Link>
              <Link
                prefetch={false}
                href="/spark-engine?tab=catalyst"
                className="mineral-well inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-3)]"
              >
                <Cpu size={13} aria-hidden="true" />
                <span>Spark Lab</span>
              </Link>
            </div>

            {/* Single-Row Dense Content Counts */}
            <dl className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[var(--mineral-border,var(--border))] pt-2.5 text-xs text-[var(--muted-foreground)]">
              <div className="flex items-baseline gap-1">
                <dt className="sr-only">Whiteboards</dt>
                <dd>
                  <strong className="font-mono font-bold text-[var(--foreground)]">
                    {CONTENT_COUNTS.whiteboards}
                  </strong>{" "}
                  Whiteboards
                </dd>
              </div>
              <div className="flex items-baseline gap-1">
                <dt className="sr-only">Concepts</dt>
                <dd>
                  <strong className="font-mono font-bold text-[var(--foreground)]">
                    {formatContentCount(CONTENT_COUNTS.concepts)}
                  </strong>{" "}
                  Concepts
                </dd>
              </div>
              <div className="flex items-baseline gap-1">
                <dt className="sr-only">Scenarios</dt>
                <dd>
                  <strong className="font-mono font-bold text-[var(--foreground)]">
                    {formatContentCount(CONTENT_COUNTS.scenarios)}
                  </strong>{" "}
                  Scenarios
                </dd>
              </div>
              <div className="flex items-baseline gap-1">
                <dt className="sr-only">Q&amp;As</dt>
                <dd>
                  <strong className="font-mono font-bold text-[var(--foreground)]">
                    {formatContentCount(CONTENT_COUNTS.qa)}
                  </strong>{" "}
                  Q&amp;As
                </dd>
              </div>
              <div className="flex items-baseline gap-1">
                <dt className="sr-only">Drills</dt>
                <dd>
                  <strong className="font-mono font-bold text-[var(--foreground)]">
                    {formatContentCount(CONTENT_COUNTS.codeDrills)}
                  </strong>{" "}
                  Drills
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: 1-Click Spotlight Whiteboard Card + Resume Bar */}
          <div className="lg:col-span-5 space-y-2.5 min-w-0">
            <div className="mineral-card group relative block w-full overflow-hidden rounded-xl text-left hover:border-[var(--border-interactive)]">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--mineral-border,var(--border))] px-3 py-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--foreground)]">
                  <Eye size={12} aria-hidden="true" />
                  <span>Featured Blueprint (1-Click Zoom)</span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-link)]">
                  <Maximize2 size={11} aria-hidden="true" />
                  <span>Inspect</span>
                </span>
              </div>
              <div
                className={cn(
                  "relative w-full aspect-[16/9] p-1.5 whiteboard-container-themed overflow-hidden [&_a]:z-20",
                  isDarkDiagram ? "whiteboard-container-dark" : "whiteboard-container-light"
                )}
              >
                <ThemedWebpImage
                  src={spotlightDiagram.image}
                  alt={spotlightDiagram.title}
                  theme={diagramTheme}
                  width={640}
                  height={360}
                  priority={true}
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </div>
              <div className="border-t border-[var(--mineral-border,var(--border))] px-3 py-2">
                <button
                  type="button"
                  onClick={() => handleOpenLightbox(spotlightDiagram, architectureDiagrams)}
                  aria-label={`Open ${spotlightDiagram.title} in lightbox`}
                  className="block w-full text-left text-xs font-bold text-[var(--foreground)] leading-snug [overflow-wrap:anywhere] cursor-pointer after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-interactive)]"
                >
                  {spotlightDiagram.title}
                </button>
              </div>
            </div>

            <div className="mineral-well flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs">
              <span className="text-[var(--muted-foreground)] min-w-0 [overflow-wrap:anywhere]">
                {hasProgress ? (
                  <>
                    <strong className="font-semibold text-[var(--foreground)]">{bookmarks.length}</strong> saved,{" "}
                    <strong className="font-semibold text-[var(--foreground)]">{userData.reviewedCount}</strong> reviewed
                  </>
                ) : (
                  "Progress & bookmarks saved locally"
                )}
              </span>
              <Link
                prefetch={false}
                href={hasProgress ? lastTopic.href : "/studio"}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--text-link)] hover:underline"
              >
                <span>{hasProgress ? "Resume" : "My Studio"}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 1.5. Asymmetric 5-Pillar Marble Bento Grid */}
      <section aria-labelledby="bento-pillars-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
          <div>
            <h2
              id="bento-pillars-heading"
              className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)] text-balance"
            >
              5 Pillars — Marble Bento Map
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
              Every topic grouped with its siblings so you can jump straight to what you need.
            </p>
          </div>
          <a
            href="#workspace-directory"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-link)] hover:underline whitespace-nowrap"
          >
            <span>Full 43-page index</span>
            <ArrowRight size={13} aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5">
          {CURRICULUM_SECTIONS.map((section) => {
            const meta = PILLAR_BENTO_META[section.id] || PILLAR_BENTO_META.learn;
            const LeadIcon = section.items[0]?.icon || Layers;
            const leadHref = section.items[0]?.href || "/";
            const previewItems = section.id === "platforms" ? section.items : section.items.slice(0, 8);

            return (
              <article
                key={section.id}
                className={cn(
                  "bento-slab flex flex-col justify-between p-4 sm:p-5 min-w-0",
                  meta.span
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 top-0 h-1 e-ink:bg-[#111111]",
                    meta.accentBar
                  )}
                />

                <div className="space-y-3 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl e-ink:bg-[#111111] e-ink:text-white",
                          meta.iconBg
                        )}
                      >
                        <LeadIcon size={17} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                          {meta.eyebrow}
                        </div>
                        <h3 className="text-base font-bold leading-tight text-[var(--foreground)] [overflow-wrap:anywhere]">
                          {section.title}
                        </h3>
                      </div>
                    </div>
                    <span className="mineral-well shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--foreground)] whitespace-nowrap">
                      {section.items.length} pages
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted-foreground)] text-pretty">
                    {meta.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {previewItems.map((item) => (
                      <Link
                        key={item.id}
                        prefetch={false}
                        href={item.href}
                        className="mineral-well inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-interactive)] hover:bg-[var(--surface-3)] whitespace-nowrap"
                      >
                        <span>{item.shortLabel || item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--mineral-border,var(--border))] flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                    Pillar 0{section.order}
                  </span>
                  <Link
                    prefetch={false}
                    href={leadHref}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-link)] hover:underline whitespace-nowrap"
                  >
                    <span>Explore {section.shortTitle || section.title}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. Inline Visual Whiteboard Library (All 75 Diagrams, 1-Click Lightbox) */}
      <HomeWhiteboardDeck onOpenLightbox={handleOpenLightbox} />

      {/* 3. Compact Interactive Lakehouse Flow with Stage Diagram Preview */}
      <section
        className="mineral-surface rounded-2xl p-4 sm:p-5 space-y-3"
        aria-labelledby="lakehouse-flow-heading"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="lakehouse-flow-heading"
              className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)]"
            >
              How data flows in a lakehouse
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
              Click any stage to inspect its role, preview its whiteboard, or jump to the guide.
            </p>
          </div>
          <Link
            prefetch={false}
            href="/whiteboards"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-link)] hover:underline shrink-0"
          >
            <span>All {CONTENT_COUNTS.whiteboards} diagrams</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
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
                  "flex items-center gap-2.5 rounded-xl border p-3 text-left transition-[background-color,border-color,box-shadow] duration-150 cursor-pointer min-w-0",
                  isSelected
                    ? "border-[var(--border-interactive)] bg-[var(--surface-selected)] shadow-xs e-ink:border-[#111111] e-ink:bg-[#111111] e-ink:text-white"
                    : "mineral-well hover:border-[var(--border-hover)] hover:bg-[var(--surface-3)]"
                )}
              >
                <span className={cn("inline-flex h-8 w-8 items-center justify-center rounded-lg shrink-0", stage.badgeClass)}>
                  <Icon size={15} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div
                    className={cn(
                      "text-xs font-bold leading-tight",
                      isSelected ? "text-[var(--foreground)] e-ink:text-white" : "text-[var(--foreground)]"
                    )}
                  >
                    <span className="font-mono mr-1">{stage.step}</span>
                    {stage.label}
                  </div>
                  <div
                    className={cn(
                      "text-[11px] leading-snug mt-0.5 [overflow-wrap:anywhere]",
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
          className="mineral-well flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl p-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className={cn("inline-flex h-9 w-9 items-center justify-center rounded-lg shrink-0 mt-0.5", activeStage.badgeClass)}>
              <ActiveStageIcon size={16} aria-hidden="true" />
            </span>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
                  <span className="font-mono mr-1.5">{activeStage.step}</span>
                  {activeStage.label}
                </h3>
                <span className="mineral-card rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
                  {activeStage.tools}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed max-w-3xl [overflow-wrap:anywhere]">
                {activeStage.detail}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenLightbox(activeStageDiagram, architectureDiagrams)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer e-ink:bg-[#111111] e-ink:text-white"
            >
              <Eye size={13} aria-hidden="true" />
              <span>Preview Diagram</span>
            </button>
            <Link
              prefetch={false}
              href={activeStage.href}
              className="mineral-card inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-3)]"
            >
              <span>{activeStage.linkLabel}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Unified Workspace Directory & Domain Clusters Switcher */}
      <section
        id="workspace-directory"
        className="mineral-surface rounded-2xl p-4 sm:p-5 space-y-4"
        aria-labelledby="workspace-browse-heading"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[var(--mineral-border,var(--border))] pb-3.5">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
                <Compass size={12} aria-hidden="true" />
                <span>1-Click Directory</span>
              </span>
              <h2
                id="workspace-browse-heading"
                className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)]"
              >
                Browse All Pages &amp; Domain Hubs
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
              Explore all 43 canonical pages across 5 study pillars, or switch to the {DOMAIN_HUB_GROUPS.length} technical domain clusters.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Browse workspace view"
            className="mineral-well inline-flex flex-wrap items-center gap-1.5 rounded-xl p-1.5 self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              id="tab-pillars-directory"
              aria-selected={browseView === "directory"}
              aria-controls="panel-pillars-directory"
              onClick={() => setBrowseView("directory")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-[background-color,color] duration-150 cursor-pointer whitespace-nowrap",
                browseView === "directory"
                  ? "bg-blue-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] e-ink:text-[#111111]"
              )}
            >
              <span>5 Pillars Directory (All 43 Pages)</span>
            </button>
            <button
              type="button"
              role="tab"
              id="tab-domain-clusters"
              aria-selected={browseView === "clusters"}
              aria-controls="panel-domain-clusters"
              onClick={() => setBrowseView("clusters")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-[background-color,color] duration-150 cursor-pointer whitespace-nowrap",
                browseView === "clusters"
                  ? "bg-blue-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] e-ink:text-[#111111]"
              )}
            >
              <span>
                {DOMAIN_HUB_GROUPS.length} Domain Clusters ({totalDomainHubs} Hubs)
              </span>
            </button>
          </div>
        </div>

        {browseView === "directory" ? (
          <div id="panel-pillars-directory" role="tabpanel" aria-labelledby="tab-pillars-directory">
            <HomeDirectoryMatrix embedded />
          </div>
        ) : (
          <div id="panel-domain-clusters" role="tabpanel" aria-labelledby="tab-domain-clusters">
            <TopicHubsGrid embedded />
          </div>
        )}
      </section>

      {/* Global In-Page Whiteboard Zoom Lightbox */}
      <WhiteboardLightboxModal
        diagram={lightboxDiagram}
        diagramsList={lightboxList}
        onClose={() => setLightboxDiagram(null)}
        onSelectDiagram={(next) => setLightboxDiagram(next)}
      />
    </div>
  );
}
