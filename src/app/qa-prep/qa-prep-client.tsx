"use client";

import React, { useState, useMemo, useEffect, useCallback, useDeferredValue, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Sparkles,
  Layers,
  RotateCw,
  Zap,
  Check,
  Copy,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Code2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { UnifiedSearchFilterBox } from "@/components/ui/unified-search-filter-box";
import { EvidenceSources } from "@/components/ui/evidence-sources";
import { UnifiedQuestion, Difficulty } from "@/types/data";
import { ArchitectureDiagramItem } from "@/data/diagrams";
import { InterviewDefenseFlow } from "@/components/qa-prep/interview-defense-flow";
import { MockInterviewPanel } from "@/components/qa-prep/mock-interview-panel";
import { fisherYatesShuffle, createSeededRandom } from "@/lib/shuffle";
import { ShuffleControl } from "@/components/ui/shuffle-control";
import { AnswerRenderer } from "@/components/ui/answer-renderer";
import {
  TECH_ECOSYSTEMS,
  SCENARIO_ARCHETYPES,
  TechEcosystemId,
  ScenarioArchetypeId,
  matchTechEcosystem,
  matchScenarioArchetype,
  matchDomain,
  questionHasCode,
  computeFilterCounts,
  getQuestionSearchCorpus,
} from "@/lib/qa-filters";
import { pushUrlQuery } from "@/lib/url-tab-sync";


const difficultyColors: Record<Difficulty, { bg: string; text: string; border: string }> = {
  EASY: { bg: "bg-green-500/10 e-ink:bg-[#eeebe3]", text: "text-green-700 dark:text-green-400 e-ink:text-[#111111]", border: "border-green-500/20 e-ink:border-[#111111]" },
  MEDIUM: { bg: "bg-blue-500/10 e-ink:bg-[#eeebe3]", text: "text-blue-700 dark:text-blue-400 e-ink:text-[#111111]", border: "border-blue-500/20 e-ink:border-[#111111]" },
  HARD: { bg: "bg-orange-500/10 e-ink:bg-[#eeebe3]", text: "text-orange-700 dark:text-orange-400 e-ink:text-[#111111]", border: "border-orange-500/20 e-ink:border-[#111111]" },
  STAFF: { bg: "bg-rose-500/10 e-ink:bg-[#eeebe3]", text: "text-rose-700 dark:text-rose-400 e-ink:text-[#111111]", border: "border-rose-500/20 e-ink:border-[#111111]" },
  ARCHITECT: { bg: "bg-purple-500/10 e-ink:bg-[#eeebe3]", text: "text-purple-700 dark:text-purple-400 e-ink:text-[#111111]", border: "border-purple-500/20 e-ink:border-[#111111]" },
};

interface QaPrepClientProps {
  initialQuestions: UnifiedQuestion[];
  diagrams?: ArchitectureDiagramItem[];
  totalQuestionCount?: number;
}

function getQuestionMatchingDiagram(q: UnifiedQuestion, diagrams: ArchitectureDiagramItem[]): ArchitectureDiagramItem | undefined {
  if (!diagrams || diagrams.length === 0) return undefined;
  const text = `${q.question} ${q.category || ""} ${q.niche || ""}`.toLowerCase();
  
  if (text.includes("polars") || text.includes("arrow") || text.includes("gil") || text.includes("flight ipc")) {
    return diagrams.find((d) => d.id === "python-arrow-polars-architecture");
  }
  if (text.includes("saga") || text.includes("token bucket") || text.includes("sharding") || text.includes("circuit breaker") || text.includes("system design") || text.includes("redis cluster")) {
    return diagrams.find((d) => d.id === "distributed-systems-resilience-architecture");
  }
  if (text.includes("data mesh") || text.includes("data product") || text.includes("data contract")) {
    return diagrams.find((d) => d.id === "data-mesh-enterprise-architecture");
  }
  if (text.includes("skew") || text.includes("salting") || text.includes("skewjoin")) {
    return diagrams.find((d) => d.id === "spark-data-skew-aqe-optimization");
  }
  if (text.includes("finops") || text.includes("cost") || text.includes("spot instance") || text.includes("billing.usage")) {
    return diagrams.find((d) => d.id === "lakehouse-finops-cost-optimization");
  }
  if (text.includes("bundle") || text.includes("dab") || (text.includes("databricks") && text.includes("ci/cd"))) {
    return diagrams.find((d) => d.id === "databricks-dabs-devops-pipeline");
  }
  if (text.includes("onelake") || text.includes("shortcut") || text.includes("fabric")) {
    return diagrams.find((d) => d.id === "fabric-onelake-architecture");
  }
  if (text.includes("direct lake") || text.includes("vertipaq") || text.includes("directquery")) {
    return diagrams.find((d) => d.id === "powerbi-direct-lake-vertipaq");
  }
  if (text.includes("dax") || text.includes("calculate") || text.includes("context transition")) {
    return diagrams.find((d) => d.id === "powerbi-dax-engine-context");
  }
  if (text.includes("airflow") || text.includes("dag") || text.includes("triggerer")) {
    return diagrams.find((d) => d.id === "apache-airflow-distributed-architecture");
  }
  if (text.includes("dbt") || text.includes("snapshot") || text.includes("semantic layer")) {
    return diagrams.find((d) => d.id === "dbt-analytics-engineering-dag");
  }
  if (text.includes("adf") || text.includes("integration runtime") || text.includes("shir")) {
    return diagrams.find((d) => d.id === "adf-hybrid-integration-runtime");
  }
  if (text.includes("kafka") || text.includes("streaming") || text.includes("watermark")) {
    return diagrams.find((d) => d.id === "kafka-event-streaming-pipeline");
  }
  if (text.includes("debezium") || text.includes("cdc") || text.includes("apply changes into")) {
    return diagrams.find((d) => d.id === "cdc-debezium-lakehouse-pipeline");
  }
  if (text.includes("medallion") || text.includes("bronze") || text.includes("silver") || text.includes("gold")) {
    return diagrams.find((d) => d.id === "databricks-medallion-pipeline");
  }
  if (text.includes("delta live tables") || text.includes("dlt")) {
    return diagrams.find((d) => d.id === "delta-live-tables-pipeline");
  }
  if (text.includes("unity catalog") || text.includes("3-level namespace") || text.includes("delta sharing")) {
    return diagrams.find((d) => d.id === "unity-catalog-governance");
  }
  if (text.includes("purview") || text.includes("governance") || text.includes("lineage")) {
    return diagrams.find((d) => d.id === "purview-governance-catalog");
  }
  if (text.includes("delta lake") || text.includes("_delta_log") || text.includes("acid")) {
    return diagrams.find((d) => d.id === "delta-lake-under-the-hood");
  }
  if (text.includes("iceberg") || text.includes("manifest")) {
    return diagrams.find((d) => d.id === "apache-iceberg-open-table-format");
  }
  if (text.includes("catalyst") || text.includes("photon") || text.includes("aqe")) {
    return diagrams.find((d) => d.id === "spark-catalyst-photon-engine");
  }
  if (text.includes("shuffle") || text.includes("spill") || text.includes("off-heap") || text.includes("tungsten")) {
    return diagrams.find((d) => d.id === "spark-shuffle-memory-execution");
  }
  if (text.includes("sql server") || text.includes("query optimizer") || text.includes("columnstore") || text.includes("cardinality")) {
    return diagrams.find((d) => d.id === "sql-server-query-engine-optimization");
  }
  if (text.includes("kimball") || text.includes("star schema") || text.includes("scd") || text.includes("fact")) {
    return diagrams.find((d) => d.id === "kimball-dimensional-star-schema");
  }
  if (text.includes("data vault") || text.includes("hub") || text.includes("satellite")) {
    return diagrams.find((d) => d.id === "data-vault-enterprise-architecture");
  }
  if (text.includes("rag") || text.includes("vector") || text.includes("embedding") || text.includes("hnsw")) {
    return diagrams.find((d) => d.id === "rag-vector-search-data-pipeline");
  }
  if (text.includes("edge") || text.includes("isr") || text.includes("dal")) {
    return diagrams.find((d) => d.id === "enterprise-edge-client-architecture");
  }
  if (text.includes("databricks")) {
    return diagrams.find((d) => d.id === "databricks-platform-master");
  }
  return undefined;
}

export function QaPrepClient({
  initialQuestions,
  diagrams = [],
  totalQuestionCount,
}: QaPrepClientProps) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || searchParams.get("search") || "";
  const initialDomain = searchParams.get("domain") || searchParams.get("category") || "ALL";
  const initialTech = (searchParams.get("tech") || searchParams.get("ecosystem") || "ALL").toUpperCase() as TechEcosystemId;
  const initialArchetype = (searchParams.get("archetype") || searchParams.get("scenario") || "ALL").toUpperCase() as ScenarioArchetypeId;

  const initialDiffRaw = searchParams.get("difficulty")?.toUpperCase();
  const initialDifficulty =
    initialDiffRaw && ["EASY", "MEDIUM", "HARD", "ARCHITECT", "ALL"].includes(initialDiffRaw)
      ? initialDiffRaw
      : "ALL";

  const [questions, setQuestions] = useState<UnifiedQuestion[]>(initialQuestions);
  const totalCount = Math.max(totalQuestionCount || 0, questions.length);

  const [searchQuery, setSearchQuery] = useState(initialQ);
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>(initialDifficulty);
  const [selectedDomain, setSelectedDomain] = useState<string>(initialDomain);
  const [selectedTech, setSelectedTech] = useState<TechEcosystemId>(
    TECH_ECOSYSTEMS.some((e) => e.id === initialTech) ? initialTech : "ALL"
  );
  const [selectedArchetype, setSelectedArchetype] = useState<ScenarioArchetypeId>(
    SCENARIO_ARCHETYPES.some((a) => a.id === initialArchetype) ? initialArchetype : "ALL"
  );

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [isReadAllMode, setIsReadAllMode] = useState(false);
  const [collapsedInReadMode, setCollapsedInReadMode] = useState<Set<string>>(new Set());
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [statusAnnouncement, setStatusAnnouncement] = useState("");

  // Study Mode (Untimed) vs Mock Interview Mode (Timed, directly linkable at ?mode=mock)
  const [isMockMode, setIsMockMode] = useState(
    () => searchParams.get("mode")?.toLowerCase() === "mock"
  );
  const [isStudyMode, setIsStudyMode] = useState(
    () =>
      searchParams.get("mode")?.toLowerCase() === "spaced" ||
      searchParams.get("view")?.toLowerCase() === "study"
  );
  const [studyIndex, setStudyIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [revealedFollowUpIndex, setRevealedFollowUpIndex] = useState<Record<string, number>>({});
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const addMissedToReviewQueue = useCallback((q: UnifiedQuestion) => {
    try {
      const key = "mde_review_queue_v1";
      const raw = localStorage.getItem(key);
      const list: Array<{ id: string; title: string; reason?: string; href: string; retryHref?: string }> = raw
        ? JSON.parse(raw)
        : [];
      if (!list.some((item) => item.id === `qa-${q.id}`)) {
        list.push({
          id: `qa-${q.id}`,
          title: q.question,
          reason: `Flagged for retry (${q.category} · ${q.difficulty})`,
          href: `/qa-prep?card=${encodeURIComponent(q.id)}`,
          retryHref: `/qa-prep?card=${encodeURIComponent(q.id)}`,
        });
        localStorage.setItem(key, JSON.stringify(list));
      }
      toast.success("Added to My Studio Review Queue");
    } catch {
      toast.error("Could not save to Review Queue");
    }
  }, []);

  const copyTimerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync bookmarks from unified store (MDE-24)
  useEffect(() => {
    if (typeof window === "undefined") return;
    import("@/lib/bookmarks")
      .then(({ loadUnifiedBookmarks }) => setBookmarks(loadUnifiedBookmarks()))
      .catch(() => {});
  }, []);

  // Progressive background loading of remaining QA questions from R2 shards with retry (MDE-05)
  useEffect(() => {
    let isCancelled = false;

    async function loadMoreQuestions() {
      if (questions.length >= (totalQuestionCount || 6000)) return;

      try {
        const { fetchArtifactManifest, jsonFetcher, getArtifactUrl } = await import("@/lib/artifact-client");
        const manifest = await fetchArtifactManifest();
        const shards = manifest?.collections?.qa?.shards || [];
        if (shards.length === 0) return;

        const existingIds = new Set(initialQuestions.map((q) => q.id));
        const accumulated: UnifiedQuestion[] = [...initialQuestions];
        const failedShards: typeof shards = [];

        const appendItems = (items: any[]) => {
          for (const item of items) {
            if (item && item.id && !existingIds.has(item.id)) {
              existingIds.add(item.id);
              accumulated.push({
                ...item,
                sourceDb: item.sourceDb || "fabric_pbi",
                sourceLabel: item.sourceLabel || "Fabric & PBI",
              });
            }
          }
        };

        for (let i = 0; i < shards.length; i += 4) {
          if (isCancelled) return;
          const chunk = shards.slice(i, i + 4);
          const results = await Promise.all(
            chunk.map(async (shardMeta) => {
              try {
                const cacheKey = `qa:${shardMeta.index}:${shardMeta.hash || shardMeta.key}`;
                const items = await jsonFetcher<any[]>(getArtifactUrl(shardMeta.key), cacheKey);
                return { ok: Array.isArray(items), items: Array.isArray(items) ? items : [], shardMeta };
              } catch {
                return { ok: false, items: [], shardMeta };
              }
            })
          );

          for (const r of results) {
            if (r.ok) appendItems(r.items);
            else failedShards.push(r.shardMeta);
          }

          if (!isCancelled) {
            setQuestions([...accumulated]);
          }
        }

        if (failedShards.length > 0 && !isCancelled) {
          let stillFailed = 0;
          const retries = await Promise.all(
            failedShards.map(async (shardMeta) => {
              try {
                const cacheKey = `qa:${shardMeta.index}:${shardMeta.hash || shardMeta.key}`;
                const items = await jsonFetcher<any[]>(getArtifactUrl(shardMeta.key), cacheKey);
                return Array.isArray(items) ? items : null;
              } catch {
                return null;
              }
            })
          );
          for (const items of retries) {
            if (items) appendItems(items);
            else stillFailed++;
          }
          if (!isCancelled) {
            setQuestions([...accumulated]);
            if (stillFailed > 0) {
              toast.error(`Loaded ${accumulated.length.toLocaleString()} questions (${stillFailed} shard(s) unavailable).`);
            }
          }
        }
      } catch (err) {
        console.warn("Could not background load QA shards:", err);
      }
    }

    if (typeof window !== "undefined") {
      if ("requestIdleCallback" in window) {
        (window as any).requestIdleCallback(() => loadMoreQuestions(), { timeout: 1500 });
      } else {
        setTimeout(loadMoreQuestions, 300);
      }
    }

    return () => {
      isCancelled = true;
    };
  }, [totalQuestionCount, initialQuestions, questions.length]);

  // Pre-calculate filter counts for real-time badges
  const { techCounts, archetypeCounts: _archetypeCounts } = useMemo(() => {
    return computeFilterCounts(questions, bookmarks);
  }, [questions, bookmarks]);

  // Synchronize URL search parameters ONLY when searchParams changes — never reset on background shard arrival (MDE-18)
  const searchParamsKey = searchParams.toString();
  useEffect(() => {
    const params = new URLSearchParams(searchParamsKey);
    const qParam = params.get("q") || params.get("search");
    const domainParam = params.get("domain") || params.get("category");
    const techParam = (params.get("tech") || params.get("ecosystem") || "").toUpperCase() as TechEcosystemId;
    const archetypeParam = (params.get("archetype") || params.get("scenario") || "").toUpperCase() as ScenarioArchetypeId;
    const diffParam = params.get("difficulty");
    const modeParam = params.get("mode")?.toLowerCase();
    const viewParam = params.get("view")?.toLowerCase();

    setSearchQuery(qParam ?? "");
    setSelectedDomain(domainParam || "ALL");
    setSelectedTech(techParam && TECH_ECOSYSTEMS.some((e) => e.id === techParam) ? techParam : "ALL");
    setSelectedArchetype(
      archetypeParam && SCENARIO_ARCHETYPES.some((a) => a.id === archetypeParam) ? archetypeParam : "ALL"
    );
    setSelectedDifficulty(
      diffParam && ["EASY", "MEDIUM", "HARD", "STAFF", "ARCHITECT", "ALL"].includes(diffParam.toUpperCase())
        ? diffParam.toUpperCase()
        : "ALL"
    );
    setIsMockMode(modeParam === "mock");
    setIsStudyMode(modeParam === "spaced" || viewParam === "study");
  }, [searchParamsKey]);

  const handleShuffle = useCallback(() => {
    setIsShuffled(true);
    setShuffleSeed((s) => s + 1);
    setStatusAnnouncement(`Shuffled questions order. Shuffled ${questions.length} items.`);
    toast.success("Shuffled questions order");
  }, [questions.length]);

  const handleResetOrder = useCallback(() => {
    setIsShuffled(false);
    setStatusAnnouncement("Reset questions to default order.");
    toast.info("Reset to default order");
  }, []);

  const handleResetAllFilters = useCallback(() => {
    setSelectedTech("ALL");
    setSelectedArchetype("ALL");
    setSelectedDomain("ALL");
    setSelectedDifficulty("ALL");
    setSearchQuery("");
    toast.info("Cleared all filters");
  }, []);

  // Multi-dimensional filtering logic
  const filteredQuestions = useMemo(() => {
    let result = questions;

    // 1. Tech Ecosystem Filter (Topics)
    if (selectedTech !== "ALL") {
      result = result.filter((item) => matchTechEcosystem(item, selectedTech));
    }

    // 2. Difficulty Filter (case-insensitive to include Staff - MDE-20)
    if (selectedDifficulty !== "ALL") {
      result = result.filter(
        (item) => String(item.difficulty || "").toUpperCase() === selectedDifficulty
      );
    }

    // 3. Scenario Archetype / Hotspot Filter (if passed via URL/bookmark)
    if (selectedArchetype !== "ALL") {
      result = result.filter((item) =>
        matchScenarioArchetype(item, selectedArchetype, undefined, bookmarks)
      );
    }

    // 5. Standardized Domain Filter (if passed via URL)
    if (selectedDomain !== "ALL") {
      result = result.filter((item) => matchDomain(item, selectedDomain));
    }

    // 5. Full-text search
    if (deferredSearch.trim()) {
      const q = deferredSearch.toLowerCase().trim();
      const tokens = q
        .split(/\s+/)
        .map((t) => t.replace(/[^\w-]/g, ""))
        .filter((t) => t.length > 2 && !["and", "the", "for", "with", "from", "into"].includes(t));

      result = result.filter((item) => {
        const text = getQuestionSearchCorpus(item);
        const ans = item.answer ? item.answer.toLowerCase() : "";
        const code = item.code ? item.code.toLowerCase() : "";
        const tags = Array.isArray(item.tags) ? item.tags.join(" ").toLowerCase() : "";
        const topic = item.topic ? item.topic.toLowerCase() : "";
        const combined = `${text} ${ans} ${code} ${tags} ${topic}`;

        if (combined.includes(q)) return true;
        if (tokens.length > 0 && tokens.every((t) => combined.includes(t))) return true;
        if (tokens.length >= 2 && tokens.filter((t) => combined.includes(t)).length >= Math.ceil(tokens.length * 0.6)) return true;
        return false;
      });
    }

    // 6. Shuffled Order (Unbiased Fisher–Yates)
    if (isShuffled && result.length > 1) {
      result = fisherYatesShuffle(result, createSeededRandom(shuffleSeed));
    }

    return result;
  }, [
    questions,
    selectedTech,
    selectedArchetype,
    selectedDomain,
    selectedDifficulty,
    deferredSearch,
    isShuffled,
    shuffleSeed,
    bookmarks,
  ]);

  // Adjust studyIndex if bounds change
  useEffect(() => {
    if (studyIndex >= filteredQuestions.length && filteredQuestions.length > 0) {
      setStudyIndex(0);
    }
  }, [filteredQuestions.length, studyIndex]);

  // Progressive batch rendering with IntersectionObserver (zero blank space, rock-solid native scrolling)
  const BATCH_SIZE = 40;
  const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE);
  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);

  // Reset visibleCount when user filters change (NOT when background shards arrive - MDE-18)
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [selectedDifficulty, selectedDomain, selectedTech, selectedArchetype, deferredSearch, isShuffled, shuffleSeed]);

  // Resolve deep-linked card BEFORE pagination so questions beyond initial batch render and scroll (MDE-10)
  const deepLinkCardParam = searchParams.get("card") || searchParams.get("id");
  const scrolledCardRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deepLinkCardParam) return;
    const idx = filteredQuestions.findIndex(
      (item) => item.id === deepLinkCardParam || `qa-${item.id}` === deepLinkCardParam
    );
    if (idx !== -1) {
      const target = filteredQuestions[idx];
      if (idx >= visibleCount) {
        setVisibleCount(Math.min(filteredQuestions.length, idx + 5));
      }
      setExpandedIds((prev) => (prev.has(target.id) ? prev : new Set([...prev, target.id])));
      if (scrolledCardRef.current !== target.id) {
        scrolledCardRef.current = target.id;
        if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = setTimeout(() => {
          const el = document.getElementById(`question-${target.id}`) || document.getElementById(target.id);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 180);
      }
    }
  }, [deepLinkCardParam, filteredQuestions, visibleCount]);

  // Keep a bounded window even in Read All mode to prevent mounting 7,000+ answer trees at once (MDE-06)
  const displayedQuestions = useMemo(() => {
    const bound = isReadAllMode ? Math.max(visibleCount, 60) : visibleCount;
    return filteredQuestions.slice(0, bound);
  }, [filteredQuestions, visibleCount, isReadAllMode]);

  // IntersectionObserver to auto-load more questions smoothly as user scrolls
  useEffect(() => {
    if (isReadAllMode || visibleCount >= filteredQuestions.length) return;

    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredQuestions.length));
        }
      },
      { rootMargin: "600px" } // Preload 600px ahead before user hits bottom for zero blank space
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [isReadAllMode, visibleCount, filteredQuestions.length]);

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = bookmarks.includes(id)
      ? bookmarks.filter((b) => b !== id)
      : [...bookmarks, id];
    setBookmarks(updated);
    try {
      localStorage.setItem("dataprep_bookmarks", JSON.stringify(updated));
      toast.success(bookmarks.includes(id) ? "Removed from bookmarks" : "Bookmarked question");
    } catch {}
  };

  const copyToClipboard = async (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Copied to clipboard");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Clipboard access denied. Select the text manually to copy.");
    }
  };

  const handleExpandAll = useCallback(() => {
    setIsReadAllMode(true);
    setCollapsedInReadMode(new Set());
    toast.success(`Read All Mode: All ${filteredQuestions.length.toLocaleString()} cards expanded`);
  }, [filteredQuestions.length]);

  const handleCollapseAll = useCallback(() => {
    setIsReadAllMode(false);
    setExpandedIds(new Set());
    setCollapsedInReadMode(new Set());
    toast.info("Collapsed all cards");
  }, []);

  const toggleReadAllMode = useCallback(() => {
    if (!isReadAllMode) {
      handleExpandAll();
    } else {
      handleCollapseAll();
    }
  }, [isReadAllMode, handleExpandAll, handleCollapseAll]);

  const toggleExpand = useCallback((id: string) => {
    if (isReadAllMode) {
      setCollapsedInReadMode((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    } else {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    }
  }, [isReadAllMode]);

  // Global Keyboard Shortcuts: Shift+E (Read All), Space (Flip Study Card - MDE-36)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLButtonElement ||
        e.target instanceof HTMLAnchorElement
      ) {
        return;
      }
      if (e.key === "E" && e.shiftKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        toggleReadAllMode();
      } else if (isStudyMode && (e.key === " " || e.code === "Space")) {
        e.preventDefault();
        setIsCardFlipped((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleReadAllMode, isStudyMode]);

  const currentStudyCard = filteredQuestions[studyIndex];

  const hasActiveFilters =
    selectedTech !== "ALL" ||
    selectedArchetype !== "ALL" ||
    selectedDomain !== "ALL" ||
    selectedDifficulty !== "ALL" ||
    searchQuery.trim().length > 0;

  const currentTechObj = TECH_ECOSYSTEMS.find((e) => e.id === selectedTech);
  const _currentArchetypeObj = SCENARIO_ARCHETYPES.find((a) => a.id === selectedArchetype);

  const switchQaMode = (target: "bank" | "study" | "mock") => {
    setIsMockMode(target === "mock");
    setIsStudyMode(target === "study");
    pushUrlQuery((params) => {
      if (target === "mock") {
        params.set("mode", "mock");
        params.delete("view");
      } else if (target === "study") {
        params.set("view", "study");
        params.delete("mode");
      } else {
        params.delete("mode");
        params.delete("view");
      }
    });
  };

  return (
    <div className="space-y-4 pb-16 w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-2 sm:px-4 2xl:px-6 min-w-0">
      {/* Marble Hero Header & Mode Switcher */}
      <header className="mineral-surface rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] break-words">
            {isMockMode ? "Mock Interviews" : isStudyMode ? "Interview Study Mode" : "Interview Questions"}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] break-words">
            {isMockMode
              ? "Timed coding, incident investigation, and architecture defence rounds."
              : `${filteredQuestions.length.toLocaleString()} matching questions from ${totalCount.toLocaleString()} vetted scenarios.`}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Interview practice modes"
          className="mineral-well flex flex-wrap items-center gap-1 p-1 rounded-xl max-w-full shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isMockMode && !isStudyMode}
            onClick={() => switchQaMode("bank")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0",
              !isMockMode && !isStudyMode
                ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            Interview Questions
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isStudyMode && !isMockMode}
            onClick={() => switchQaMode("study")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0",
              isStudyMode && !isMockMode
                ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            Untimed Study
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isMockMode}
            onClick={() => switchQaMode("mock")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0",
              isMockMode
                ? "bg-amber-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            Mock Interviews
          </button>
        </div>
      </header>

      {/* Directly Linkable Timed Mock Interviews Mode (/qa-prep?mode=mock) */}
      {isMockMode ? (
        <MockInterviewPanel onExitToBank={() => switchQaMode("bank")} />
      ) : (
        <>
      {/* ─── UNIFIED SEARCH & SIMPLE 3-SLICER FILTER BOX ─── */}
      <UnifiedSearchFilterBox
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={`Search ${totalCount.toLocaleString()}+ questions by keyword, mechanism, syntax... (Press / to search)`}
        matchCount={filteredQuestions.length}
        totalCount={totalCount}
        countUnit="Qs"
        themeAccent="blue"
        hasActiveFilters={hasActiveFilters}
        onResetAll={handleResetAllFilters}
        actions={{
          readAll: {
            isActive: isReadAllMode,
            onToggle: toggleReadAllMode,
            shortcut: "⇧E",
            count: filteredQuestions.length,
          },
          studyMode: {
            isActive: isStudyMode,
            onToggle: () => {
              const next = !isStudyMode;
              setIsStudyMode(next);
              pushUrlQuery((params) => {
                if (next) {
                  params.set("view", "study");
                } else {
                  params.delete("view");
                  params.delete("mode");
                }
              });
            },
          },
          shuffle: {
            isShuffled,
            onShuffle: handleShuffle,
            onReset: handleResetOrder,
            label: isShuffled ? "Reshuffle Questions" : "Shuffle Questions",
            statusAnnouncement,
          },
          expandCollapse: {
            onExpandAll: handleExpandAll,
            onCollapseAll: handleCollapseAll,
          },
        }}
        levels={[
          {
            id: "topics",
            title: "Topics & Technology Ecosystem",
            shortTitle: "Topics",
            icon: <Zap size={13} className="text-amber-500" />,
            layout: "chips",
            accentColor: "blue",
            selectedId: selectedTech,
            onSelect: (id) => setSelectedTech(id as TechEcosystemId),
            options: TECH_ECOSYSTEMS.map((eco) => ({
              id: eco.id,
              label: eco.label,
              shortLabel: eco.shortLabel,
              description: eco.description,
              count: eco.id === "ALL" ? totalCount : techCounts[eco.id] || 0,
            })),
          },
          {
            id: "difficulty",
            title: "Difficulty Calibration",
            shortTitle: "Difficulty",
            icon: <Sparkles size={13} className="text-amber-400" />,
            layout: "segmented",
            selectedId: selectedDifficulty,
            onSelect: (id) => setSelectedDifficulty(id),
            options: [
              { id: "ALL", label: "ALL" },
              { id: "EASY", label: "EASY" },
              { id: "MEDIUM", label: "MEDIUM" },
              { id: "HARD", label: "HARD" },
              { id: "STAFF", label: "STAFF" },
              { id: "ARCHITECT", label: "ARCH" },
            ],
          },
        ]}
        activeFilters={[
          ...(isReadAllMode
            ? [
                {
                  id: "readall",
                  label: `Read All Mode Active (${filteredQuestions.length.toLocaleString()} Cards)`,
                  color: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold e-ink:bg-[#eeebe3] e-ink:border-[#111111] e-ink:text-[#111111]",
                  onRemove: handleCollapseAll,
                },
              ]
            : []),
          ...(selectedTech !== "ALL" && currentTechObj
            ? [
                {
                  id: "tech",
                  label: `Topic: ${currentTechObj.label}`,
                  color: "bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-400 e-ink:bg-[#eeebe3] e-ink:border-[#111111] e-ink:text-[#111111]",
                  onRemove: () => setSelectedTech("ALL"),
                },
              ]
            : []),
          ...(selectedDifficulty !== "ALL"
            ? [
                {
                  id: "difficulty",
                  label: `Difficulty: ${selectedDifficulty}`,
                  color: "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]",
                  onRemove: () => setSelectedDifficulty("ALL"),
                },
              ]
            : []),
          ...(searchQuery.trim().length > 0
            ? [
                {
                  id: "search",
                  label: `Search: "${searchQuery}"`,
                  color: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 e-ink:bg-[#eeebe3] e-ink:border-[#111111] e-ink:text-[#111111]",
                  onRemove: () => setSearchQuery(""),
                },
              ]
            : []),
        ]}
      />

      {/* Study Flashcard Mode */}
      {isStudyMode && currentStudyCard && (
        <div className="mineral-card p-4 sm:p-5 border-blue-500/30 space-y-3.5">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span className="font-semibold text-blue-700 dark:text-blue-400 e-ink:text-[#111111] uppercase tracking-wider text-[11px]">
              Question {studyIndex + 1} of {filteredQuestions.length.toLocaleString()}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] hidden sm:inline">{currentStudyCard.category}</span>
              <ShuffleControl
                isShuffled={isShuffled}
                onShuffle={handleShuffle}
                onReset={handleResetOrder}
                itemLabel="Cards"
                count={filteredQuestions.length}
                statusAnnouncement={statusAnnouncement}
                size="sm"
              />
            </div>
          </div>

          <div
            onClick={() => setIsCardFlipped(!isCardFlipped)}
            className="mineral-well min-h-[200px] p-4 sm:p-5 rounded-xl flex flex-col justify-center items-center text-center cursor-pointer select-none space-y-3 hover:border-blue-500/30 transition-all"
          >
            {!isCardFlipped ? (
              <div className="space-y-2 max-w-2xl">
                <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 e-ink:text-[#111111] uppercase tracking-wider">Interview Question</span>
                <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] leading-snug">
                  {currentStudyCard.question}
                </h3>
                <p className="text-[11px] text-[var(--muted-foreground)] pt-2">Click card or spacebar to reveal architect answer</p>
              </div>
            ) : (
              <div className="space-y-2 max-w-3xl text-left w-full max-h-[360px] overflow-y-auto pr-2">
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-green-400 e-ink:text-[#111111] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={12} /> Architect Solution
                </span>
                <AnswerRenderer text={currentStudyCard.answer} compact />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setIsCardFlipped(false);
                setStudyIndex((i) => (i === 0 ? filteredQuestions.length - 1 : i - 1));
              }}
              className="mineral-well px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              onClick={() => {
                // Record real review progress (MDE-29)
                try {
                  const raw = localStorage.getItem("dataprep_userdata");
                  const parsed = raw ? JSON.parse(raw) : {};
                  const today = new Date().toISOString().slice(0, 10);
                  const lastDay = typeof parsed.lastActive === "string" ? parsed.lastActive.slice(0, 10) : "";
                  const curStreak = typeof parsed.streak === "number" ? parsed.streak : 0;
                  const nextData = {
                    ...parsed,
                    reviewedCount: (typeof parsed.reviewedCount === "number" ? parsed.reviewedCount : 0) + 1,
                    xp: (typeof parsed.xp === "number" ? parsed.xp : 0) + 25,
                    streak: curStreak === 0 ? 1 : lastDay === today ? curStreak : curStreak + 1,
                    lastActive: new Date().toISOString(),
                  };
                  localStorage.setItem("dataprep_userdata", JSON.stringify(nextData));
                } catch {}
                toast.success("Card reviewed (+25 XP)");
                setIsCardFlipped(false);
                setStudyIndex((i) => (i + 1) % filteredQuestions.length);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 e-ink:bg-[#111111] e-ink:text-white"
            >
              Mark Reviewed &amp; Next (+25 XP)
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCardFlipped(false);
                setStudyIndex((i) => (i + 1) % filteredQuestions.length);
              }}
              className="mineral-well px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* VIRTUALIZED QUESTIONS STREAM */}
      {!isStudyMode && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] px-1">
            <span>
              Showing <strong className="text-[var(--foreground)]">{filteredQuestions.length.toLocaleString()}</strong> matching questions
            </span>
            <div className="flex items-center gap-2">
              <ShuffleControl
                isShuffled={isShuffled}
                onShuffle={handleShuffle}
                onReset={handleResetOrder}
                itemLabel="Questions"
                count={filteredQuestions.length}
                statusAnnouncement={statusAnnouncement}
                size="sm"
              />
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="mineral-card py-16 text-center p-8 space-y-3">
              <Layers size={36} className="mx-auto text-[var(--muted-foreground)] opacity-40" />
              <h3 className="text-sm font-semibold text-[var(--foreground)]">No matching questions</h3>
              <p className="text-xs text-[var(--muted-foreground)]">Try adjusting your filters or clearing search criteria.</p>
              {hasActiveFilters && (
                <button
                  onClick={handleResetAllFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800 transition-all cursor-pointer shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                >
                  <RotateCw size={12} />
                  <span>Reset All Filters</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {displayedQuestions.map((q) => {
                const isExpanded = isReadAllMode ? !collapsedInReadMode.has(q.id) : expandedIds.has(q.id);
                const isBookmarked = bookmarks.includes(q.id);
                const diffStyle = difficultyColors[q.difficulty] || difficultyColors.MEDIUM;
                const hasCode = questionHasCode(q);

                return (
                  <div
                    key={q.id}
                    id={`question-${q.id}`}
                    className={cn(
                      "mineral-card transition-all duration-200 overflow-hidden scroll-mt-20",
                      isExpanded ? "border-blue-500/40" : "hover:border-[var(--border-hover)]"
                    )}
                  >
                    <div className="p-3 sm:p-3.5 select-none space-y-1.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleExpand(q.id)}
                          aria-expanded={isExpanded}
                          className="flex-1 min-w-0 text-left space-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] font-bold text-blue-700 dark:text-blue-400 e-ink:text-[#111111] tracking-wider uppercase">
                              {q.category || "Data Engineering"}
                            </span>
                            {q.niche && (
                              <span className="text-[11px] text-[var(--muted-foreground)] font-mono">
                                · {q.niche}
                              </span>
                            )}
                            <span className={cn("text-[11px] font-semibold px-1.5 py-0.5 rounded border", diffStyle.bg, diffStyle.text, diffStyle.border)}>
                              {q.difficulty}
                            </span>
                            {hasCode && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]">
                                <Code2 size={10} /> Code
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm sm:text-[15px] font-bold text-[var(--foreground)] leading-snug break-words whitespace-normal">
                            {q.question}
                          </h3>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => toggleBookmark(q.id, e)}
                            className={cn(
                              "p-1.5 rounded-lg border transition-colors cursor-pointer",
                              isBookmarked
                                ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]"
                                : "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]"
                            )}
                            aria-label={isBookmarked ? "Remove bookmark" : "Save bookmark"}
                            title={isBookmarked ? "Bookmarked" : "Bookmark"}
                          >
                            {isBookmarked ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => copyToClipboard(q.question, q.id, e)}
                            className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                            aria-label="Copy question"
                            title="Copy Question"
                          >
                            {copiedId === q.id ? <Check size={13} className="text-green-500 dark:text-green-400" /> : <Copy size={13} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleExpand(q.id)}
                            aria-expanded={isExpanded}
                            aria-label={isExpanded ? "Collapse answer" : "Expand answer"}
                            className="p-1 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                          >
                            <ChevronDown size={15} className={cn("transition-transform duration-200", isExpanded && "rotate-180")} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Answer with Oral Summary, Progressive Follow-Ups & Retry Queue */}
                    {isExpanded && (
                      <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-2 border-t border-[var(--border)]/60 bg-[var(--surface-2)]/30 space-y-3">
                        {q.oralAnswer && (
                          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] text-xs space-y-1">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 e-ink:!text-[#111111]">
                              30–60s Spoken Answer
                            </div>
                            <p className="text-[var(--foreground)] e-ink:!text-[#111111] leading-relaxed">{q.oralAnswer}</p>
                          </div>
                        )}
                        <div className="pt-1 text-xs sm:text-[13px] text-[var(--foreground)] leading-relaxed break-words whitespace-normal">
                          <AnswerRenderer text={q.answer} />
                        </div>
                        {q.misconception && (
                          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] text-xs">
                            <strong className="text-amber-700 dark:text-amber-400 e-ink:!text-[#111111]">Common misconception: </strong>
                            <span className="text-[var(--foreground)] e-ink:!text-[#111111]">{q.misconception}</span>
                          </div>
                        )}
                        {q.followUps && q.followUps.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-[var(--border)]/50">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 e-ink:text-[#111111]">
                                Interviewer Follow-Ups ({Math.min(revealedFollowUpIndex[q.id] || 0, q.followUps.length)}/{q.followUps.length})
                              </span>
                              {(revealedFollowUpIndex[q.id] || 0) < q.followUps.length && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedFollowUpIndex((prev) => ({
                                      ...prev,
                                      [q.id]: (prev[q.id] || 0) + 1,
                                    }))
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 e-ink:bg-[#111111] e-ink:text-white"
                                >
                                  Take Next Follow-Up →
                                </button>
                              )}
                            </div>
                            {q.followUps.slice(0, revealedFollowUpIndex[q.id] || 0).map((fu, fIdx) => (
                              <div key={fIdx} className="mineral-well p-3 rounded-xl space-y-1 text-xs">
                                <div className="font-semibold text-[var(--foreground)]">
                                  <span className="px-1.5 py-0.5 rounded bg-blue-700 text-white text-[11px] font-bold mr-1.5 e-ink:bg-[#111111] e-ink:text-white">{fu.level}</span>
                                  {fu.prompt}
                                </div>
                                <details>
                                  <summary className="cursor-pointer text-blue-700 dark:text-blue-400 e-ink:text-[#111111] font-semibold text-[11px]">
                                    Reveal model response
                                  </summary>
                                  <p className="mt-1 text-[var(--muted-foreground)] leading-relaxed">{fu.answer}</p>
                                </details>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]/40">
                          <EvidenceSources sources={q.sources} />
                          <button
                            type="button"
                            onClick={() => addMissedToReviewQueue(q)}
                            className="mineral-well px-2.5 py-1 rounded-lg hover:bg-[var(--surface-3)] text-[11px] font-semibold text-[var(--foreground)] cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Retry Later (Add to Studio Queue)
                          </button>
                        </div>

                        {(() => {
                          const matchingDiagram = getQuestionMatchingDiagram(q, diagrams);
                          if (!matchingDiagram) return null;
                          return (
                            <div className="pt-2 border-t border-[var(--border)]/40 flex items-center justify-between">
                              <Link prefetch={false}
                                href={`/whiteboards?id=${matchingDiagram.id}`}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-400 e-ink:text-[#111111] hover:underline transition-colors"
                              >
                                <span>Whiteboard: {matchingDiagram.title}</span>
                                <ArrowRight size={12} />
                              </Link>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Load More Sentinel & Pagination Controls */}
              {!isReadAllMode && displayedQuestions.length < filteredQuestions.length && (
                <div ref={loadMoreSentinelRef} className="pt-4 pb-2 text-center space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredQuestions.length))}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 e-ink:bg-[#111111] e-ink:text-white"
                    >
                      <ChevronDown size={14} />
                      <span>Load More (+{Math.min(BATCH_SIZE, filteredQuestions.length - displayedQuestions.length)})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleCount(filteredQuestions.length)}
                      className="mineral-well px-3.5 py-1.5 rounded-xl hover:bg-[var(--surface-3)] text-[var(--foreground)] text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Show All ({filteredQuestions.length})
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    Showing {displayedQuestions.length} of {filteredQuestions.length} questions
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Interview Defence Reference (Disclosure below the task) */}
      <details className="mineral-card p-3.5">
        <summary className="cursor-pointer text-xs font-semibold text-[var(--foreground)]">
          Interview Defence Framework &amp; Role Archetypes
        </summary>
        <div className="pt-3">
          <InterviewDefenseFlow
            onSelectArchetype={(arch) => {
              setSelectedArchetype(arch as any);
            }}
          />
        </div>
      </details>
      </>
      )}
    </div>
  );
}
