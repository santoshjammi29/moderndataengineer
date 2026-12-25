"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Grid2x2,
  Maximize2,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { architectureDiagrams, type ArchitectureDiagramItem } from "@/data/diagrams";
import { useDiagramTheme } from "@/lib/diagram-theme";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { ThemedWebpImage } from "@/components/ui/themed-webp-image";
import { WhiteboardThemeToggle } from "@/components/architecture/whiteboard-theme-toggle";

export const WHITEBOARD_CATEGORY_SLUGS: Record<string, string> = {
  "Compute & Optimization": "compute-optimization",
  "Storage Engine": "storage-engine",
  "Data Pipelines & Ingestion": "pipelines-ingestion",
  "Platform Landscape": "platform-landscape",
  "Fabric & Power BI": "fabric-powerbi",
  "Data Modeling & Architecture": "data-modeling",
  "Governance & Security": "governance-security",
};

const CATEGORY_ORDER = [
  "Compute & Optimization",
  "Data Pipelines & Ingestion",
  "Platform Landscape",
  "Storage Engine",
  "Governance & Security",
  "Data Modeling & Architecture",
  "Fabric & Power BI",
] as const;

const CATEGORY_BADGE_CLASSES: Record<string, string> = {
  "Compute & Optimization": "bg-purple-700 text-white",
  "Data Pipelines & Ingestion": "bg-indigo-700 text-white",
  "Platform Landscape": "bg-sky-700 text-white",
  "Storage Engine": "bg-amber-700 text-white",
  "Governance & Security": "bg-emerald-700 text-white",
  "Data Modeling & Architecture": "bg-teal-700 text-white",
  "Fabric & Power BI": "bg-cyan-700 text-white",
};

const CATEGORY_SHORT_BADGE: Record<string, string> = {
  "Compute & Optimization": "Compute",
  "Data Pipelines & Ingestion": "Pipelines",
  "Platform Landscape": "Platform",
  "Storage Engine": "Storage",
  "Governance & Security": "Governance",
  "Data Modeling & Architecture": "Modeling",
  "Fabric & Power BI": "Fabric",
};

const DIAGRAM_INDEX_MAP = new Map<string, number>(
  architectureDiagrams.map((d, idx) => [d.id, idx + 1])
);

const INITIAL_VISIBLE_COUNT = 8;

interface WhiteboardLightboxModalProps {
  diagram: ArchitectureDiagramItem | null;
  diagramsList: ArchitectureDiagramItem[];
  onClose: () => void;
  onSelectDiagram: (diagram: ArchitectureDiagramItem) => void;
}

