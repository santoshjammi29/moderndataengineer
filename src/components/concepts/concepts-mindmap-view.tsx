"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  RotateCcw,
  Maximize2,
  Minimize2,
  GitBranch,
  ListTree,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Code2,
  MessageSquare,
  Layers,
  X,
  ZoomIn,
  ZoomOut,
  History,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Concept } from "@/types/data";
import {
  buildConceptMapHierarchy,
  searchConceptMap,
  getConceptStudyDetails,
  CONCEPT_RELATIONSHIPS,
  ConceptAreaId,
  ConceptMapArea,
  ConceptTopicPillar,
  ConceptSubtopicPillar,
  ConceptMapNodeIndex,
} from "@/data/concepts-tree-data";
import { LakehouseMedallionFlow } from "@/components/concepts/lakehouse-medallion-flow";

const LAST_CONCEPT_STORAGE_KEY = "mde_last_map_concept";

interface ConceptsMindmapViewProps {
  concepts: Concept[];
  selectedConceptId?: string | null;
  onSelectConcept?: (conceptId: string | null) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  selectedCategory?: string;
  onCategoryChange?: (cat: string) => void;
  initialLayoutMode?: "map" | "outline" | "mindmap" | "pillars" | "tree";
}

interface SavedBranch {
  areaId: ConceptAreaId | null;
  domainId: string | null;
  topicId: string | null;
  conceptId: string | null;
}

function appendMapReturnParams(href: string, conceptId: string): string {
  const sep = href.includes("?") ? "&" : "?";
  return `${href}${sep}from=mindmap&concept=${encodeURIComponent(conceptId)}`;
}

const RELATION_BADGE_STYLES: Record<string, string> = {
  requires: "bg-blue-700 text-white",
  "often confused with": "bg-amber-700 text-white",
  "used in": "bg-emerald-700 text-white",
};

