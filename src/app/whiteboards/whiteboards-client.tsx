"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { resolveQueryParam, pushUrlQuery, usePopstateSync } from "@/lib/url-tab-sync";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import {
  Cpu,
  Database,
  Workflow,
  Cloud,
  Zap,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Maximize2,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  BookOpen,
  MessageSquare,
  Compass,
  Check,
  Share2,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  LayoutGrid,
  List,
  AlertTriangle,
  Users,
  Wrench,
  BarChart3,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  WHITEBOARD_CATEGORIES,
  TOTAL_WHITEBOARDS_COUNT,
} from "@/data/whiteboards-learning-data";
import { type ArchitectureDiagramItem } from "@/data/diagrams";
import { useDiagramTheme } from "@/lib/diagram-theme";
import { resolveGitHubVisualAsset } from "@/lib/github-visual-assets";
import { ThemedWebpImage } from "@/components/ui/themed-webp-image";
import { WhiteboardThemeToggle } from "@/components/architecture/whiteboard-theme-toggle";
import { SystemDesignFlow } from "@/components/architecture/system-design-flow";
import { LearningJourneyViewer } from "@/components/architecture/learning-journey-viewer";
import { fisherYatesShuffle, createSeededRandom } from "@/lib/shuffle";
import { ShuffleControl } from "@/components/ui/shuffle-control";

const ICON_MAP: Record<string, React.ElementType> = {
  Cpu,
  Database,
  Workflow,
  Cloud,
  Zap,
  Layers,
  ShieldCheck,
};

type ViewMode = "master" | "diagrams" | "concepts" | "blueprints" | "qa";
type DifficultyLevel = "ALL" | "EASY" | "MEDIUM" | "HARD" | "ARCHITECT";

const WHITEBOARD_VALID_TABS: readonly ViewMode[] = ["master", "diagrams", "concepts", "blueprints", "qa"];
const DIAGRAM_ALIAS_MAP: Record<string, string> = {
  data_skew_salting_repartition: "spark-data-skew-aqe-optimization",
  catalyst_photon_engine: "spark-catalyst-photon-engine",
  "delta-lake-acid-mechanics": "delta-lake-under-the-hood",
};

function resolveWhiteboardCat(params: Pick<URLSearchParams, "get">): string {
  const cat = params.get("category");
  if (cat && WHITEBOARD_CATEGORIES.some((c) => c.id === cat)) {
    return cat;
  }
  return WHITEBOARD_CATEGORIES[0].id;
}