export function WhiteboardLightboxModal({
  diagram,
  diagramsList,
  onClose,
  onSelectDiagram,
}: WhiteboardLightboxModalProps) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [theme] = useDiagramTheme();
  const isDark = theme === "dark";
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, Boolean(diagram), onClose);

  useEffect(() => {
    setZoomLevel(1);
  }, [diagram?.id]);

  useEffect(() => {
    if (!diagram) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [diagram]);

  const currentIndex = useMemo(() => {
    if (!diagram) return -1;
    return diagramsList.findIndex((d) => d.id === diagram.id);
  }, [diagram, diagramsList]);

  const handlePrev = useCallback(() => {
    if (diagramsList.length === 0 || currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + diagramsList.length) % diagramsList.length;
    onSelectDiagram(diagramsList[prevIdx]);
  }, [diagramsList, currentIndex, onSelectDiagram]);

  const handleNext = useCallback(() => {
    if (diagramsList.length === 0 || currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % diagramsList.length;
    onSelectDiagram(diagramsList[nextIdx]);
  }, [diagramsList, currentIndex, onSelectDiagram]);

  useEffect(() => {
    if (!diagram) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "+" || e.key === "=") {
        setZoomLevel((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))));
      } else if (e.key === "-") {
        setZoomLevel((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))));
      } else if (e.key === "0") {
        setZoomLevel(1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [diagram, handlePrev, handleNext]);

  if (!diagram) return null;

  const categorySlug = WHITEBOARD_CATEGORY_SLUGS[diagram.category] || "";
  const categoryHref = categorySlug
    ? `/whiteboards?category=${categorySlug}`
    : "/whiteboards";
  const badgeClass = CATEGORY_BADGE_CLASSES[diagram.category] || "bg-indigo-700 text-white";
  const globalIndex = DIAGRAM_INDEX_MAP.get(diagram.id) ?? 1;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${diagram.title} whiteboard preview`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mineral-surface flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl shadow-2xl"
      >
        {/* Header */}
        <div className="mineral-well flex flex-wrap items-center justify-between gap-2 border-b border-[var(--mineral-border,var(--border))] px-4 py-3">
          <div className="min-w-0 flex-1 space-y-0.5 pr-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]", badgeClass)}>
                {diagram.category}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[var(--muted-foreground)]">
                #{globalIndex} of {architectureDiagrams.length}
                {currentIndex !== -1 && diagramsList.length !== architectureDiagrams.length
                  ? ` (${currentIndex + 1}/${diagramsList.length} shown)`
                  : ""}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)] leading-snug [overflow-wrap:anywhere]">
              {diagram.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:block">
              <WhiteboardThemeToggle size="xs" showLabel={false} />
            </div>

            {diagramsList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous whiteboard"
                  title="Previous"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] cursor-pointer"
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next whiteboard"
                  title="Next"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] cursor-pointer"
                >
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))))}
              aria-label="Zoom out"
              title="Zoom out (-)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] cursor-pointer"
            >
              <ZoomOut size={15} aria-hidden="true" />
            </button>
            <span className="w-11 text-center font-mono text-[11px] font-semibold text-[var(--foreground)]">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))))}
              aria-label="Zoom in"
              title="Zoom in (+)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] cursor-pointer"
            >
              <ZoomIn size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(1)}
              aria-label="Reset zoom"
              title="Reset zoom (0)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] cursor-pointer"
            >
              <RotateCcw size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              title="Close (Esc)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] cursor-pointer"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Image Viewport */}
        <div
          className={cn(
            "flex-1 overflow-auto p-3 sm:p-6 flex items-center justify-center min-h-[280px] whiteboard-container-themed",
            isDark ? "whiteboard-container-dark" : "whiteboard-container-light"
          )}
        >
          <div
            style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center center" }}
            className="transition-transform duration-150 w-full max-w-5xl"
          >
            <ThemedWebpImage
              src={diagram.image}
              alt={diagram.title}
              theme={theme}
              width={1376}
              height={768}
              priority={true}
              className="w-full h-auto max-h-[60vh] object-contain rounded-lg"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="mineral-well border-t border-[var(--mineral-border,var(--border))] px-4 py-3 space-y-2.5">
          {diagram.keyPoints && diagram.keyPoints.length > 0 && (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-[var(--foreground)]">
              {diagram.keyPoints.slice(0, 4).map((kp, idx) => (
                <li key={idx} className="flex items-start gap-1.5 leading-snug">
                  <CheckCircle2 size={13} className="text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 e-ink:text-[#111111]" aria-hidden="true" />
                  <span className="[overflow-wrap:anywhere]">{kp}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {diagram.docLink && (
                <a
                  href={diagram.docLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--text-link)] hover:underline"
                >
                  <ExternalLink size={12} aria-hidden="true" />
                  <span>Official Spec</span>
                </a>
              )}
              <span className="text-[11px] text-[var(--muted-foreground)] hidden sm:inline">
                Keyboard: Arrow keys to browse, + / - to zoom, Esc to close
              </span>
            </div>

            <Link
              prefetch={false}
              href={categoryHref}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors e-ink:bg-[#111111] e-ink:text-white"
            >
              <span>Open {diagram.category} Track</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

interface HomeWhiteboardDeckProps {
  onOpenLightbox: (diagram: ArchitectureDiagramItem, contextList: ArchitectureDiagramItem[]) => void;
}

export function HomeWhiteboardDeck({ onOpenLightbox }: HomeWhiteboardDeckProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [theme] = useDiagramTheme();
  const isDark = theme === "dark";

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: architectureDiagrams.length };
    for (const d of architectureDiagrams) {
      counts[d.category] = (counts[d.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredDiagrams = useMemo(() => {
    const q = query.trim().toLowerCase();
    return architectureDiagrams.filter((d) => {
      const catMatch = selectedCategory === "All" || d.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, query]);

  const isFiltering = query.trim().length > 0 || selectedCategory !== "All";
  const visibleDiagrams =
    showAll || isFiltering ? filteredDiagrams : filteredDiagrams.slice(0, INITIAL_VISIBLE_COUNT);
  const hiddenCount = Math.max(0, filteredDiagrams.length - visibleDiagrams.length);

  const handleShuffleOpen = useCallback(() => {
    const pool = filteredDiagrams.length > 0 ? filteredDiagrams : architectureDiagrams;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) onOpenLightbox(picked, pool);
  }, [filteredDiagrams, onOpenLightbox]);

  return (
    <section
      id="whiteboards-deck"
      className="mineral-surface rounded-2xl p-4 sm:p-5 space-y-4"
      aria-labelledby="whiteboards-deck-heading"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-purple-700 px-2 py-0.5 text-[11px] font-bold text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
              <Sparkles size={12} aria-hidden="true" />
              <span>{architectureDiagrams.length} Whiteboards</span>
            </span>
            <h2
              id="whiteboards-deck-heading"
              className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)]"
            >
              Visual Architecture Library
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
            Click any diagram to inspect full-size with zoom &amp; keyboard navigation — zero extra hops.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <WhiteboardThemeToggle size="sm" showLabel={true} className="hidden sm:inline-flex" />

          <button
            type="button"
            onClick={handleShuffleOpen}
            className="mineral-well inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
          >
            <Shuffle size={13} aria-hidden="true" />
            <span>Random Preview</span>
          </button>

          <Link
            prefetch={false}
            href="/whiteboards"
            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 px-3 py-1.5 text-xs font-semibold text-white transition-colors e-ink:bg-[#111111] e-ink:text-white"
          >
            <Grid2x2 size={13} aria-hidden="true" />
            <span>Full Gallery</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter whiteboard categories"
        >
          {["All", ...CATEGORY_ORDER].map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = categoryCounts[cat] || 0;
            const shortLabel =
              cat === "Data Pipelines & Ingestion"
                ? "Pipelines & Ingestion"
                : cat === "Data Modeling & Architecture"
                  ? "Modeling & Design"
                  : cat === "Governance & Security"
                    ? "Governance"
                    : cat === "Compute & Optimization"
                      ? "Compute & Spark"
                      : cat;

            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedCategory(cat);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                  isSelected
                    ? "border-purple-700 bg-purple-700 text-white e-ink:bg-[#111111] e-ink:border-[#111111] e-ink:text-white"
                    : "mineral-well text-[var(--foreground)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-3)]"
                )}
              >
                <span>{shortLabel}</span>
                <span
                  className={cn(
                    "font-mono text-[11px]",
                    isSelected ? "text-white" : "text-[var(--muted-foreground)]"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter ${architectureDiagrams.length} diagrams...`}
            aria-label="Filter whiteboard diagrams"
            className="mineral-well w-full rounded-lg py-1.5 pl-8 pr-7 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--border-interactive)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear diagram filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Dense Thumbnail Grid */}
      {visibleDiagrams.length === 0 ? (
        <div className="mineral-well rounded-xl border border-dashed p-6 text-center space-y-2">
          <p className="text-sm font-semibold text-[var(--foreground)]">
            No diagrams match &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            className="mineral-card inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-3)] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {visibleDiagrams.map((diagram) => {
            const globalNum = DIAGRAM_INDEX_MAP.get(diagram.id) ?? 1;
            const badgeClass = CATEGORY_BADGE_CLASSES[diagram.category] || "bg-indigo-700 text-white";
            const shortBadge = CATEGORY_SHORT_BADGE[diagram.category] || diagram.category;
            return (
              <div
                key={diagram.id}
                className="mineral-card group relative flex flex-col overflow-hidden rounded-xl text-left min-w-0"
              >
                {/* 16:9 Whiteboard Thumbnail */}
                <div
                  className={cn(
                    "relative w-full aspect-[16/9] border-b border-[var(--mineral-border,var(--border))] overflow-hidden p-1.5 whiteboard-container-themed [&_a]:z-20",
                    isDark ? "whiteboard-container-dark" : "whiteboard-container-light"
                  )}
                >
                  <ThemedWebpImage
                    src={diagram.image}
                    alt={diagram.title}
                    theme={theme}
                    width={480}
                    height={270}
                    className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>

                {/* Metadata */}
                <div className="flex flex-1 flex-col justify-between gap-1.5 p-2.5 min-w-0">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className={cn("inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-bold leading-none e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]", badgeClass)}>
                        {shortBadge}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--muted-foreground)] shrink-0">
                        <span>#{globalNum}</span>
                        <Maximize2 size={11} aria-hidden="true" />
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(diagram, filteredDiagrams)}
                      aria-label={`Preview ${diagram.title}`}
                      className="block w-full text-left text-xs font-bold leading-snug text-[var(--foreground)] [overflow-wrap:anywhere] cursor-pointer after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-interactive)]"
                    >
                      {diagram.title}
                    </button>
                  </div>
                  <div className="text-[11px] leading-snug text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                    {diagram.subtitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Expand / Collapse Bar */}
      {!isFiltering && filteredDiagrams.length > INITIAL_VISIBLE_COUNT && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--mineral-border,var(--border))] pt-3">
          <span className="text-xs text-[var(--muted-foreground)]">
            Showing <strong className="text-[var(--foreground)]">{visibleDiagrams.length}</strong> of{" "}
            <strong className="text-[var(--foreground)]">{filteredDiagrams.length}</strong> diagrams
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="mineral-well inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
            >
              <span>{showAll ? "Collapse to 8" : `Show All ${filteredDiagrams.length} Here (+${hiddenCount})`}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