export function ConceptsMindmapView({
  concepts,
  selectedConceptId: controlledConceptId,
  onSelectConcept,
  initialLayoutMode,
}: ConceptsMindmapViewProps) {
  const hierarchy = useMemo(() => buildConceptMapHierarchy(concepts), [concepts]);

  // View mode: desktop defaults to Map, mobile defaults to drill-down Outline
  const [viewMode, setViewMode] = useState<"map" | "outline">(
    initialLayoutMode === "outline" ? "outline" : "map"
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);

  // Active branch path: Area → Domain → Topic → Concept
  const [selectedAreaId, setSelectedAreaId] = useState<ConceptAreaId | null>(null);
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(
    controlledConceptId || null
  );

  // Search state + restoration of previous branch when clearing search
  const [findQuery, setFindQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const savedBranchBeforeSearch = useRef<SavedBranch | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Bookmarks & Resume last node
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [lastVisitedId, setLastVisitedId] = useState<string | null>(null);

  // SVG connectors measurement between the 4 columns on desktop Map view
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [connectorPaths, setConnectorPaths] = useState<
    Array<{ id: string; d: string; active: boolean; color: string }>
  >([]);

  // Responsive default: mobile < 768px defaults to Outline
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!initialLayoutMode && window.innerWidth < 768) {
      setViewMode("outline");
    }
    try {
      const bm = localStorage.getItem("dataprep_bookmarks");
      if (bm) setBookmarks(JSON.parse(bm));
      const last = localStorage.getItem(LAST_CONCEPT_STORAGE_KEY);
      if (last && hierarchy.byId.has(last)) setLastVisitedId(last);
    } catch {}
  }, [hierarchy.byId, initialLayoutMode]);

  // Select a full path to a concept node
  const focusConceptNode = useCallback(
    (node: ConceptMapNodeIndex, syncUrl = true) => {
      setSelectedAreaId(node.areaId);
      setSelectedDomainId(node.domainId);
      setSelectedTopicId(node.topicId);
      setSelectedConceptId(node.concept.id);
      onSelectConcept?.(node.concept.id);

      try {
        localStorage.setItem(LAST_CONCEPT_STORAGE_KEY, node.concept.id);
        setLastVisitedId(node.concept.id);
      } catch {}

      if (syncUrl && typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("view", "mindmap");
        url.searchParams.delete("tab");
        url.searchParams.set("concept", node.concept.id);
        url.searchParams.delete("area");
        url.searchParams.delete("domain");
        url.searchParams.delete("topic");
        window.history.pushState({}, "", url.toString());
      }
    },
    [onSelectConcept]
  );

  // Hydrate initial selection from URL params or controlled prop + handle browser Back/Forward
  const hydrateFromUrl = useCallback(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const conceptParam = params.get("concept") || params.get("card") || params.get("id") || controlledConceptId;
    const termParam = params.get("term");

    if (conceptParam) {
      const node = hierarchy.byId.get(conceptParam);
      if (node) {
        focusConceptNode(node, false);
        return;
      }
    }

    if (termParam) {
      const matches = searchConceptMap(hierarchy, termParam, 1);
      if (matches[0]) {
        focusConceptNode(matches[0].node, false);
        return;
      }
    }

    const areaParam = params.get("area") as ConceptAreaId | null;
    const domainParam = params.get("domain");
    const topicParam = params.get("topic");
    if (areaParam && hierarchy.areas.some((a) => a.id === areaParam)) {
      setSelectedAreaId(areaParam);
      setSelectedDomainId(domainParam);
      setSelectedTopicId(topicParam);
      setSelectedConceptId(null);
    }
  }, [controlledConceptId, focusConceptNode, hierarchy]);

  useEffect(() => {
    hydrateFromUrl();
  }, [hydrateFromUrl]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => hydrateFromUrl();
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [hydrateFromUrl]);

  // Keyboard shortcuts: / focuses search, Escape closes search or fullscreen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        if (searchFocused) {
          setSearchFocused(false);
          searchInputRef.current?.blur();
        } else if (isFullscreen) {
          setIsFullscreen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen, searchFocused]);

  const activeArea: ConceptMapArea | undefined = useMemo(
    () => hierarchy.areas.find((a) => a.id === selectedAreaId),
    [hierarchy.areas, selectedAreaId]
  );

  const activeDomain: ConceptTopicPillar | undefined = useMemo(
    () => activeArea?.domains.find((d) => d.id === selectedDomainId),
    [activeArea, selectedDomainId]
  );

  const activeTopic: ConceptSubtopicPillar | undefined = useMemo(
    () => activeDomain?.subtopics.find((t) => t.id === selectedTopicId),
    [activeDomain, selectedTopicId]
  );

  const activeConceptNode: ConceptMapNodeIndex | undefined = useMemo(
    () => (selectedConceptId ? hierarchy.byId.get(selectedConceptId) : undefined),
    [hierarchy.byId, selectedConceptId]
  );

  const searchResults = useMemo(
    () => (findQuery.trim() ? searchConceptMap(hierarchy, findQuery, 14) : []),
    [findQuery, hierarchy]
  );

  // Handle Find a concept input change & restore previous branch on clear
  const handleFindChange = (value: string) => {
    if (!findQuery.trim() && value.trim()) {
      savedBranchBeforeSearch.current = {
        areaId: selectedAreaId,
        domainId: selectedDomainId,
        topicId: selectedTopicId,
        conceptId: selectedConceptId,
      };
    }
    setFindQuery(value);
    if (!value.trim() && savedBranchBeforeSearch.current) {
      const prev = savedBranchBeforeSearch.current;
      setSelectedAreaId(prev.areaId);
      setSelectedDomainId(prev.domainId);
      setSelectedTopicId(prev.topicId);
      setSelectedConceptId(prev.conceptId);
      onSelectConcept?.(prev.conceptId);
      savedBranchBeforeSearch.current = null;
    }
  };

  const handleSelectSearchResult = (node: ConceptMapNodeIndex) => {
    savedBranchBeforeSearch.current = null;
    setSearchFocused(false);
    setFindQuery(node.concept.term);
    focusConceptNode(node, true);
  };

  const handleClearSearch = () => {
    handleFindChange("");
    setSearchFocused(false);
  };

  const handleReset = () => {
    setFindQuery("");
    savedBranchBeforeSearch.current = null;
    setSelectedAreaId(null);
    setSelectedDomainId(null);
    setSelectedTopicId(null);
    setSelectedConceptId(null);
    setZoom(1);
    onSelectConcept?.(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("view", "mindmap");
      url.searchParams.delete("concept");
      url.searchParams.delete("area");
      url.searchParams.delete("domain");
      url.searchParams.delete("topic");
      url.searchParams.delete("term");
      window.history.pushState({}, "", url.toString());
    }
  };

  const syncBranchUrl = (areaId: ConceptAreaId | null, domainId: string | null, topicId: string | null) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("view", "mindmap");
    url.searchParams.delete("concept");
    if (areaId) url.searchParams.set("area", areaId);
    else url.searchParams.delete("area");
    if (domainId) url.searchParams.set("domain", domainId);
    else url.searchParams.delete("domain");
    if (topicId) url.searchParams.set("topic", topicId);
    else url.searchParams.delete("topic");
    window.history.pushState({}, "", url.toString());
  };

  const selectArea = (area: ConceptMapArea) => {
    setSelectedAreaId(area.id);
    setSelectedDomainId(null);
    setSelectedTopicId(null);
    setSelectedConceptId(null);
    onSelectConcept?.(null);
    syncBranchUrl(area.id, null, null);
  };

  const selectDomain = (domain: ConceptTopicPillar) => {
    setSelectedAreaId(domain.areaId);
    setSelectedDomainId(domain.id);
    setSelectedTopicId(null);
    setSelectedConceptId(null);
    onSelectConcept?.(null);
    syncBranchUrl(domain.areaId, domain.id, null);
  };

  const selectTopic = (topic: ConceptSubtopicPillar) => {
    setSelectedTopicId(topic.id);
    setSelectedConceptId(null);
    onSelectConcept?.(null);
    syncBranchUrl(selectedAreaId, selectedDomainId, topic.id);
  };

  const toggleBookmark = (conceptId: string) => {
    const exists = bookmarks.includes(conceptId);
    const next = exists ? bookmarks.filter((id) => id !== conceptId) : [...bookmarks, conceptId];
    setBookmarks(next);
    try {
      localStorage.setItem("dataprep_bookmarks", JSON.stringify(next));
      toast.success(exists ? "Removed from bookmarks" : "Saved to My Studio bookmarks");
    } catch {}
  };

  // Compute behind-text SVG bezier connectors between active parent and visible children
  const recomputeConnectors = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || viewMode !== "map") {
      setConnectorPaths([]);
      return;
    }
    const cRect = canvas.getBoundingClientRect();
    const scale = zoom || 1;
    const nextPaths: Array<{ id: string; d: string; active: boolean; color: string }> = [];

    const connect = (fromKey: string, toKey: string, isActive: boolean, color: string) => {
      const fromEl = nodeRefs.current.get(fromKey);
      const toEl = nodeRefs.current.get(toKey);
      if (!fromEl || !toEl) return;
      const fRect = fromEl.getBoundingClientRect();
      const tRect = toEl.getBoundingClientRect();
      const x1 = (fRect.right - cRect.left) / scale;
      const y1 = (fRect.top + fRect.height / 2 - cRect.top) / scale;
      const x2 = (tRect.left - cRect.left) / scale;
      const y2 = (tRect.top + tRect.height / 2 - cRect.top) / scale;
      const cx = (x1 + x2) / 2;
      nextPaths.push({
        id: `${fromKey}->${toKey}`,
        d: `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`,
        active: isActive,
        color,
      });
    };

    if (activeArea) {
      for (const d of activeArea.domains) {
        connect(`area:${activeArea.id}`, `domain:${d.id}`, d.id === selectedDomainId, activeArea.accentHex);
      }
    }
    if (activeDomain) {
      for (const t of activeDomain.subtopics) {
        connect(`domain:${activeDomain.id}`, `topic:${t.id}`, t.id === selectedTopicId, activeDomain.colorHex);
      }
    }
    if (activeTopic) {
      for (const c of activeTopic.concepts) {
        connect(`topic:${activeTopic.id}`, `concept:${c.id}`, c.id === selectedConceptId, activeDomain?.colorHex || "#3b82f6");
      }
    }

    setConnectorPaths(nextPaths);
  }, [activeArea, activeDomain, activeTopic, selectedConceptId, selectedDomainId, selectedTopicId, viewMode, zoom]);

  useEffect(() => {
    const raf = requestAnimationFrame(recomputeConnectors);
    window.addEventListener("resize", recomputeConnectors);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", recomputeConnectors);
    };
  }, [recomputeConnectors]);

  const registerNodeRef = (key: string) => (el: HTMLElement | null) => {
    if (el) nodeRefs.current.set(key, el);
    else nodeRefs.current.delete(key);
  };

  // Build selected concept side panel details
  const studyDetails = useMemo(() => {
    if (!activeConceptNode) return null;
    return getConceptStudyDetails(activeConceptNode.concept, hierarchy);
  }, [activeConceptNode, hierarchy]);

  const activeCrossLinks = useMemo(() => {
    if (!activeConceptNode) return [];
    const direct = CONCEPT_RELATIONSHIPS[activeConceptNode.concept.id] || [];
    return direct
      .map((rel) => {
        const target = hierarchy.byId.get(rel.targetId);
        return target ? { ...rel, target } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [activeConceptNode, hierarchy]);

  const lastVisitedNode = lastVisitedId ? hierarchy.byId.get(lastVisitedId) : undefined;

  const renderConceptPanel = () => {
    if (!activeConceptNode || !studyDetails) return null;
    const { concept } = activeConceptNode;
    const isBookmarked = bookmarks.includes(concept.id);
    const prereqNode = studyDetails.prerequisiteId ? hierarchy.byId.get(studyDetails.prerequisiteId) : undefined;
    const nextNode = studyDetails.nextConceptId ? hierarchy.byId.get(studyDetails.nextConceptId) : undefined;

    return (
      <aside
        aria-label={`Concept details for ${concept.term}`}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-4 sm:p-5 space-y-4 shadow-sm"
      >
        {/* Header & Save Action */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-[11px] font-medium text-[var(--muted-foreground)] break-words">
              {activeConceptNode.areaTitle} → {activeConceptNode.domainTitle} → {activeConceptNode.topicTitle}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)] leading-snug break-words">
              {concept.term}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleBookmark(concept.id)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? "Remove bookmark" : "Save concept"}
              className={cn(
                "p-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer",
                isBookmarked
                  ? "bg-amber-700 text-white border-amber-700"
                  : "bg-[var(--surface-2)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--surface-3)]"
              )}
              title={isBookmarked ? "Saved" : "Save concept"}
            >
              {isBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedConceptId(null);
                onSelectConcept?.(null);
                syncBranchUrl(selectedAreaId, selectedDomainId, selectedTopicId);
              }}
              aria-label="Close concept panel"
              className="p-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Plain-Language Meaning */}
        <div className="space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Plain-language meaning
          </div>
          <p className="text-xs sm:text-sm text-[var(--foreground)] leading-relaxed break-words">
            {studyDetails.plainMeaning}
          </p>
        </div>

        {/* Tiny Worked Example */}
        <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <Sparkles size={11} aria-hidden="true" />
            <span>Worked example</span>
          </div>
          <p className="text-xs text-[var(--foreground)] leading-relaxed break-words">
            {studyDetails.workedExample}
          </p>
        </div>

        {/* Common Mistake */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
            <AlertTriangle size={11} aria-hidden="true" />
            <span>Common mistake</span>
          </div>
          <p className="text-xs text-[var(--foreground)] leading-relaxed break-words">
            {studyDetails.commonMistake}
          </p>
        </div>

        {/* Medallion Lifecycle Diagram ONLY on Medallion concepts */}
        {studyDetails.showMedallionFlow && (
          <div className="pt-1">
            <LakehouseMedallionFlow />
          </div>
        )}

        {/* Primary & Secondary Study Actions (exact links; omit irrelevant actions) */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {studyDetails.problemHref && (
            <Link prefetch={false}
              href={appendMapReturnParams(studyDetails.problemHref, concept.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
            >
              <Code2 size={13} aria-hidden="true" />
              <span>{studyDetails.problemLabel || "Try a problem"}</span>
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          )}
          {studyDetails.qaHref && (
            <Link prefetch={false}
              href={appendMapReturnParams(studyDetails.qaHref, concept.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] transition-colors"
            >
              <MessageSquare size={13} className="text-amber-500" aria-hidden="true" />
              <span>{studyDetails.qaLabel || "Interview question"}</span>
            </Link>
          )}
          {studyDetails.diagramId && (
            <Link prefetch={false}
              href={appendMapReturnParams(`/whiteboards?id=${encodeURIComponent(studyDetails.diagramId)}`, concept.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] transition-colors"
            >
              <Layers size={13} className="text-purple-500" aria-hidden="true" />
              <span>{studyDetails.diagramLabel || "Open diagram"}</span>
            </Link>
          )}
        </div>

        {/* Prerequisite & Next Topic Navigation */}
        {(prereqNode || nextNode) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[var(--border)]">
            {prereqNode && (
              <button
                type="button"
                onClick={() => focusConceptNode(prereqNode, true)}
                className="text-left p-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                  ← Prerequisite
                </div>
                <div className="text-xs font-semibold text-[var(--foreground)] break-words mt-0.5">
                  {prereqNode.concept.term}
                </div>
              </button>
            )}
            {nextNode && (
              <button
                type="button"
                onClick={() => focusConceptNode(nextNode, true)}
                className="text-left p-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Next topic →
                </div>
                <div className="text-xs font-semibold text-[var(--foreground)] break-words mt-0.5">
                  {nextNode.concept.term}
                </div>
              </button>
            )}
          </div>
        )}

        {/* Labelled Secondary Relationships (Only relevant cross-links for selected concept) */}
        {activeCrossLinks.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[var(--border)]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
              Connected concepts
            </div>
            <div className="space-y-1.5">
              {activeCrossLinks.map((rel) => (
                <button
                  key={`${rel.kind}-${rel.targetId}`}
                  type="button"
                  onClick={() => focusConceptNode(rel.target, true)}
                  className="w-full text-left p-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide",
                        RELATION_BADGE_STYLES[rel.kind] || "bg-slate-700 text-white"
                      )}
                    >
                      {rel.kind}
                    </span>
                    <span className="text-xs font-semibold text-[var(--foreground)] break-words">
                      {rel.target.concept.term}
                    </span>
                    <span className="text-[10px] text-[var(--muted-foreground)]">
                      ({rel.target.domainTitle})
                    </span>
                  </div>
                  {rel.note && (
                    <p className="text-[11px] text-[var(--muted-foreground)] leading-snug break-words">
                      {rel.note}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    );
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "space-y-3",
        isFullscreen &&
          "fixed inset-0 z-50 bg-[var(--background)] p-4 sm:p-6 overflow-y-auto"
      )}
    >
      {/* Single Compact Toolbar: Find a concept | Map / Outline | Reset | Full screen */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] shadow-2xs">
        {/* 1. Find a concept */}
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={findQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            onChange={(e) => handleFindChange(e.target.value)}
            placeholder="Find a concept, alias (AQE), or symptom..."
            aria-label="Find a concept"
            className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          {findQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear concept search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
            >
              <X size={13} />
            </button>
          )}

          {/* Search Results Dropdown with Full Parent Path */}
          {searchFocused && findQuery.trim().length > 0 && (
            <div
              role="listbox"
              aria-label="Concept search results"
              className="absolute left-0 right-0 top-full mt-1.5 max-h-80 overflow-y-auto rounded-xl bg-[var(--surface-1)] border border-[var(--border)] shadow-xl p-1.5 z-40 space-y-1"
            >
              {searchResults.length === 0 ? (
                <div className="px-3 py-4 text-xs text-[var(--muted-foreground)] text-center">
                  No concepts matched &ldquo;{findQuery}&rdquo;.
                </div>
              ) : (
                searchResults.map(({ node, matchedVia }) => (
                  <button
                    key={node.concept.id}
                    type="button"
                    role="option"
                    aria-selected={selectedConceptId === node.concept.id}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectSearchResult(node);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[var(--surface-2)] transition-colors cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--foreground)] break-words">
                        {node.concept.term}
                      </span>
                      {matchedVia && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                          {matchedVia}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[var(--muted-foreground)] break-words">
                      {node.areaTitle} → {node.domainTitle} → {node.topicTitle}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Resume pill for returning learners on overview */}
        {!selectedConceptId && lastVisitedNode && (
          <button
            type="button"
            onClick={() => focusConceptNode(lastVisitedNode, true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/25 text-xs font-semibold text-blue-600 dark:text-blue-400 transition-colors cursor-pointer"
          >
            <History size={13} aria-hidden="true" />
            <span>Resume: {lastVisitedNode.concept.term}</span>
          </button>
        )}

        {/* Right Controls: Map / Outline | Reset | Full screen */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            role="group"
            aria-label="Concept Map view mode"
            className="inline-flex items-center p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"
          >
            <button
              type="button"
              onClick={() => setViewMode("map")}
              aria-pressed={viewMode === "map"}
              className={cn(
                "inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer",
                viewMode === "map"
                  ? "bg-blue-700 text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <GitBranch size={12} aria-hidden="true" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("outline")}
              aria-pressed={viewMode === "outline"}
              className={cn(
                "inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer",
                viewMode === "outline"
                  ? "bg-blue-700 text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <ListTree size={12} aria-hidden="true" />
              <span>Outline</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] transition-colors cursor-pointer"
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 size={12} aria-hidden="true" /> : <Maximize2 size={12} aria-hidden="true" />}
            <span className="hidden sm:inline">{isFullscreen ? "Exit" : "Full screen"}</span>
          </button>
        </div>
      </div>

      {/* Selected Path Trail + Consistent Unique Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--muted-foreground)]">
        <div className="flex flex-wrap items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={handleReset}
            className="font-semibold hover:text-[var(--foreground)] cursor-pointer"
          >
            All 5 areas
          </button>
          {activeArea && (
            <>
              <ChevronRight size={12} aria-hidden="true" />
              <button
                type="button"
                onClick={() => selectArea(activeArea)}
                className={cn(
                  "hover:text-[var(--foreground)] cursor-pointer",
                  !activeDomain && "font-bold text-[var(--foreground)]"
                )}
              >
                {activeArea.title}
              </button>
            </>
          )}
          {activeDomain && (
            <>
              <ChevronRight size={12} aria-hidden="true" />
              <button
                type="button"
                onClick={() => selectDomain(activeDomain)}
                className={cn(
                  "hover:text-[var(--foreground)] cursor-pointer",
                  !activeTopic && "font-bold text-[var(--foreground)]"
                )}
              >
                {activeDomain.title}
              </button>
            </>
          )}
          {activeTopic && (
            <>
              <ChevronRight size={12} aria-hidden="true" />
              <button
                type="button"
                onClick={() => selectTopic(activeTopic)}
                className={cn(
                  "hover:text-[var(--foreground)] cursor-pointer",
                  !activeConceptNode && "font-bold text-[var(--foreground)]"
                )}
              >
                {activeTopic.title}
              </button>
            </>
          )}
          {activeConceptNode && (
            <>
              <ChevronRight size={12} aria-hidden="true" />
              <span className="font-bold text-[var(--foreground)] break-words">
                {activeConceptNode.concept.term}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
          <span>
            {hierarchy.areas.length} areas · {hierarchy.domains.length} domains · {hierarchy.totalUniqueConcepts} concepts
          </span>
          {viewMode === "map" && (
            <div className="hidden md:inline-flex items-center gap-1 ml-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.1).toFixed(2)))}
                aria-label="Zoom out"
                className="p-1 rounded bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] cursor-pointer"
              >
                <ZoomOut size={11} />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(2)))}
                aria-label="Zoom in"
                className="p-1 rounded bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] cursor-pointer"
              >
                <ZoomIn size={11} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* DESKTOP LEFT-TO-RIGHT BRANCHING MAP VIEW                          */}
      {/* ================================================================= */}
      {viewMode === "map" ? (
        <div className={cn("grid gap-4 items-start", activeConceptNode ? "grid-cols-1 xl:grid-cols-12" : "grid-cols-1")}>
          <div
            className={cn(
              "rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-4 overflow-x-auto",
              activeConceptNode ? "xl:col-span-7" : "col-span-1"
            )}
          >
            <div
              ref={canvasRef}
              style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
              className="relative min-w-[680px]"
            >
              {/* Behind-text curved SVG connectors */}
              <svg
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
              >
                {connectorPaths.map((p) => (
                  <path
                    key={p.id}
                    d={p.d}
                    fill="none"
                    stroke={p.active ? p.color : "var(--border)"}
                    strokeWidth={p.active ? 2.5 : 1.5}
                    strokeOpacity={p.active ? 0.9 : 0.6}
                  />
                ))}
              </svg>

              {/* Progressive Columns: Area → Domain → Topic → Concept */}
              <div className="relative z-10 grid grid-cols-12 gap-6 items-start">
                {/* Column 1: Five Starting Areas */}
                <div className={cn("space-y-2.5", activeArea ? "col-span-3" : "col-span-12 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 space-y-0")}>
                  {!activeArea && (
                    <div className="col-span-full text-xs text-[var(--muted-foreground)] pb-1">
                      Select a starting area to branch into domains, topics, and individual concepts.
                    </div>
                  )}
                  {hierarchy.areas.map((area) => {
                    const isSelected = selectedAreaId === area.id;
                    return (
                      <button
                        key={area.id}
                        ref={registerNodeRef(`area:${area.id}`)}
                        type="button"
                        onClick={() => selectArea(area)}
                        aria-expanded={isSelected}
                        className={cn(
                          "w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 bg-[var(--surface-1)]",
                          isSelected
                            ? "border-2 border-blue-600 dark:border-blue-400 shadow-sm ring-2 ring-blue-500/20"
                            : "border-[var(--border)] hover:border-blue-500/40 bg-[var(--surface-2)]/60"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-[var(--foreground)] break-words">
                            {area.title}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border)] text-[var(--muted-foreground)] shrink-0">
                            {area.totalCount}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--muted-foreground)] leading-snug break-words">
                          {area.domains.map((d) => d.shortTitle).join(" · ")}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Column 2: Domains inside Selected Area */}
                {activeArea && (
                  <div className="col-span-3 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] px-1">
                      Domains ({activeArea.domains.length})
                    </div>
                    {activeArea.domains.map((domain) => {
                      const isSelected = selectedDomainId === domain.id;
                      return (
                        <button
                          key={domain.id}
                          ref={registerNodeRef(`domain:${domain.id}`)}
                          type="button"
                          onClick={() => selectDomain(domain)}
                          aria-expanded={isSelected}
                          className={cn(
                            "w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer space-y-1 bg-[var(--surface-1)]",
                            isSelected
                              ? "border-2 border-blue-600 dark:border-blue-400 shadow-sm font-semibold"
                              : "border-[var(--border)] hover:border-blue-500/40"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--foreground)] break-words">
                              {domain.title}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted-foreground)] shrink-0">
                              {domain.totalCount}
                            </span>
                          </div>
                          <p className="text-[10px] text-[var(--muted-foreground)] leading-snug break-words">
                            {domain.subtopics.length} topics
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Column 3: Topics inside Selected Domain */}
                {activeDomain && (
                  <div className="col-span-3 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] px-1">
                      Topics ({activeDomain.subtopics.length})
                    </div>
                    {activeDomain.subtopics.map((topic) => {
                      const isSelected = selectedTopicId === topic.id;
                      return (
                        <button
                          key={topic.id}
                          ref={registerNodeRef(`topic:${topic.id}`)}
                          type="button"
                          onClick={() => selectTopic(topic)}
                          aria-expanded={isSelected}
                          className={cn(
                            "w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer space-y-1 bg-[var(--surface-1)]",
                            isSelected
                              ? "border-2 border-emerald-600 dark:border-emerald-400 shadow-sm"
                              : "border-[var(--border)] hover:border-emerald-500/40"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[var(--foreground)] break-words">
                              {topic.title}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted-foreground)] shrink-0">
                              {topic.concepts.length}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Column 4: Concepts inside Selected Topic */}
                {activeTopic && (
                  <div className="col-span-3 space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] px-1 sticky top-0 bg-[var(--surface-1)] py-0.5">
                      Concepts ({activeTopic.concepts.length})
                    </div>
                    {activeTopic.concepts.map((concept) => {
                      const isSelected = selectedConceptId === concept.id;
                      const node = hierarchy.byId.get(concept.id);
                      return (
                        <button
                          key={concept.id}
                          ref={registerNodeRef(`concept:${concept.id}`)}
                          type="button"
                          onClick={() => node && focusConceptNode(node, true)}
                          aria-pressed={isSelected}
                          className={cn(
                            "w-full text-left px-3 py-2 rounded-xl border text-xs transition-all cursor-pointer bg-[var(--surface-1)] break-words leading-snug",
                            isSelected
                              ? "border-2 border-blue-600 dark:border-blue-400 bg-blue-500/10 font-bold text-[var(--foreground)]"
                              : "border-[var(--border)] hover:border-blue-500/40 text-[var(--foreground)]"
                          )}
                        >
                          {concept.term}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Side Concept Details Panel */}
          {activeConceptNode && (
            <div className="xl:col-span-5">{renderConceptPanel()}</div>
          )}
        </div>
      ) : (
        /* ================================================================= */
        /* MOBILE-FIRST DRILL-DOWN OUTLINE VIEW (Zero drag/pinch needed)     */
        /* ================================================================= */
        <div className="space-y-3">
          {/* Back button when drilled in */}
          {activeArea && (
            <button
              type="button"
              onClick={() => {
                if (activeConceptNode) {
                  setSelectedConceptId(null);
                  onSelectConcept?.(null);
                  syncBranchUrl(selectedAreaId, selectedDomainId, selectedTopicId);
                } else if (activeTopic) {
                  setSelectedTopicId(null);
                  syncBranchUrl(selectedAreaId, selectedDomainId, null);
                } else if (activeDomain) {
                  setSelectedDomainId(null);
                  syncBranchUrl(selectedAreaId, null, null);
                } else {
                  handleReset();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] cursor-pointer"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>
                {activeConceptNode
                  ? `Back to ${activeTopic?.title}`
                  : activeTopic
                  ? `Back to ${activeDomain?.title}`
                  : activeDomain
                  ? `Back to ${activeArea.title}`
                  : "Back to all 5 areas"}
              </span>
            </button>
          )}

          {activeConceptNode ? (
            renderConceptPanel()
          ) : activeTopic ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[var(--muted-foreground)] px-1">
                {activeTopic.title} ({activeTopic.concepts.length} concepts)
              </div>
              {activeTopic.concepts.map((concept) => {
                const node = hierarchy.byId.get(concept.id);
                return (
                  <button
                    key={concept.id}
                    type="button"
                    onClick={() => node && focusConceptNode(node, true)}
                    className="w-full min-h-[48px] text-left p-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-blue-500/40 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--foreground)] break-words">
                        {concept.term}
                      </div>
                      <p className="text-xs text-[var(--muted-foreground)] mt-0.5 break-words">
                        {concept.definition}
                      </p>
                    </div>
                    <ChevronRight size={16} className="shrink-0 text-[var(--muted-foreground)]" />
                  </button>
                );
              })}
            </div>
          ) : activeDomain ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[var(--muted-foreground)] px-1">
                {activeDomain.title} — Topics
              </div>
              {activeDomain.subtopics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => selectTopic(topic)}
                  className="w-full min-h-[48px] text-left p-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-blue-500/40 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--foreground)] break-words">
                      {topic.title}
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5 break-words">
                      {topic.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted-foreground)]">
                      {topic.concepts.length}
                    </span>
                    <ChevronRight size={16} className="text-[var(--muted-foreground)]" />
                  </div>
                </button>
              ))}
            </div>
          ) : activeArea ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[var(--muted-foreground)] px-1">
                {activeArea.title} — Domains
              </div>
              {activeArea.domains.map((domain) => (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => selectDomain(domain)}
                  className="w-full min-h-[48px] text-left p-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-blue-500/40 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--foreground)] break-words">
                      {domain.title}
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5 break-words">
                      {domain.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted-foreground)]">
                      {domain.totalCount}
                    </span>
                    <ChevronRight size={16} className="text-[var(--muted-foreground)]" />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {hierarchy.areas.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => selectArea(area)}
                  className="w-full min-h-[52px] text-left p-4 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] hover:border-blue-500/40 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--foreground)] break-words">
                      {area.title}
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5 break-words">
                      {area.domains.map((d) => d.title).join(" · ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted-foreground)]">
                      {area.totalCount}
                    </span>
                    <ChevronRight size={16} className="text-[var(--muted-foreground)]" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