export function WhiteboardsClient() {
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  // Category Selection
  const [selectedCatId, setSelectedCatId] = useState<string>(() => resolveWhiteboardCat(searchParams));

  // Pillar Modality Tab
  const [activeTab, setActiveTab] = useState<ViewMode>(() =>
    resolveQueryParam(searchParams, "tab", WHITEBOARD_VALID_TABS, "master")
  );

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel>("ALL");
  const [isCompact, setIsCompact] = useState(false);

  // Lightbox Modal for Full Resolution Blueprint Inspection
  const [activeDiagram, setActiveDiagram] = useState<ArchitectureDiagramItem | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [theme] = useDiagramTheme();
  const isDark = theme === "dark";
  const [modalTab, setModalTab] = useState<"journey" | "architecture" | "personas" | "triage" | "governance">("journey");
  const [activePersona, setActivePersona] = useState<"architect" | "seniorDe" | "dataEngineer" | "steward" | "businessAnalyst">("architect");

  // Mastery Tracking (persisted in localStorage)
  const [masteredCategories, setMasteredCategories] = useState<string[]>([]);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const syncFromParams = useCallback((params: Pick<URLSearchParams, "get">) => {
    setSelectedCatId(resolveWhiteboardCat(params));
    setActiveTab(resolveQueryParam(params, "tab", WHITEBOARD_VALID_TABS, "master"));

    const rawDiagramParam = params.get("diagram") || params.get("id");
    const diagramParam = rawDiagramParam ? DIAGRAM_ALIAS_MAP[rawDiagramParam] || rawDiagramParam : null;
    if (diagramParam) {
      for (const category of WHITEBOARD_CATEGORIES) {
        const found = category.diagrams.find(
          (d) =>
            d.id === diagramParam ||
            d.image.replace(/^\/diagrams\//, "").replace(/\.webp$/, "") === diagramParam
        );
        if (found) {
          setSelectedCatId(category.id);
          setActiveTab("diagrams");
          setActiveDiagram(found);
          break;
        }
      }
    } else {
      setActiveDiagram(null);
    }
  }, []);

  // Sync state from URL params (?category=, ?tab=, ?diagram=, ?id=) & browser Back/Forward
  useEffect(() => {
    syncFromParams(new URLSearchParams(searchKey));
  }, [searchKey, syncFromParams]);

  usePopstateSync(
    useCallback(() => {
      syncFromParams(new URLSearchParams(window.location.search));
    }, [syncFromParams])
  );

  // Load mastered state from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("whiteboard-mastered-categories");
      if (saved) {
        setMasteredCategories(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Bookmarks State & Sync
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dataprep_bookmarks");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setBookmarks(parsed);
        }
      }
    } catch {}
  }, []);

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = bookmarks.includes(id)
      ? bookmarks.filter((b) => b !== id)
      : [...bookmarks, id];
    setBookmarks(updated);
    try {
      localStorage.setItem("dataprep_bookmarks", JSON.stringify(updated));
      toast.success(bookmarks.includes(id) ? "Removed from bookmarks" : "Bookmarked diagram");
    } catch {
      toast.error("Could not update bookmarks");
    }
  };

  const handleShareBlueprint = async (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/whiteboards?diagram=${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      toast.success(`Direct link to "${title}" copied to clipboard!`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error(`Clipboard access denied. Copy this URL manually: ${url}`);
    }
  };

  // Update URL params when category or tab changes
  const updateUrl = useCallback(
    (newCatId: string, newTab: ViewMode, diagramId?: string) => {
      pushUrlQuery((params) => {
        params.set("category", newCatId);
        params.set("tab", newTab);
        if (diagramId) {
          params.set("diagram", diagramId);
        } else {
          params.delete("diagram");
        }
      });
    },
    []
  );

  const handleSelectCategory = (catId: string) => {
    setSelectedCatId(catId);
    updateUrl(catId, activeTab);
  };

  const handleSelectTab = (tab: ViewMode) => {
    setActiveTab(tab);
    updateUrl(selectedCatId, tab);
  };

  const toggleMastered = (catId: string) => {
    setMasteredCategories((prev) => {
      const isAlready = prev.includes(catId);
      const next = isAlready ? prev.filter((id) => id !== catId) : [...prev, catId];
      try {
        localStorage.setItem("whiteboard-mastered-categories", JSON.stringify(next));
      } catch {
        // ignore
      }
      if (!isAlready) {
        toast.success("Category marked as Mastered! 🎉");
      } else {
        toast.info("Category marked as In Progress");
      }
      return next;
    });
  };

  const modalRef = useRef<HTMLDivElement | null>(null);

  const closeDiagram = useCallback(() => {
    setActiveDiagram(null);
    setZoomLevel(1);
    pushUrlQuery((params) => {
      params.delete("diagram");
      params.delete("id");
    });
  }, []);

  // Trap focus inside lightbox modal & close cleanly on Escape (clearing URL params - MDE-34)
  useFocusTrap(modalRef, Boolean(activeDiagram), closeDiagram);

  // Active Category Data
  const currentCategory = useMemo(() => {
    return WHITEBOARD_CATEGORIES.find((c) => c.id === selectedCatId) || WHITEBOARD_CATEGORIES[0];
  }, [selectedCatId]);

  const currentIndex = useMemo(() => {
    return WHITEBOARD_CATEGORIES.findIndex((c) => c.id === currentCategory.id);
  }, [currentCategory.id]);

  const prevCategory = useMemo(() => {
    const idx = (currentIndex - 1 + WHITEBOARD_CATEGORIES.length) % WHITEBOARD_CATEGORIES.length;
    return WHITEBOARD_CATEGORIES[idx];
  }, [currentIndex]);

  const nextCategory = useMemo(() => {
    const idx = (currentIndex + 1) % WHITEBOARD_CATEGORIES.length;
    return WHITEBOARD_CATEGORIES[idx];
  }, [currentIndex]);

  // Shuffle state for blueprints
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [statusAnnouncement, setStatusAnnouncement] = useState("");

  const handleShuffle = () => {
    setIsShuffled(true);
    setShuffleSeed((s) => s + 1);
    setStatusAnnouncement(`Shuffled ${currentCategory.shortTitle} whiteboard blueprints.`);
    toast.success("Shuffled blueprints order");
  };

  const handleResetOrder = () => {
    setIsShuffled(false);
    setStatusAnnouncement("Reset blueprints to default order.");
    toast.info("Reset to default order");
  };

  // Filtered Items within the current category
  const query = searchQuery.trim().toLowerCase();

  const filteredDiagrams = useMemo(() => {
    if (!query) return currentCategory.diagrams;
    return currentCategory.diagrams.filter((d) => {
      return (
        d.title.toLowerCase().includes(query) ||
        d.subtitle.toLowerCase().includes(query) ||
        d.description.toLowerCase().includes(query) ||
        d.tags.some((t) => t.toLowerCase().includes(query)) ||
        d.keyPoints.some((p) => p.toLowerCase().includes(query))
      );
    });
  }, [currentCategory.diagrams, query]);

  const displayedDiagrams = useMemo(() => {
    if (!isShuffled || filteredDiagrams.length <= 1) return filteredDiagrams;
    return fisherYatesShuffle(filteredDiagrams, createSeededRandom(shuffleSeed));
  }, [filteredDiagrams, isShuffled, shuffleSeed]);

  const filteredConcepts = useMemo(() => {
    return currentCategory.concepts.filter((c) => {
      const matchDiff = difficultyFilter === "ALL" || c.difficulty === difficultyFilter;
      if (!matchDiff) return false;
      if (!query) return true;
      return (
        c.term.toLowerCase().includes(query) ||
        c.definition.toLowerCase().includes(query) ||
        (c.explanation && c.explanation.toLowerCase().includes(query)) ||
        (c.keyPoints && c.keyPoints.some((kp) => kp.toLowerCase().includes(query)))
      );
    });
  }, [currentCategory.concepts, difficultyFilter, query]);

  const filteredQuestions = useMemo(() => {
    return currentCategory.questions.filter((q) => {
      const matchDiff = difficultyFilter === "ALL" || q.difficulty === difficultyFilter;
      if (!matchDiff) return false;
      if (!query) return true;
      return (
        q.question.toLowerCase().includes(query) ||
        q.answer.toLowerCase().includes(query) ||
        (q.niche && q.niche.toLowerCase().includes(query)) ||
        (q.category && q.category.toLowerCase().includes(query))
      );
    });
  }, [currentCategory.questions, difficultyFilter, query]);

  const filteredBlueprints = useMemo(() => {
    if (!query) return currentCategory.blueprints;
    return currentCategory.blueprints.filter((b) => {
      return (
        b.title.toLowerCase().includes(query) ||
        b.category.toLowerCase().includes(query) ||
        b.tags.some((t) => t.toLowerCase().includes(query)) ||
        (b.costEstimate && b.costEstimate.toLowerCase().includes(query))
      );
    });
  }, [currentCategory.blueprints, query]);

  const filteredScenarios = useMemo(() => {
    if (!query) return currentCategory.scenarios;
    return currentCategory.scenarios.filter((s) => {
      return (
        s.question.toLowerCase().includes(query) ||
        s.answer.toLowerCase().includes(query) ||
        (s.niche && s.niche.toLowerCase().includes(query))
      );
    });
  }, [currentCategory.scenarios, query]);

  const toggleCardExpanded = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDownload = (diagram: ArchitectureDiagramItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const asset = resolveGitHubVisualAsset(diagram.image, theme);
    window.open(asset.blobUrl, "_blank", "noopener,noreferrer");
    toast.success(`Opening ${diagram.title} (.webp) on GitHub`);
  };

  const handleCopy = (text: string, label: string = "Content") => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const isCurrentMastered = masteredCategories.includes(currentCategory.id);
  const percentComplete = Math.round((masteredCategories.length / WHITEBOARD_CATEGORIES.length) * 100);
  const totalCategoryConcepts = useMemo(
    () => WHITEBOARD_CATEGORIES.reduce((sum, cat) => sum + cat.stats.conceptsCount, 0),
    []
  );
  const totalCategoryQuestions = useMemo(
    () => WHITEBOARD_CATEGORIES.reduce((sum, cat) => sum + cat.stats.qaCount, 0),
    []
  );
  const totalCategoryBlueprints = useMemo(
    () => WHITEBOARD_CATEGORIES.reduce((sum, cat) => sum + cat.stats.blueprintsCount, 0),
    []
  );

  return (
    <div className="min-h-screen text-[var(--foreground)] pb-20">
      {/* ── TOP HERO COMMAND CENTER ────────────────────────────────────────── */}
      <div className="w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <header className="mineral-surface rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Badge & Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
                <Sparkles size={13} aria-hidden="true" />
                {TOTAL_WHITEBOARDS_COUNT} Master Whiteboard Blueprints
              </span>
              <span className="text-xs text-[var(--muted-foreground)] hidden sm:inline">•</span>
              <span className="text-xs text-[var(--muted-foreground)] hidden sm:inline">
                {WHITEBOARD_CATEGORIES.length} Core Architectural Pillars
              </span>
            </div>

            {/* Quick Global Progress Pill */}
            <div className="mineral-well flex items-center gap-2.5 px-3 py-1.5 rounded-full text-xs">
              <span className="text-[var(--muted-foreground)]">Curriculum Progress:</span>
              <div className="w-20 sm:w-28 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 to-emerald-600 e-ink:bg-[#111111] transition-all duration-500"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
              <span className="font-mono font-bold text-[var(--foreground)]">
                {masteredCategories.length}/{WHITEBOARD_CATEGORIES.length}
              </span>
            </div>
          </div>

          {/* Main Title & Editorial Pitch */}
          <div className="max-w-3xl space-y-2 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)]">
              Architecture Whiteboards Mastery Hub
            </h1>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              Learn enterprise data platform design category by category. Each pillar unifies
              high-resolution hand-drawn digital blueprints, core concepts, interview Q&amp;A, and production system topologies
              into a structured architectural curriculum.
            </p>
          </div>

          {/* High-Level Metrics Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="mineral-well p-3.5 rounded-xl min-w-0">
              <div className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider">
                Digital Whiteboards
              </div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--foreground)] mt-0.5">
                {TOTAL_WHITEBOARDS_COUNT}
              </div>
              <div className="text-[11px] text-purple-700 dark:text-purple-400 e-ink:text-[#111111] mt-0.5">
                Hand-drawn vector blueprints
              </div>
            </div>

            <div className="mineral-well p-3.5 rounded-xl min-w-0">
              <div className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider">
                Core Concepts
              </div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--foreground)] mt-0.5">
                {totalCategoryConcepts}
              </div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] mt-0.5">
                Definitions &amp; mechanisms
              </div>
            </div>

            <div className="mineral-well p-3.5 rounded-xl min-w-0">
              <div className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider">
                Architect Drills
              </div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--foreground)] mt-0.5">
                {totalCategoryQuestions}
              </div>
              <div className="text-[11px] text-blue-700 dark:text-blue-400 e-ink:text-[#111111] mt-0.5">
                Real-world Q&amp;A scenarios
              </div>
            </div>

            <div className="mineral-well p-3.5 rounded-xl min-w-0">
              <div className="text-[11px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider">
                System Designs
              </div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--foreground)] mt-0.5">
                {totalCategoryBlueprints}
              </div>
              <div className="text-[11px] text-amber-700 dark:text-amber-400 e-ink:text-[#111111] mt-0.5">
                Mermaid flows &amp; topologies
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* ── STICKY CATEGORY NAVIGATION DECK ───────────────────────────────── */}
      <section className="sticky top-14 lg:top-0 z-30 mineral-nav border-y py-3 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Wrapping Categories List — never clips pills mid-word */}
          <div className="flex flex-wrap items-center gap-1.5">
            {WHITEBOARD_CATEGORIES.map((cat, _idx) => {
              const Icon = ICON_MAP[cat.icon] || Cpu;
              const isSelected = cat.id === selectedCatId;
              const isMastered = masteredCategories.includes(cat.id);

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 border cursor-pointer shrink-0 select-none",
                    isSelected
                      ? "bg-purple-700 text-white border-purple-700 shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                      : "mineral-well text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                  )}
                >
                  <Icon size={14} className={isSelected ? "text-white" : "text-purple-600 dark:text-purple-400 e-ink:text-[#111111]"} />
                  <span>{cat.shortTitle}</span>
                  <span
                    className={cn(
                      "px-1.5 py-0.2 rounded text-[11px] font-mono",
                      isSelected
                        ? "bg-white/20 text-white e-ink:bg-white e-ink:text-[#111111]"
                        : "bg-[var(--surface-3)] text-[var(--muted-foreground)] e-ink:bg-white e-ink:text-[#111111]"
                    )}
                  >
                    {cat.diagrams.length}
                  </span>
                  {isMastered && (
                    <CheckCircle2
                      size={12}
                      className={isSelected ? "text-emerald-300 e-ink:text-white" : "text-emerald-600 dark:text-emerald-500 e-ink:text-[#111111]"}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Search & Stepper Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Search Input */}
            <div className="relative flex-1 md:w-56">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter current category..."
                className="mineral-well w-full pl-8 pr-7 py-1.5 rounded-lg text-xs focus:outline-none focus:border-purple-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Stepper buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectCategory(prevCategory.id)}
                className="mineral-well p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                title={`Previous Category: ${prevCategory.shortTitle}`}
                aria-label={`Previous Category: ${prevCategory.shortTitle}`}
              >
                <ArrowLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => handleSelectCategory(nextCategory.id)}
                className="mineral-well p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                title={`Next Category: ${nextCategory.shortTitle}`}
                aria-label={`Next Category: ${nextCategory.shortTitle}`}
              >
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── ACTIVE CATEGORY CONTENT CONTAINER ─────────────────────────────── */}
      <div className="w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8 2xl:px-10 pt-5 space-y-5">
        {/* Category Header Milestone Card */}
        <div className="mineral-card p-5 sm:p-7 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
            <div className="space-y-2 max-w-3xl min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]">
                  Category {currentIndex + 1} of {WHITEBOARD_CATEGORIES.length}
                </span>
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {currentCategory.diagramCategory}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-[var(--foreground)]">
                {currentCategory.title}
              </h2>

              <p className="text-sm font-medium text-purple-700 dark:text-purple-400 e-ink:text-[#111111]">
                {currentCategory.tagline}
              </p>

              <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
                {currentCategory.overview}
              </p>
            </div>

            {/* Category Actions */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleMastered(currentCategory.id)}
                className={cn(
                  "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border whitespace-nowrap shrink-0",
                  isCurrentMastered
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]"
                    : "mineral-well text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                )}
              >
                <CheckCircle2 size={16} className={isCurrentMastered ? "text-emerald-600 dark:text-emerald-500 e-ink:text-[#111111]" : "text-[var(--muted-foreground)]"} />
                <span>{isCurrentMastered ? "Category Mastered" : "Mark as Mastered"}</span>
              </button>

              <div className="mineral-well flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--muted-foreground)]">
                <span>Diagram Theme:</span>
                <WhiteboardThemeToggle size="xs" showLabel={false} />
              </div>
            </div>
          </div>

          {/* Learning Milestones Checklist */}
          <div className="mt-5 pt-5 border-t border-[var(--border)]">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-2.5">
              Core Architectural Milestones for this Category:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {currentCategory.learningMilestones.map((milestone, mIdx) => (
                <div
                  key={mIdx}
                  className="mineral-well flex items-start gap-2 p-2.5 rounded-lg text-xs text-[var(--foreground)]"
                >
                  <Check size={14} className="text-purple-600 dark:text-purple-500 e-ink:text-[#111111] shrink-0 mt-0.5" />
                  <span className="leading-snug">{milestone}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── 4-PILLAR MODALITY TABS (Executive View Switcher) ──────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div className="mineral-well flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl max-w-full">
            <button
              type="button"
              onClick={() => handleSelectTab("master")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
                activeTab === "master"
                  ? "bg-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]/50"
              )}
            >
              <Compass size={14} />
              <span>360° Master Overview</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab("diagrams")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
                activeTab === "diagrams"
                  ? "bg-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]/50"
              )}
            >
              <Maximize2 size={14} />
              <span>Whiteboard Diagrams</span>
              <span className="font-mono text-[11px] px-1.5 rounded bg-black/20 text-current e-ink:bg-white e-ink:text-[#111111]">
                {currentCategory.diagrams.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab("concepts")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
                activeTab === "concepts"
                  ? "bg-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]/50"
              )}
            >
              <BookOpen size={14} />
              <span>Core Concepts</span>
              <span className="font-mono text-[11px] px-1.5 rounded bg-black/20 text-current e-ink:bg-white e-ink:text-[#111111]">
                {currentCategory.concepts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab("blueprints")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
                activeTab === "blueprints"
                  ? "bg-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]/50"
              )}
            >
              <Layers size={14} />
              <span>System Blueprints</span>
              <span className="font-mono text-[11px] px-1.5 rounded bg-black/20 text-current e-ink:bg-white e-ink:text-[#111111]">
                {currentCategory.blueprints.length + currentCategory.scenarios.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab("qa")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
                activeTab === "qa"
                  ? "bg-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]/50"
              )}
            >
              <MessageSquare size={14} />
              <span>Technical Q&amp;A</span>
              <span className="font-mono text-[11px] px-1.5 rounded bg-black/20 text-current e-ink:bg-white e-ink:text-[#111111]">
                {currentCategory.questions.length}
              </span>
            </button>
          </div>

          {/* Density & Difficulty Filter */}
          <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto shrink-0">
            {(activeTab === "concepts" || activeTab === "qa") && (
              <div className="mineral-well flex flex-wrap items-center gap-1 p-1 rounded-lg text-[11px]">
                {(["ALL", "EASY", "MEDIUM", "HARD", "ARCHITECT"] as DifficultyLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficultyFilter(lvl)}
                    className={cn(
                      "px-2 py-0.5 rounded font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0",
                      difficultyFilter === lvl
                        ? "bg-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsCompact(!isCompact)}
              className={cn(
                "p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0",
                isCompact
                  ? "bg-purple-700 text-white border-purple-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                  : "mineral-well text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
              title={isCompact ? "Switch to detailed cards" : "Switch to compact view"}
              aria-label={isCompact ? "Switch to detailed cards" : "Switch to compact view"}
            >
              {isCompact ? <List size={14} /> : <LayoutGrid size={14} />}
            </button>
          </div>
        </div>

        {/* ── TAB 1: 360° MASTER OVERVIEW ────────────────────────────────────── */}
        {activeTab === "master" && (
          <div className="space-y-8">
            {/* Interactive Architecture System Design Flow */}
            <SystemDesignFlow />

            {/* Featured Whiteboard of the Category */}
            {currentCategory.diagrams.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-purple-500" />
                    <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)]">
                      Featured Whiteboard Blueprint
                    </h3>
                  </div>
                  <button
                    onClick={() => handleSelectTab("diagrams")}
                    className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>View all {currentCategory.diagrams.length} blueprints</span>
                    <ArrowRight size={12} />
                  </button>
                </div>

                <div className="mineral-card grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6">
                  {/* Blueprint Image Preview */}
                  <div
                    onClick={() => setActiveDiagram(currentCategory.diagrams[0])}
                    className={cn(
                      "lg:col-span-7 relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-[var(--border)] cursor-pointer group flex items-center justify-center select-none transition-colors whiteboard-container-themed",
                      isDark ? "whiteboard-container-dark" : "whiteboard-container-light"
                    )}
                  >
                    <ThemedWebpImage
                      src={currentCategory.diagrams[0].image}
                      alt={currentCategory.diagrams[0].title}
                      theme={theme}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="p-2 transition-transform duration-300 group-hover:scale-[1.015]"
                      priority
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <span className="px-3 py-1.5 rounded-lg bg-black/75 text-white text-xs font-semibold backdrop-blur-sm flex items-center gap-1.5 shadow-lg">
                        <Maximize2 size={13} />
                        Inspect in High-Res Lightbox
                      </span>
                    </div>
                  </div>

                  {/* Blueprint Highlights & Points */}
                  <div className="lg:col-span-5 flex flex-col justify-between space-y-4 min-w-0">
                    <div className="space-y-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]">
                        {currentCategory.diagrams[0].category}
                      </span>
                      <h4 className="text-base sm:text-xl font-bold text-[var(--foreground)]">
                        {currentCategory.diagrams[0].title}
                      </h4>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {currentCategory.diagrams[0].subtitle}
                      </p>
                      <p className="text-xs text-[var(--foreground)] leading-relaxed pt-1">
                        {currentCategory.diagrams[0].description}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">
                        Architectural Takeaways:
                      </div>
                      <ul className="space-y-1 text-xs text-[var(--foreground)]">
                        {currentCategory.diagrams[0].keyPoints.slice(0, 3).map((kp, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-purple-600 dark:text-purple-500 e-ink:text-[#111111] font-bold">•</span>
                            <span className="leading-tight">{kp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveDiagram(currentCategory.diagrams[0])}
                        className="flex-1 py-2 px-3 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 e-ink:bg-[#111111] e-ink:text-white"
                      >
                        <Maximize2 size={13} />
                        <span>Inspect Blueprint</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDownload(currentCategory.diagrams[0], e)}
                        className="mineral-well p-2 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer shrink-0"
                        title="Download WebP Diagram"
                        aria-label="Download WebP Diagram"
                      >
                        <Download size={14} />
                      </button>
                      {currentCategory.diagrams[0].docLink && (
                        <a
                          href={currentCategory.diagrams[0].docLink}
                          target="_blank"
                          rel="noreferrer"
                          className="mineral-well p-2 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer shrink-0"
                          title="Official Documentation"
                          aria-label="Official Documentation"
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tri-Pillar Previews: Concepts, System Blueprints & Q&A */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Top Concepts */}
              <div className="mineral-card p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-emerald-600 dark:text-emerald-500 e-ink:text-[#111111]" />
                    <h4 className="text-sm font-bold text-[var(--foreground)]">Core Concepts</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab("concepts")}
                    className="text-xs text-purple-700 dark:text-purple-400 e-ink:text-[#111111] hover:underline font-semibold cursor-pointer"
                  >
                    All {currentCategory.concepts.length} →
                  </button>
                </div>

                <div className="space-y-3">
                  {currentCategory.concepts.slice(0, 3).map((concept) => (
                    <div
                      key={concept.id}
                      className="mineral-well p-3 rounded-xl space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-[var(--foreground)]">
                          {concept.term}
                        </span>
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 e-ink:bg-white e-ink:text-[#111111] e-ink:border e-ink:border-[#111111] font-semibold">
                          {concept.difficulty}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
                        {concept.definition}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top System Blueprints */}
              <div className="mineral-card p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <div className="flex items-center gap-2">
                    <Layers size={16} className="text-blue-600 dark:text-blue-500 e-ink:text-[#111111]" />
                    <h4 className="text-sm font-bold text-[var(--foreground)]">System Designs</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab("blueprints")}
                    className="text-xs text-purple-700 dark:text-purple-400 e-ink:text-[#111111] hover:underline font-semibold cursor-pointer"
                  >
                    All {currentCategory.blueprints.length + currentCategory.scenarios.length} →
                  </button>
                </div>

                <div className="space-y-3">
                  {currentCategory.blueprints.slice(0, 2).map((bp) => (
                    <div
                      key={bp.id}
                      className="mineral-well p-3 rounded-xl space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h5 className="font-bold text-xs text-[var(--foreground)] break-words">
                          {bp.title}
                        </h5>
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-400 e-ink:bg-white e-ink:text-[#111111] e-ink:border e-ink:border-[#111111] font-semibold shrink-0">
                          Blueprint
                        </span>
                      </div>
                      {bp.costEstimate && (
                        <div className="text-[11px] text-amber-700 dark:text-amber-400 e-ink:text-[#111111] font-medium">
                          💰 {bp.costEstimate}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1">
                        {bp.tags.slice(0, 3).map((t, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-[var(--surface-3)] text-[var(--muted-foreground)] e-ink:bg-white e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]/40"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Technical Q&A */}
              <div className="mineral-card p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare size={16} className="text-amber-600 dark:text-amber-500 e-ink:text-[#111111]" />
                    <h4 className="text-sm font-bold text-[var(--foreground)]">Interview Drills</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab("qa")}
                    className="text-xs text-purple-700 dark:text-purple-400 e-ink:text-[#111111] hover:underline font-semibold cursor-pointer"
                  >
                    All {currentCategory.questions.length} →
                  </button>
                </div>

                <div className="space-y-3">
                  {currentCategory.questions.slice(0, 3).map((q) => (
                    <div
                      key={q.id}
                      className="mineral-well p-3 rounded-xl space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono uppercase text-purple-700 dark:text-purple-400 e-ink:text-[#111111] font-bold break-words">
                          {q.niche || q.category}
                        </span>
                        <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 e-ink:!bg-white e-ink:!text-[#111111] e-ink:border e-ink:!border-[#111111] shrink-0">
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[var(--foreground)] leading-snug">
                        {q.question}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: WHITEBOARD DIAGRAMS ────────────────────────────────────── */}
        {activeTab === "diagrams" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
                Showing {displayedDiagrams.length} Whiteboard Blueprints for {currentCategory.shortTitle}
              </h3>
              <div className="flex items-center gap-3">
                <ShuffleControl
                  isShuffled={isShuffled}
                  onShuffle={handleShuffle}
                  onReset={handleResetOrder}
                  itemLabel="Blueprints"
                  count={filteredDiagrams.length}
                  statusAnnouncement={statusAnnouncement}
                  size="sm"
                />
                <span className="text-xs text-[var(--muted-foreground)] hidden sm:inline">
                  Click any blueprint to inspect with zoom &amp; dark mode
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayedDiagrams.map((diagram) => (
                <div
                  key={diagram.id}
                  id={`diagram-${diagram.id}`}
                  onClick={() => setActiveDiagram(diagram)}
                  className="mineral-card hover:border-purple-500/40 overflow-hidden flex flex-col group cursor-pointer"
                >
                  {/* Canvas Container — True 16:9 edge-to-edge seamless dark/light whiteboard frame */}
                  <div
                    className={cn(
                      "relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--border)] flex items-center justify-center select-none transition-colors whiteboard-container-themed",
                      isDark ? "whiteboard-container-dark" : "whiteboard-container-light"
                    )}
                  >
                    <ThemedWebpImage
                      src={diagram.image}
                      alt={diagram.title}
                      theme={theme}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="p-1.5 sm:p-2 transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <span className="px-3 py-1.5 rounded-lg bg-black/80 text-white text-xs font-semibold backdrop-blur-sm flex items-center gap-1.5 shadow-md">
                        <Maximize2 size={13} />
                        Inspect Blueprint
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 flex flex-col justify-between flex-1 space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 e-ink:text-[#111111]">
                            {diagram.category}
                          </span>
                          {diagram.personaBreakdown && (
                            <span className="text-[11px] font-mono font-semibold px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]">
                              5 Roles
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={(e) => toggleBookmark(diagram.id, e)}
                            className={cn(
                              "p-1 rounded-md transition-colors cursor-pointer",
                              bookmarks.includes(diagram.id)
                                ? "text-amber-700 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 e-ink:!bg-[#111111] e-ink:!text-white"
                                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                            )}
                            title={bookmarks.includes(diagram.id) ? "Remove Bookmark" : "Save Bookmark"}
                            aria-label={bookmarks.includes(diagram.id) ? "Remove Bookmark" : "Save Bookmark"}
                          >
                            {bookmarks.includes(diagram.id) ? (
                              <BookmarkCheck size={14} className="text-amber-600 dark:text-amber-400 e-ink:text-[#111111]" />
                            ) : (
                              <Bookmark size={14} />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleShareBlueprint(diagram.id, diagram.title, e)}
                            className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                            title="Share blueprint link"
                            aria-label="Share blueprint link"
                          >
                            {copiedId === diagram.id ? (
                              <Check size={14} className="text-green-400" />
                            ) : (
                              <Share2 size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                      <h4 className="text-sm font-bold text-[var(--foreground)] group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors break-words">
                        {diagram.title}
                      </h4>
                      <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                        {diagram.subtitle}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                      <div className="flex flex-wrap gap-1">
                        {diagram.tags.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted-foreground)] e-ink:bg-[#eeebe3] e-ink:text-[#111111]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-xs text-purple-700 dark:text-purple-400 e-ink:text-[#111111] font-semibold pt-1">
                        <span>Inspect in Lightbox</span>
                        <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredDiagrams.length === 0 && (
              <div className="mineral-card py-16 text-center text-sm text-[var(--muted-foreground)] border-dashed">
                No whiteboard blueprints match &quot;{searchQuery}&quot; in this category.
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: CORE CONCEPTS ──────────────────────────────────────────── */}
        {activeTab === "concepts" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
                {filteredConcepts.length} Architectural Concepts &amp; Definitions
              </h3>
              <span className="text-xs text-[var(--muted-foreground)]">
                Difficulty: {difficultyFilter}
              </span>
            </div>

            <div
              className={cn(
                "grid gap-4",
                isCompact ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
              )}
            >
              {filteredConcepts.map((concept) => {
                const isExpanded = expandedCards[concept.id];
                return (
                  <div
                    key={concept.id}
                    className="mineral-card p-4 sm:p-5 hover:border-purple-500/30 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-base font-bold text-[var(--foreground)]">
                            {concept.term}
                          </h4>
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]">
                            {concept.difficulty}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-[var(--muted-foreground)] uppercase tracking-wider">
                          {concept.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(concept.definition, "Concept definition")}
                          className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                          title="Copy Definition"
                          aria-label="Copy Definition"
                        >
                          <Share2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCardExpanded(concept.id)}
                          className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                          title={isExpanded ? "Collapse" : "Expand Deep-Dive"}
                          aria-label={isExpanded ? "Collapse" : "Expand Deep-Dive"}
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>

                    {/* Definition */}
                    <div className="mineral-well p-3 rounded-xl text-xs sm:text-sm text-[var(--foreground)] leading-relaxed">
                      {concept.definition}
                    </div>

                    {/* Expandable Deep Dive Explanation */}
                    {isExpanded && (
                      <div className="space-y-3 pt-2 text-xs sm:text-sm border-t border-[var(--border)]">
                        {concept.explanation && (
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                              In-Depth Mechanism:
                            </span>
                            <p className="text-[var(--foreground)] leading-relaxed">
                              {concept.explanation}
                            </p>
                          </div>
                        )}

                        {concept.keyPoints && concept.keyPoints.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                              Key Architectural Takeaways:
                            </span>
                            <ul className="space-y-1 text-xs text-[var(--foreground)]">
                              {concept.keyPoints.map((kp, kIdx) => (
                                <li key={kIdx} className="flex items-start gap-1.5">
                                  <span className="text-emerald-600 dark:text-emerald-500 e-ink:text-[#111111] font-bold">•</span>
                                  <span>{kp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => toggleCardExpanded(concept.id)}
                        className="text-purple-700 dark:text-purple-400 e-ink:text-[#111111] hover:underline font-semibold cursor-pointer"
                      >
                        {isExpanded ? "Show Less" : "Deep Dive Explanation & Key Points →"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredConcepts.length === 0 && (
              <div className="mineral-card py-16 text-center text-sm text-[var(--muted-foreground)] border-dashed">
                No concepts found matching your filters.
              </div>
            )}
          </div>
        )}

        {/* ── TAB 4: SYSTEM BLUEPRINTS & SCENARIOS ──────────────────────────── */}
        {activeTab === "blueprints" && (
          <div className="space-y-8">
            {/* Modern Lakehouse Blueprints */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers size={18} className="text-blue-600 dark:text-blue-500 e-ink:text-[#111111]" />
                  <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)]">
                    Production Architecture Blueprints ({filteredBlueprints.length})
                  </h3>
                </div>
                <span className="text-xs text-[var(--muted-foreground)]">
                  End-to-End System Topologies
                </span>
              </div>

              <div className="space-y-6">
                {filteredBlueprints.map((bp) => (
                  <div
                    key={bp.id}
                    className="mineral-card p-5 sm:p-7 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                      <div className="space-y-1 min-w-0">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 e-ink:text-[#111111]">
                          {bp.category}
                        </span>
                        <h4 className="text-base sm:text-xl font-bold text-[var(--foreground)]">
                          {bp.title}
                        </h4>
                      </div>

                      {bp.costEstimate && (
                        <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] text-xs font-mono font-semibold text-amber-700 dark:text-amber-400 self-start sm:self-auto">
                          💰 Cost: {bp.costEstimate}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {bp.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="mineral-well text-xs font-mono px-2 py-0.5 rounded-md text-[var(--muted-foreground)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Architecture Topology View (ASCII / Flow) */}
                    {bp.ascii && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">
                          Pipeline Flow Topology:
                        </div>
                        <pre className="mineral-well p-4 rounded-xl font-mono text-xs overflow-x-auto text-[var(--foreground)] leading-relaxed">
                          {bp.ascii}
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Architecture Production Scenarios */}
            {filteredScenarios.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <Cpu size={18} className="text-purple-600 dark:text-purple-500 e-ink:text-[#111111]" />
                  <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)]">
                    Deep Architectural Troubleshooting &amp; Scenarios ({filteredScenarios.length})
                  </h3>
                </div>

                <div className="space-y-4">
                  {filteredScenarios.map((scenario) => {
                    const isExpanded = expandedCards[scenario.id];
                    return (
                      <div
                        key={scenario.id}
                        className="mineral-card p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 e-ink:text-[#111111]">
                              {scenario.niche || scenario.category}
                            </span>
                            <h4 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
                              {scenario.question}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleCardExpanded(scenario.id)}
                            className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer shrink-0"
                            aria-label={isExpanded ? "Collapse scenario" : "Expand scenario"}
                          >
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {/* Collapsed vs Expanded Answer */}
                        <div
                          className={cn(
                            "mineral-well p-3.5 rounded-xl text-xs sm:text-sm text-[var(--foreground)] leading-relaxed",
                            !isExpanded && "line-clamp-3"
                          )}
                        >
                          <div className="whitespace-pre-line">{scenario.answer}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleCardExpanded(scenario.id)}
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? `Collapse analysis for ${scenario.id}` : `Expand architectural rationale for ${scenario.id}`}
                          className="text-xs text-purple-700 dark:text-purple-400 e-ink:text-[#111111] hover:underline font-semibold cursor-pointer"
                        >
                          {isExpanded ? "Collapse Analysis" : "Expand Architectural Rationale →"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 5: TECHNICAL Q&A INTERVIEW DRILLS ─────────────────────────── */}
        {activeTab === "qa" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
                {filteredQuestions.length} Practice Questions &amp; Architectural Answers
              </h3>
              <span className="text-xs text-[var(--muted-foreground)]">
                Difficulty: {difficultyFilter}
              </span>
            </div>

            <div className="space-y-3">
              {filteredQuestions.map((q) => {
                const isExpanded = expandedCards[q.id];
                return (
                  <div
                    key={q.id}
                    className="mineral-card p-4 sm:p-5 hover:border-purple-500/30 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 e-ink:text-[#111111]">
                            {q.niche || q.category}
                          </span>
                          <span
                            className={cn(
                              "text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
                              q.difficulty === "HARD" || q.difficulty === "ARCHITECT"
                                ? "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20"
                                : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
                            )}
                          >
                            {q.difficulty}
                          </span>
                        </div>
                        <h4 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
                          {q.question}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(q.answer, "Answer")}
                          className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                          title="Copy Answer"
                          aria-label="Copy Answer"
                        >
                          <Share2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCardExpanded(q.id)}
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? `Collapse question ${q.id}` : `Expand question ${q.id}`}
                          className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>

                    {/* Answer Block */}
                    <div
                      className={cn(
                        "mineral-well p-3.5 rounded-xl text-xs sm:text-sm text-[var(--foreground)] leading-relaxed whitespace-pre-line font-sans",
                        !isExpanded && "line-clamp-2"
                      )}
                    >
                      {q.answer}
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => toggleCardExpanded(q.id)}
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? `Collapse answer for question ${q.id}` : `View comprehensive answer for question ${q.id}`}
                        className="text-purple-700 dark:text-purple-400 e-ink:text-[#111111] hover:underline font-semibold cursor-pointer"
                      >
                        {isExpanded ? "Collapse Answer" : "View Comprehensive Answer →"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredQuestions.length === 0 && (
              <div className="mineral-card py-16 text-center text-sm text-[var(--muted-foreground)] border-dashed">
                No questions found matching your filter criteria.
              </div>
            )}
          </div>
        )}

        {/* ── BOTTOM GUIDED LEARNING STEPPER FOOTER ─────────────────────────── */}
        <section className="mt-12 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleSelectCategory(prevCategory.id)}
            className="mineral-card w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold transition-all cursor-pointer"
          >
            <ArrowLeft size={14} />
            <div className="text-left">
              <div className="text-[11px] text-[var(--muted-foreground)] font-normal uppercase">
                Previous Category
              </div>
              <div className="text-xs font-bold text-[var(--foreground)]">{prevCategory.shortTitle}</div>
            </div>
          </button>

          <div className="text-center">
            <span className="text-xs text-[var(--muted-foreground)]">
              Category {currentIndex + 1} of {WHITEBOARD_CATEGORIES.length} • {percentComplete}% Curriculum Mastered
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleSelectCategory(nextCategory.id)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-purple-700 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-purple-700/20 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
          >
            <div className="text-right">
              <div className="text-[11px] text-white/90 font-normal uppercase">Next Category</div>
              <div className="text-xs font-bold text-white">{nextCategory.shortTitle}</div>
            </div>
            <ArrowRight size={14} />
          </button>
        </section>
      </div>

      {/* ── HIGH-RESOLUTION BLUEPRINT LIGHTBOX MODAL ──────────────────────── */}
      {activeDiagram && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overscroll-contain"
          onClick={closeDiagram}
          role="dialog"
          aria-modal="true"
          aria-labelledby="whiteboard-modal-title"
        >
          <div
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[94dvh] flex flex-col rounded-2xl sm:rounded-3xl border border-[var(--border)] bg-[var(--surface-1)] shadow-2xl overflow-hidden overscroll-contain"
          >
            {/* Modal Header — dedicated full-width title row on mobile + wrapping toolbar (MDE-30, MDE-41) */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 sm:px-6 py-2.5 sm:py-3 border-b border-[var(--border)] bg-[var(--surface-2)] shrink-0">
              <div className="space-y-0.5 min-w-0 w-full sm:flex-1 sm:pr-3">
                <div className="flex items-start sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border-[#111111] shrink-0">
                      {activeDiagram.category}
                    </span>
                    <h2 id="whiteboard-modal-title" className="text-base sm:text-lg font-bold text-[var(--foreground)] break-words [overflow-wrap:anywhere] leading-snug min-w-0">
                      {activeDiagram.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={closeDiagram}
                    className="sm:hidden p-1.5 rounded-lg text-[var(--foreground)] bg-[var(--surface-3)] hover:bg-[var(--surface-1)] transition-colors cursor-pointer shrink-0"
                    aria-label="Close diagram viewer"
                    title="Close (Esc)"
                  >
                    <X size={18} />
                  </button>
                </div>
                <p className="text-[11px] text-[var(--muted-foreground)] break-words hidden sm:block">
                  {activeDiagram.subtitle}
                </p>
              </div>

              {/* Controls: Bookmark + Share + Theme Toggle + Zoom + Close */}
              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1 sm:gap-1.5 shrink-0 w-full sm:w-auto">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => toggleBookmark(activeDiagram.id, e)}
                    className={cn(
                      "p-1.5 rounded-lg transition-colors cursor-pointer",
                      bookmarks.includes(activeDiagram.id)
                        ? "text-amber-700 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 e-ink:!bg-[#111111] e-ink:!text-white"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                    )}
                    title={bookmarks.includes(activeDiagram.id) ? "Remove Bookmark" : "Save Bookmark"}
                    aria-label={bookmarks.includes(activeDiagram.id) ? "Remove Bookmark" : "Save Bookmark"}
                  >
                    {bookmarks.includes(activeDiagram.id) ? (
                      <BookmarkCheck size={16} className="text-amber-700 dark:text-amber-400 e-ink:!text-white" />
                    ) : (
                      <Bookmark size={16} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleShareBlueprint(activeDiagram.id, activeDiagram.title, e)}
                    className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                    title="Share blueprint link"
                    aria-label="Share blueprint link"
                  >
                    {copiedId === activeDiagram.id ? (
                      <Check size={16} className="text-green-500 dark:text-green-400" />
                    ) : (
                      <Share2 size={16} />
                    )}
                  </button>
                  <WhiteboardThemeToggle size="xs" showLabel={false} />
                </div>

                <div className="flex items-center gap-0.5 sm:gap-1">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))))}
                    className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                    aria-label="Zoom Out"
                    title="Zoom Out"
                  >
                    <ZoomOut size={16} />
                  </button>
                  <span className="text-[11px] font-mono font-semibold text-[var(--foreground)] w-10 text-center">
                    {Math.round(zoomLevel * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(2.5, Number((z + 0.2).toFixed(2))))}
                    className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                    aria-label="Zoom In"
                    title="Zoom In"
                  >
                    <ZoomIn size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel(1)}
                    className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                    aria-label="Reset Zoom"
                    title="Reset Zoom"
                  >
                    <RotateCcw size={14} />
                  </button>

                  <div className="hidden sm:block h-4 w-px bg-[var(--border)] mx-1" />

                  <button
                    type="button"
                    onClick={closeDiagram}
                    className="hidden sm:inline-flex p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                    aria-label="Close diagram viewer"
                    title="Close (Esc)"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Canvas — sized inner canvas from top-left when zoomed so all 4 corners are scrollable (MDE-31) */}
            <div
              tabIndex={0}
              role="region"
              aria-label={`${activeDiagram.title} interactive canvas`}
              className={cn(
                "relative flex-1 min-h-[240px] sm:min-h-[420px] max-h-[58dvh] overflow-auto p-3 sm:p-6 select-none transition-colors duration-300 whiteboard-container-themed",
                zoomLevel > 1 ? "block" : "flex items-center justify-center",
                isDark ? "whiteboard-container-dark" : "whiteboard-container-light"
              )}
            >
              <div
                style={
                  zoomLevel > 1
                    ? { width: `${Math.round(zoomLevel * 100)}%`, minWidth: `${Math.round(zoomLevel * 900)}px` }
                    : zoomLevel < 1
                    ? { width: `${Math.round(zoomLevel * 100)}%` }
                    : undefined
                }
                className={cn(
                  "relative transition-all duration-150",
                  zoomLevel > 1 ? "origin-top-left" : "max-w-full flex items-center justify-center"
                )}
              >
                <ThemedWebpImage
                  src={activeDiagram.image}
                  alt={activeDiagram.title}
                  theme={theme}
                  width={1400}
                  height={900}
                  className={cn(
                    "rounded-xl",
                    zoomLevel > 1 ? "w-full h-auto" : "max-h-[52dvh] w-auto h-auto max-w-full"
                  )}
                  priority
                />
              </div>
            </div>

            {/* Modal Footer with Multi-Perspective Architectural Context & Runbooks */}
            <div className="border-t border-[var(--border)] bg-[var(--surface-2)] flex flex-col max-h-[46vh] sm:max-h-[48vh] overflow-hidden">
              {/* Modal Sub-Tabs */}
              <div className="flex items-center justify-between px-4 sm:px-6 py-2 border-b border-[var(--border)] bg-[var(--surface-1)] shrink-0 gap-2 flex-wrap">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setModalTab("journey")}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                      modalTab === "journey"
                        ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                    )}
                  >
                    <Sparkles size={13} className={modalTab === "journey" ? "text-amber-300 e-ink:text-white" : "text-amber-500"} />
                    <span>8-Stage Journey (Map → Operate)</span>
                    <span className="text-[11px] px-1 rounded bg-black/20 font-mono e-ink:bg-white e-ink:text-[#111111]">8</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalTab("architecture")}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                      modalTab === "architecture"
                        ? "bg-purple-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                    )}
                  >
                    <Compass size={13} />
                    <span>Architecture &amp; Pillars</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalTab("personas")}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                      modalTab === "personas"
                        ? "bg-purple-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                    )}
                  >
                    <Users size={13} />
                    <span>5 Role Perspectives</span>
                    <span className="text-[11px] px-1 rounded bg-black/20 font-mono e-ink:bg-white e-ink:text-[#111111]">5</span>
                  </button>

                  {activeDiagram.failureModesAndTriage && activeDiagram.failureModesAndTriage.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setModalTab("triage")}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                        modalTab === "triage"
                          ? "bg-amber-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                      )}
                    >
                      <AlertTriangle size={13} />
                      <span>Production Triage</span>
                      <span className="text-[11px] px-1 rounded bg-black/20 font-mono e-ink:bg-white e-ink:text-[#111111]">
                        {activeDiagram.failureModesAndTriage.length}
                      </span>
                    </button>
                  )}

                  {activeDiagram.governanceAndCompliance && activeDiagram.governanceAndCompliance.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setModalTab("governance")}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                        modalTab === "governance"
                          ? "bg-emerald-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                      )}
                    >
                      <ShieldCheck size={13} />
                      <span>Governance &amp; Compliance</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleDownload(activeDiagram, e)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download size={13} />
                    <span className="hidden sm:inline">Download</span>
                  </button>

                  {activeDiagram.docLink && (
                    <a
                      href={activeDiagram.docLink}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 e-ink:bg-[#111111] e-ink:text-white"
                    >
                      <span className="hidden sm:inline">Docs</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

              {/* Tab Content Body (Scrollable) */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
                {/* 0. 8-Stage Learning Journey Tab */}
                {modalTab === "journey" && (
                  <LearningJourneyViewer diagram={activeDiagram} />
                )}

                {/* 1. Architecture & Pillars Tab */}
                {modalTab === "architecture" && (
                  <div className="space-y-4">
                    <p className="text-xs sm:text-sm text-[var(--foreground)] leading-relaxed">
                      {activeDiagram.description}
                    </p>

                    {/* Architect Manifesto Box */}
                    {activeDiagram.architectNotes && (
                      <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/25 e-ink:bg-[#eeebe3] e-ink:border-[#111111] space-y-1">
                        <div className="text-xs font-bold text-purple-700 dark:text-purple-300 e-ink:text-[#111111] uppercase tracking-wider flex items-center gap-1.5">
                          <Compass size={14} /> Executive Architect Manifesto &amp; Trade-offs
                        </div>
                        <p className="text-xs text-[var(--foreground)] e-ink:text-[#111111] leading-relaxed">
                          {activeDiagram.architectNotes}
                        </p>
                      </div>
                    )}

                    {/* Key Architectural Pillars */}
                    <div className="space-y-2 pt-1 border-t border-[var(--border)]">
                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                        <Sparkles size={13} className="text-purple-600 dark:text-purple-500 e-ink:text-[#111111]" /> Key Architectural Pillars ({activeDiagram.keyPoints.length})
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-[var(--muted-foreground)]">
                        {activeDiagram.keyPoints.map((point, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 p-2 rounded-lg bg-[var(--surface-1)] border border-[var(--border)]/60">
                            <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-500 e-ink:text-[#111111] shrink-0 mt-0.5" />
                            <span className="leading-relaxed text-[var(--foreground)]">{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Under-The-Hood Technical Mechanisms */}
                    {activeDiagram.technicalMechanisms && activeDiagram.technicalMechanisms.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                        <div className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 e-ink:text-[#111111] flex items-center gap-1.5">
                          <Cpu size={14} /> Under-The-Hood Engine Mechanisms
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {activeDiagram.technicalMechanisms.map((mech, idx) => (
                            <div key={idx} className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-xs text-[var(--foreground)] flex items-start gap-2">
                              <span className="text-purple-700 dark:text-purple-400 e-ink:text-[#111111] font-mono font-bold shrink-0">#{idx + 1}</span>
                              <span className="leading-snug">{mech}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Persona Perspectives Tab */}
                {modalTab === "personas" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-1.5 pb-1">
                      {[
                        { id: "architect", label: "Lead Architect", icon: Compass, color: "text-purple-600 dark:text-purple-400" },
                        { id: "seniorDe", label: "Senior / Staff DE", icon: Cpu, color: "text-blue-600 dark:text-blue-400" },
                        { id: "dataEngineer", label: "Data Engineer", icon: Wrench, color: "text-emerald-600 dark:text-emerald-400" },
                        { id: "steward", label: "Data Steward", icon: ShieldCheck, color: "text-amber-600 dark:text-amber-400" },
                        { id: "businessAnalyst", label: "Business Analyst", icon: BarChart3, color: "text-pink-600 dark:text-pink-400" },
                      ].map((p) => {
                        const Icon = p.icon;
                        const isSelected = activePersona === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setActivePersona(p.id as any)}
                            className={cn(
                              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border",
                              isSelected
                                ? "bg-purple-700 border-purple-700 text-white e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                                : "bg-[var(--surface-1)] border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                            )}
                          >
                            <Icon size={13} className={isSelected ? "text-white" : p.color} />
                            <span>{p.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {activeDiagram.personaBreakdown && (
                      <div className="p-4 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 e-ink:text-[#111111]">
                            Role Responsibility &amp; Tactical Ownership:
                          </span>
                          <span className="text-[11px] font-mono text-[var(--muted-foreground)]">
                            Perspective: {activePersona.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--foreground)] leading-relaxed">
                          {activeDiagram.personaBreakdown[activePersona]}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Production Triage & Runbooks Tab */}
                {modalTab === "triage" && activeDiagram.failureModesAndTriage && (
                  <div className="space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 e-ink:text-[#111111] flex items-center gap-1.5">
                      <AlertTriangle size={14} /> Production Incident Scenarios &amp; Engineering Triage Runbooks
                    </div>
                    <div className="space-y-2.5">
                      {activeDiagram.failureModesAndTriage.map((failure, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] space-y-1.5"
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 e-ink:!text-[#111111]">
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 e-ink:!bg-white e-ink:border e-ink:!border-[#111111] e-ink:!text-[#111111] text-[11px] font-mono">
                              INCIDENT #{idx + 1}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--foreground)] e-ink:text-[#111111] leading-relaxed">
                            {failure}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Governance & Compliance Tab */}
                {modalTab === "governance" && activeDiagram.governanceAndCompliance && (
                  <div className="space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] flex items-center gap-1.5">
                      <ShieldCheck size={14} /> Regulatory Compliance, Lineage &amp; Security Guardrails
                    </div>
                    <div className="space-y-2">
                      {activeDiagram.governanceAndCompliance.map((gov, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 e-ink:bg-[#eeebe3] e-ink:border-[#111111] flex items-start gap-2 text-xs text-[var(--foreground)] e-ink:text-[#111111]"
                        >
                          <CheckCircle2 size={15} className="text-emerald-600 dark:text-emerald-500 e-ink:text-[#111111] shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{gov}</span>
                        </div>
                      ))}
                    </div>
                    {activeDiagram.docLink && (
                      <div className="pt-2 flex justify-end">
                        <a
                          href={activeDiagram.docLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors e-ink:bg-[#111111] e-ink:text-white"
                        >
                          <span>Official Technical Documentation</span>
                          <ExternalLink size={13} />
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
