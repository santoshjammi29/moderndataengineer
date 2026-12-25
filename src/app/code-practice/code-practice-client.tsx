"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { pushUrlQuery, usePopstateSync } from "@/lib/url-tab-sync";
import {
  Search,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Lightbulb,
  Briefcase,
  Terminal,
  Flame,
  Code2,
  Table,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CodeSheetItem, CodeLevel, DatabricksSuiteData, Databricks100Concept } from "@/types/data";
import { PipelineExecutionFlow } from "@/components/code-practice/pipeline-execution-flow";
import { CodeBlock } from "@/components/ui/code-block";
import { SmoothAccordion } from "@/components/ui/smooth-accordion";
import { EvidenceSources } from "@/components/ui/evidence-sources";
import { LessonNextAction } from "@/components/layout/lesson-next-action";
import { fisherYatesShuffle, createSeededRandom } from "@/lib/shuffle";
import { ShuffleControl } from "@/components/ui/shuffle-control";
import { TopicIcon } from "@/components/ui/topic-icon";
import { DatabricksCodingClient } from "@/app/code-practice/databricks/databricks-coding-client";
import databricksCheatsheetsJson from "@/data/json/databricks_cheatsheets.json";
import databricks100Json from "@/data/json/databricks_100.json";
import modernCodeMatrixJson from "@/data/json/modern_code_matrix.json";
import modernStackJson from "@/data/json/modern_stack.json";
import dataPythonJson from "@/data/json/data_python.json";
import type { ModernCodeMatrix, ModernStackQuestion } from "@/types/data";

const databricksCheatsheetData = databricksCheatsheetsJson as unknown as DatabricksSuiteData;
const databricks100Data = databricks100Json as unknown as Databricks100Concept[];
const modernCodeMatrix = modernCodeMatrixJson as unknown as ModernCodeMatrix[];
const modernStackDb = modernStackJson as unknown as ModernStackQuestion[];
const pythonData = dataPythonJson as unknown as CodeSheetItem[];

type CodePracticeTab = "drills" | "databricks" | "matrix" | "runbooks";
type LanguageKey = "mssql" | "python" | "pyspark" | "sparksql";

const VALID_LANGS: readonly LanguageKey[] = ["mssql", "python", "pyspark", "sparksql"];
const LAST_LANG_STORAGE_KEY = "mde_last_code_lang";
const SOLVED_STORAGE_KEY = "mde_solved_code_problems";

type MatrixEngineKey = "python" | "pyspark" | "sparksql" | "duckdb" | "snowflake" | "bigquery" | "trino" | "scala";

const MATRIX_ENGINES: Array<{ id: MatrixEngineKey; label: string; syntax: "python" | "sql" | "scala" }> = [
  { id: "python", label: "Python (Polars)", syntax: "python" },
  { id: "pyspark", label: "PySpark", syntax: "python" },
  { id: "sparksql", label: "Spark SQL", syntax: "sql" },
  { id: "duckdb", label: "DuckDB", syntax: "sql" },
  { id: "snowflake", label: "Snowflake", syntax: "sql" },
  { id: "bigquery", label: "BigQuery", syntax: "sql" },
  { id: "trino", label: "Trino", syntax: "sql" },
  { id: "scala", label: "Scala Spark", syntax: "scala" },
];

function resolveCodePracticeState(params: Pick<URLSearchParams, "get">): {
  tab: CodePracticeTab;
  lang: LanguageKey;
  explicitLang: boolean;
} {
  const dbParam = params.get("db")?.trim().toLowerCase();
  const rawTabParam = params.get("tab")?.trim().toLowerCase();

  if (rawTabParam === "databricks" || dbParam === "databricks") {
    return { tab: "databricks", lang: "pyspark", explicitLang: true };
  }
  if (rawTabParam === "matrix") {
    return { tab: "matrix", lang: "pyspark", explicitLang: false };
  }
  if (rawTabParam === "runbooks" || rawTabParam === "python") {
    return { tab: "runbooks", lang: "python", explicitLang: false };
  }
  if (dbParam && VALID_LANGS.includes(dbParam as LanguageKey)) {
    return { tab: "drills", lang: dbParam as LanguageKey, explicitLang: true };
  }
  if (dbParam === "tsql" || dbParam === "sql") {
    return { tab: "drills", lang: "mssql", explicitLang: true };
  }
  return { tab: "drills", lang: "mssql", explicitLang: false };
}

const levelBadges: Record<CodeLevel, { bg: string; text: string; border: string }> = {
  beginner: { bg: "bg-green-500/10", text: "text-green-400", border: "border-green-500/20" },
  intermediate: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20" },
  advanced: { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/20" },
  architect: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20" },
};

export interface CodePracticeClientProps {
  initialData: {
    pyspark: CodeSheetItem[];
    sparksql: CodeSheetItem[];
    mssql: CodeSheetItem[];
    python: CodeSheetItem[];
  };
  databricksData?: {
    suite: DatabricksSuiteData;
    operations: Databricks100Concept[];
  };
  initialDatabricksSuite?: DatabricksSuiteData;
  initialDatabricks100?: Databricks100Concept[];
}

export function CodePracticeClient({
  initialData,
  databricksData,
  initialDatabricksSuite,
  initialDatabricks100,
}: CodePracticeClientProps) {
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  const initialResolved = resolveCodePracticeState(searchParams);
  const [activeMainTab, setActiveMainTab] = useState<CodePracticeTab>(initialResolved.tab);
  const [activeLang, setActiveLang] = useState<LanguageKey>(initialResolved.lang);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>("ALL");
  const [selectedTopic, setSelectedTopic] = useState<string>("ALL");
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);
  const [practiceMode, setPracticeMode] = useState(true);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [revealedSolutionIds, setRevealedSolutionIds] = useState<Set<string>>(new Set());
  const [revealedHintCount, setRevealedHintCount] = useState<Record<string, number>>({});
  const [scratchpads, setScratchpads] = useState<Record<string, string>>({});
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const idParam = searchParams.get("id");
    return idParam ? new Set([idParam]) : new Set();
  });
  const [_copiedId, setCopiedId] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [statusAnnouncement, setStatusAnnouncement] = useState("");

  // Compare Code Matrix state: default 2 engines side-by-side + on-demand dialect gaps & all 8 engines
  const [matrixSearch, setMatrixSearch] = useState("");
  const [selectedMatrixIdx, setSelectedMatrixIdx] = useState<number>(0);
  const [matrixEngineA, setMatrixEngineA] = useState<MatrixEngineKey>("python");
  const [matrixEngineB, setMatrixEngineB] = useState<MatrixEngineKey>("pyspark");
  const [showAllMatrixEngines, setShowAllMatrixEngines] = useState(false);
  const [showMatrixExtensions, setShowMatrixExtensions] = useState(false);

  // Python Runbooks state
  const [runbookSearch, setRunbookSearch] = useState("");
  const [runbookCategory, setRunbookCategory] = useState("all");

  // Ordered strictly: SQL (T-SQL) → Python → PySpark → Spark SQL (+ Databricks tab)
  const languageConfigs: Record<
    LanguageKey,
    { name: string; shortLabel: string; topicKey: string; data: CodeSheetItem[]; badgeColor: string }
  > = useMemo(
    () => ({
      mssql: {
        name: "SQL (T-SQL)",
        shortLabel: "SQL (T-SQL)",
        topicKey: "mssql",
        data: initialData.mssql,
        badgeColor: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border-[#111111]",
      },
      python: {
        name: "Python",
        shortLabel: "Python",
        topicKey: "python",
        data: initialData.python,
        badgeColor: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border-[#111111]",
      },
      pyspark: {
        name: "PySpark",
        shortLabel: "PySpark",
        topicKey: "spark",
        data: initialData.pyspark,
        badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border-[#111111]",
      },
      sparksql: {
        name: "Spark SQL",
        shortLabel: "Spark SQL",
        topicKey: "sql",
        data: initialData.sparksql,
        badgeColor: "bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border-[#111111]",
      },
    }),
    [initialData]
  );

  // Remember last selected language unless an explicit ?db= link selects another; load solved IDs
  useEffect(() => {
    try {
      const storedSolved = localStorage.getItem(SOLVED_STORAGE_KEY);
      if (storedSolved) setSolvedIds(JSON.parse(storedSolved));
      if (!initialResolved.explicitLang && initialResolved.tab === "drills") {
        const savedLang = localStorage.getItem(LAST_LANG_STORAGE_KEY) as LanguageKey | null;
        if (savedLang && VALID_LANGS.includes(savedLang)) {
          setActiveLang(savedLang);
        }
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync tab/lang/id with URL search parameter (?tab=, ?db=, ?id=, ?mode=)
  useEffect(() => {
    const params = new URLSearchParams(searchKey);
    const resolved = resolveCodePracticeState(params);
    setActiveMainTab(resolved.tab);
    if (resolved.explicitLang) {
      setActiveLang(resolved.lang);
      try {
        localStorage.setItem(LAST_LANG_STORAGE_KEY, resolved.lang);
      } catch {}
    }
    const modeParam = params.get("mode")?.toLowerCase();
    if (modeParam === "reference") setPracticeMode(false);
    else if (modeParam === "practice") setPracticeMode(true);

    const idParam = params.get("id");
    if (idParam) {
      setExpandedIds((prev) => new Set([...prev, idParam]));
      setTimeout(() => {
        document.getElementById(`drill-${idParam}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }, [searchKey]);

  usePopstateSync(
    useCallback(() => {
      const resolved = resolveCodePracticeState(new URLSearchParams(window.location.search));
      setActiveMainTab(resolved.tab);
      if (resolved.explicitLang) setActiveLang(resolved.lang);
    }, [])
  );

  const toggleSolved = (qualifiedId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSolvedIds((prev) => {
      const next = prev.includes(qualifiedId) ? prev.filter((s) => s !== qualifiedId) : [...prev, qualifiedId];
      try {
        localStorage.setItem(SOLVED_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleMainTabChange = (tab: CodePracticeTab) => {
    setActiveMainTab(tab);
    pushUrlQuery((params) => {
      params.set("tab", tab);
      if (tab === "drills") {
        params.set("db", activeLang);
      } else {
        params.delete("db");
      }
    });
  };

  const handleLangChange = (lang: LanguageKey) => {
    setActiveMainTab("drills");
    setActiveLang(lang);
    setSelectedTopic("ALL");
    try {
      localStorage.setItem(LAST_LANG_STORAGE_KEY, lang);
    } catch {}
    pushUrlQuery((params) => {
      params.delete("tab");
      params.set("db", lang);
    });
  };

  const handleShuffle = () => {
    setIsShuffled(true);
    setShuffleSeed((s) => s + 1);
    setStatusAnnouncement(`Shuffled ${languageConfigs[activeLang].name} templates. Order randomized.`);
    toast.success(`Shuffled ${languageConfigs[activeLang].name} templates`);
  };

  const handleResetOrder = () => {
    setIsShuffled(false);
    setStatusAnnouncement(`Reset ${languageConfigs[activeLang].name} templates to default order.`);
    toast.info("Reset to default order");
  };

  // Sync bookmarks from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("code_practice_bookmarks");
      if (stored) {
        setBookmarks(JSON.parse(stored));
      }
    } catch {
      // Ignore
    }
  }, []);

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id];
      try {
        localStorage.setItem("code_practice_bookmarks", JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const _copyCode = (code: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success("Code copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Filtered drills with Topic, Difficulty, and Unsolved filters
  const currentItems = languageConfigs[activeLang].data;
  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    currentItems.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ["ALL", ...Array.from(set)];
  }, [currentItems]);

  const filteredDrills = useMemo(() => {
    let result = currentItems.filter((item) => {
      if (selectedLevel !== "ALL" && item.level !== selectedLevel) return false;
      if (selectedTopic !== "ALL" && item.category !== selectedTopic) return false;
      if (onlyUnsolved && solvedIds.includes(`${activeLang}:${item.id}`)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesDesc = item.description?.toLowerCase().includes(q);
        const matchesBrief = item.brief?.toLowerCase().includes(q);
        const matchesCode = item.code.toLowerCase().includes(q);
        const matchesUseCase = item.use_case?.toLowerCase().includes(q);
        return matchesTitle || matchesDesc || matchesBrief || matchesCode || matchesUseCase;
      }
      return true;
    });

    if (isShuffled && result.length > 1) {
      result = fisherYatesShuffle(
        result,
        createSeededRandom(shuffleSeed + activeLang.charCodeAt(0))
      );
    }
    return result;
  }, [currentItems, selectedLevel, selectedTopic, onlyUnsolved, solvedIds, searchQuery, isShuffled, shuffleSeed, activeLang]);

  // Filtered Polyglot Code Matrix
  const filteredCodeMatrix = useMemo(() => {
    if (!matrixSearch.trim()) return modernCodeMatrix;
    const term = matrixSearch.toLowerCase();
    return modernCodeMatrix.filter(
      (m) =>
        m.topic.toLowerCase().includes(term) ||
        m.python.toLowerCase().includes(term) ||
        m.pyspark.toLowerCase().includes(term) ||
        m.duckdb.toLowerCase().includes(term) ||
        m.sparksql.toLowerCase().includes(term)
    );
  }, [matrixSearch]);

  // Combined Python Runbooks
  const combinedPythonRunbooks = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      category: string;
      level: string;
      description: string;
      code: string;
    }> = [];

    // From pythonData (CodeSheetItem)
    pythonData.forEach((item) => {
      list.push({
        id: item.id,
        title: item.title,
        category: item.category || "Data Engineering",
        level: item.level.toUpperCase(),
        description: item.description || item.use_case || "",
        code: item.code,
      });
    });

    // From modernStackDb (Python scenarios)
    modernStackDb.forEach((q) => {
      if (q.py_code) {
        list.push({
          id: q.id,
          title: q.question,
          category: q.category || "Modern Stack",
          level: q.difficulty,
          description: q.answer,
          code: q.py_code,
        });
      }
    });

    return list;
  }, []);

  const runbookCategories = useMemo(() => {
    const set = new Set<string>();
    combinedPythonRunbooks.forEach((r) => set.add(r.category));
    return ["all", ...Array.from(set)];
  }, [combinedPythonRunbooks]);

  const filteredRunbooks = useMemo(() => {
    return combinedPythonRunbooks.filter((r) => {
      if (runbookCategory !== "all" && r.category !== runbookCategory) return false;
      if (runbookSearch.trim()) {
        const q = runbookSearch.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [combinedPythonRunbooks, runbookCategory, runbookSearch]);

  // Databricks suite data fallback
  const resolvedDatabricksSuite =
    databricksData?.suite || initialDatabricksSuite || databricksCheatsheetData;
  const resolvedDatabricksOps =
    databricksData?.operations || initialDatabricks100 || databricks100Data;
  const databricksOpsCount =
    resolvedDatabricksSuite.cards.length + resolvedDatabricksOps.length;

  const totalDrillsCount =
    initialData.pyspark.length +
    initialData.sparksql.length +
    initialData.mssql.length +
    initialData.python.length;

  return (
    <div className="space-y-4 sm:space-y-5 pb-16 w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-2 sm:px-4 2xl:px-6">
      {/* Mineral Hero Header & Local Mode Tabs */}
      <header className="mineral-surface rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)] tracking-tight text-balance [overflow-wrap:anywhere]">
            {activeMainTab === "matrix"
              ? "Compare Code"
              : activeMainTab === "runbooks"
              ? "Python Runbooks"
              : activeMainTab === "databricks"
              ? "Databricks Coding Problems"
              : "Coding Problems"}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
            {activeMainTab === "matrix"
              ? "Compare two engines against identical inputs and expected outputs, then inspect dialect gaps on demand."
              : "Attempt problems cold in Practice Mode or toggle Reference Mode for quick lookup."}
          </p>
        </div>

        <div className="mineral-well flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl max-w-full shrink-0">
          {[
            { id: "drills", label: `Problems (${totalDrillsCount})`, icon: Code2 },
            { id: "databricks", label: `Databricks (${databricksOpsCount})`, icon: Flame },
            { id: "matrix", label: `Compare Code (${modernCodeMatrix.length})`, icon: Table },
            { id: "runbooks", label: `Python Runbooks (${combinedPythonRunbooks.length})`, icon: Terminal },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeMainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleMainTabChange(tab.id as CodePracticeTab)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer",
                  isSelected
                    ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 1. CODING PROBLEMS TAB (SQL T-SQL → Python → PySpark → Spark SQL → Databricks) */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeMainTab === "drills" && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Ordered Language Selector: SQL (T-SQL) → Python → PySpark → Spark SQL → Databricks */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {(["mssql", "python", "pyspark", "sparksql"] as LanguageKey[]).map((key) => {
              const cfg = languageConfigs[key];
              const isSelected = activeLang === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleLangChange(key)}
                  aria-pressed={isSelected}
                  className={cn(
                    "p-3 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between gap-2",
                    isSelected
                      ? "bg-blue-700 text-white border border-blue-700 shadow-xs e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]"
                      : "mineral-card text-[var(--foreground)] hover:border-blue-500/40"
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <TopicIcon topic={cfg.topicKey} size={16} />
                    <span className="text-xs font-bold [overflow-wrap:anywhere] leading-tight">{cfg.name}</span>
                  </div>
                  <span className={cn("text-[11px] font-mono shrink-0", isSelected ? "text-white/90" : "text-[var(--muted-foreground)]")}>
                    {cfg.data.length}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleMainTabChange("databricks")}
              className="mineral-card p-3 rounded-xl text-[var(--foreground)] hover:border-orange-500/40 text-left transition-all cursor-pointer flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Flame size={16} className="text-orange-500 shrink-0" aria-hidden="true" />
                <span className="text-xs font-bold leading-tight">Databricks</span>
              </div>
              <span className="text-[11px] font-mono text-[var(--muted-foreground)] shrink-0">
                {databricksOpsCount}
              </span>
            </button>
          </div>

          {/* Filter Bar: Search, Topic, Difficulty, Unsolved, Practice/Reference Toggle */}
          <div className="mineral-well space-y-2.5 p-3 sm:p-3.5 rounded-xl">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
              <div className="relative flex-1 min-w-0">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="text"
                  placeholder={`Search ${languageConfigs[activeLang].name} problems by brief, symptom, or function...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  aria-label="Filter by topic"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-[var(--foreground)]"
                >
                  {availableTopics.map((t) => (
                    <option key={t} value={t}>
                      {t === "ALL" ? "All Topics" : t}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setOnlyUnsolved((u) => !u)}
                  aria-pressed={onlyUnsolved}
                  className={cn(
                    "px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                    onlyUnsolved
                      ? "bg-emerald-700 text-white border-emerald-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                      : "bg-[var(--surface-1)] text-[var(--foreground)] border-[var(--border)]"
                  )}
                >
                  Unsolved only
                </button>

                <button
                  type="button"
                  onClick={() => setPracticeMode((p) => !p)}
                  aria-pressed={practiceMode}
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                    practiceMode
                      ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                      : "bg-[var(--surface-1)] text-[var(--foreground)] border-[var(--border)]"
                  )}
                >
                  {practiceMode ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}
                  <span>{practiceMode ? "Practice Mode" : "Reference Mode"}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]/60">
              <div className="flex flex-wrap items-center gap-1.5">
                {["ALL", "beginner", "intermediate", "advanced", "architect"].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={cn(
                      "px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer uppercase",
                      selectedLevel === lvl
                        ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                        : "bg-[var(--surface-1)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]"
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <ShuffleControl
                isShuffled={isShuffled}
                onShuffle={handleShuffle}
                onReset={handleResetOrder}
                itemLabel="Problems"
                count={filteredDrills.length}
                statusAnnouncement={statusAnnouncement}
                size="sm"
              />
            </div>
          </div>

          {/* Problems List */}
          {filteredDrills.length === 0 ? (
            <div className="mineral-card p-8 text-center rounded-2xl">
              <p className="text-sm font-semibold text-[var(--foreground)]">No problems match your filter criteria.</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">Try another topic, difficulty, or toggle off Unsolved only.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDrills.map((item) => {
                const qualifiedId = `${activeLang}:${item.id}`;
                const isExpanded = expandedIds.has(item.id);
                const isBookmarked = bookmarks.includes(item.id);
                const isSolved = solvedIds.includes(qualifiedId);
                const lvlBadge = levelBadges[item.level] || levelBadges.intermediate;
                const hasPracticePayload = Boolean(item.brief || item.fixture || item.expectedOutput);
                const showSolution = !practiceMode || !hasPracticePayload || revealedSolutionIds.has(qualifiedId);
                const hintsShown = revealedHintCount[qualifiedId] || 0;

                return (
                  <div
                    key={qualifiedId}
                    id={`drill-${item.id}`}
                    className={cn(
                      "mineral-card rounded-2xl transition-all duration-200 overflow-hidden scroll-mt-20",
                      isExpanded ? "border-blue-500/40 shadow-xs" : "hover:border-blue-500/30"
                    )}
                  >
                    <div
                      onClick={() => toggleExpand(item.id)}
                      className="p-3.5 sm:p-4 cursor-pointer flex flex-col space-y-1.5 select-none"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] font-mono text-[var(--muted-foreground)]">{item.id}</span>
                            <span className={cn("text-[11px] font-semibold px-2 py-0.5 rounded-full border uppercase e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]", lvlBadge.bg, lvlBadge.text, lvlBadge.border)}>
                              {item.level}
                            </span>
                            {hasPracticePayload && (
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-700 text-white e-ink:bg-transparent e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]">
                                Interactive Brief
                              </span>
                            )}
                            {item.verifiedEngine && (
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border)] text-[var(--muted-foreground)]">
                                Verified: {item.verifiedEngine}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)] tracking-tight leading-snug [overflow-wrap:anywhere]">
                            {item.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => toggleSolved(qualifiedId, e)}
                            aria-pressed={isSolved}
                            className={cn(
                              "px-2 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 border whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                              isSolved
                                ? "bg-emerald-700 text-white border-emerald-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                                : "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]"
                            )}
                            title={isSolved ? "Marked solved" : "Mark solved"}
                          >
                            <CheckCircle2 size={13} aria-hidden="true" />
                            <span className="hidden sm:inline">{isSolved ? "Solved" : "Mark solved"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => toggleBookmark(item.id, e)}
                            className={cn(
                              "p-1.5 rounded-lg transition-colors cursor-pointer",
                              isBookmarked ? "text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                            )}
                            title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
                          >
                            {isBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                          </button>
                          <div className="p-1.5 text-[var(--muted-foreground)]">
                            <ChevronDown
                              size={15}
                              className={cn("transition-transform duration-300", isExpanded && "rotate-180 text-blue-500")}
                            />
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">
                        {item.brief || item.description}
                      </p>
                    </div>

                    <SmoothAccordion isOpen={isExpanded} innerClassName="px-3.5 pb-4 pt-2 space-y-3 text-xs sm:text-sm bg-[var(--surface-2)]/30">
                      {/* Practice Mode Brief, Schema, Fixture, Expected Output & Scratchpad */}
                      {hasPracticePayload && (
                        <div className="space-y-3">
                          {item.schemaOrSignature && (
                            <div className="space-y-1">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                                Schema / Signature
                              </div>
                              <pre className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-xs font-mono overflow-x-auto text-[var(--foreground)]">
                                {item.schemaOrSignature}
                              </pre>
                            </div>
                          )}

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                            {item.fixture && (
                              <div className="space-y-1">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 e-ink:text-[#111111]">
                                  Input Fixture
                                </div>
                                <pre className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-xs font-mono overflow-x-auto text-[var(--foreground)]">
                                  {item.fixture}
                                </pre>
                              </div>
                            )}
                            {item.expectedOutput && (
                              <div className="space-y-1">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 e-ink:text-[#111111]">
                                  Expected Exact Output
                                </div>
                                <pre className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-xs font-mono overflow-x-auto text-[var(--foreground)]">
                                  {item.expectedOutput}
                                </pre>
                              </div>
                            )}
                          </div>

                          {item.orderingRule && (
                            <p className="text-xs text-[var(--muted-foreground)]">
                              <strong className="text-[var(--foreground)]">Ordering &amp; tie-break rule: </strong>
                              {item.orderingRule}
                            </p>
                          )}

                          {/* Scratchpad for Cold Attempt */}
                          {practiceMode && (
                            <div className="space-y-1">
                              <label
                                htmlFor={`scratch-${qualifiedId}`}
                                className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] block"
                              >
                                Your Cold Attempt Scratchpad
                              </label>
                              <textarea
                                id={`scratch-${qualifiedId}`}
                                rows={5}
                                value={scratchpads[qualifiedId] || ""}
                                onChange={(e) =>
                                  setScratchpads((prev) => ({ ...prev, [qualifiedId]: e.target.value }))
                                }
                                placeholder={`Write your ${languageConfigs[activeLang].name} solution here before revealing hints or code...`}
                                className="w-full p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-xs font-mono text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                              />
                            </div>
                          )}

                          {/* Progressive Hints + Reveal Solution Bar */}
                          <div className="flex flex-wrap items-center gap-2">
                            {item.hints && item.hints.length > 0 && hintsShown < item.hints.length && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedHintCount((prev) => ({
                                    ...prev,
                                    [qualifiedId]: Math.min(item.hints!.length, (prev[qualifiedId] || 0) + 1),
                                  }))
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] cursor-pointer"
                              >
                                <HelpCircle size={13} className="text-amber-500" aria-hidden="true" />
                                <span>Reveal Hint {hintsShown + 1}/{item.hints.length}</span>
                              </button>
                            )}

                            {practiceMode && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedSolutionIds((prev) => {
                                    const next = new Set(prev);
                                    if (next.has(qualifiedId)) next.delete(qualifiedId);
                                    else next.add(qualifiedId);
                                    return next;
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                {showSolution ? <EyeOff size={13} /> : <Eye size={13} />}
                                <span>{showSolution ? "Hide Worked Solution" : "Reveal Worked Solution"}</span>
                              </button>
                            )}
                          </div>

                          {item.hints && hintsShown > 0 && (
                            <div className="space-y-1.5">
                              {item.hints.slice(0, hintsShown).map((hint, hIdx) => (
                                <div key={hIdx} className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] text-xs text-[var(--foreground)]">
                                  <strong>Hint {hIdx + 1}: </strong>
                                  {hint}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Worked Solution, Wrong Solution, Alternative, Assertions, Follow-Ups & Rubric */}
                      {showSolution && (
                        <div className="space-y-3 pt-1">
                          {item.use_case && (
                            <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] text-[var(--foreground)] flex items-start gap-2">
                              <Briefcase size={14} className="text-blue-500 e-ink:text-[#111111] mt-0.5 shrink-0" />
                              <div className="space-y-0.5 min-w-0">
                                <span className="font-bold text-[11px] uppercase tracking-wider text-blue-600 dark:text-blue-400 e-ink:text-[#111111]">
                                  Production Context:
                                </span>
                                <p className="text-xs text-[var(--foreground)]/90 leading-relaxed">{item.use_case}</p>
                              </div>
                            </div>
                          )}

                          <CodeBlock
                            code={item.code}
                            language={activeLang}
                            filename={`${item.id}.${activeLang === "sparksql" || activeLang === "mssql" ? "sql" : "py"}`}
                            badge={languageConfigs[activeLang].name}
                          />

                          {item.complexityOrPhysicalWork && (
                            <div className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-xs">
                              <strong className="text-[var(--foreground)]">Complexity / Physical Work: </strong>
                              <span className="text-[var(--muted-foreground)]">{item.complexityOrPhysicalWork}</span>
                            </div>
                          )}

                          {item.wrongSolution && (
                            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] space-y-2">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 e-ink:!text-[#111111]">
                                <AlertTriangle size={14} aria-hidden="true" />
                                <span>Plausible Wrong Solution: {item.wrongSolution.title}</span>
                              </div>
                              <CodeBlock
                                code={item.wrongSolution.code}
                                language={activeLang}
                                filename={`wrong_${item.id}.${activeLang === "sparksql" || activeLang === "mssql" ? "sql" : "py"}`}
                                badge="Fails Edge Case"
                                showLineNumbers={false}
                              />
                              <p className="text-xs text-[var(--foreground)]">
                                <strong>Why it fails: </strong>
                                {item.wrongSolution.failingCase}
                              </p>
                            </div>
                          )}

                          {item.alternative && (
                            <div className="p-3 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] space-y-2">
                              <div className="text-xs font-bold text-[var(--foreground)]">
                                Alternative Approach: {item.alternative.title}
                              </div>
                              <CodeBlock
                                code={item.alternative.code}
                                language={activeLang}
                                filename={`alt_${item.id}.${activeLang === "sparksql" || activeLang === "mssql" ? "sql" : "py"}`}
                                badge="Alternative"
                                showLineNumbers={false}
                              />
                              <p className="text-xs text-[var(--muted-foreground)]">{item.alternative.tradeoff}</p>
                            </div>
                          )}

                          {item.assertions && item.assertions.length > 0 && (
                            <div className="space-y-1">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 e-ink:text-[#111111]">
                                Boundary &amp; Correctness Assertions
                              </div>
                              <ul className="space-y-1 text-xs font-mono text-[var(--muted-foreground)]">
                                {item.assertions.map((a, ai) => (
                                  <li key={ai}>✓ {a}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {item.followUps && item.followUps.length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                              <div className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">
                                Progressive Interview Follow-Ups (L1–L4)
                              </div>
                              {item.followUps.map((fu, fi) => (
                                <details key={fi} className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] text-xs">
                                  <summary className="cursor-pointer font-semibold text-[var(--foreground)]">
                                    <span className="px-1.5 py-0.5 rounded bg-blue-700 text-white e-ink:bg-[#111111] e-ink:text-white text-[11px] font-bold mr-1.5">{fu.level}</span>
                                    {fu.prompt}
                                  </summary>
                                  <p className="mt-2 text-[var(--muted-foreground)] leading-relaxed">{fu.answer}</p>
                                </details>
                              ))}
                            </div>
                          )}

                          {item.rubric && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 border-t border-[var(--border)] text-xs">
                              <div className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)]">
                                <div className="text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400 e-ink:text-[#111111]">Basic</div>
                                <p className="text-[var(--muted-foreground)] mt-0.5">{item.rubric.basic}</p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)]">
                                <div className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400 e-ink:text-[#111111]">Strong</div>
                                <p className="text-[var(--muted-foreground)] mt-0.5">{item.rubric.strong}</p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-[var(--surface-1)] border border-[var(--border)]">
                                <div className="text-[11px] font-bold uppercase text-purple-600 dark:text-purple-400 e-ink:text-[#111111]">Architect</div>
                                <p className="text-[var(--muted-foreground)] mt-0.5">{item.rubric.architect}</p>
                              </div>
                            </div>
                          )}

                          {item.notes && item.notes.length > 0 && (
                            <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                                <Lightbulb size={14} className="text-amber-500" />
                                Notes
                              </h4>
                              <ul className="space-y-1 text-xs text-[var(--muted-foreground)]">
                                {item.notes.map((note, ni) => (
                                  <li key={ni} className="flex items-start gap-2">
                                    <span className="text-amber-500 font-bold shrink-0">•</span>
                                    <span className="leading-snug">{note}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {item.relatedLinks && (
                            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)] text-xs">
                              {item.relatedLinks.conceptId && (
                                <Link prefetch={false}
                                  href={`/concepts?view=mindmap&concept=${encodeURIComponent(item.relatedLinks.conceptId)}`}
                                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] hover:border-emerald-500/40 font-semibold text-emerald-600 dark:text-emerald-400"
                                >
                                  Learn in Concept Map →
                                </Link>
                              )}
                              {item.relatedLinks.architectureId && (
                                <Link prefetch={false}
                                  href={`/architecture?card=${encodeURIComponent(item.relatedLinks.architectureId)}`}
                                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] hover:border-purple-500/40 font-semibold text-purple-600 dark:text-purple-400"
                                >
                                  Design at Scale →
                                </Link>
                              )}
                              {item.relatedLinks.runbookId && (
                                <Link prefetch={false}
                                  href={`/cheat-sheet?id=${encodeURIComponent(item.relatedLinks.runbookId)}`}
                                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] hover:border-cyan-500/40 font-semibold text-cyan-600 dark:text-cyan-400"
                                >
                                  Operate &amp; Debug →
                                </Link>
                              )}
                            </div>
                          )}

                          <EvidenceSources sources={item.sources} />
                        </div>
                      )}
                    </SmoothAccordion>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pipeline Execution Flow moved cleanly below the task into a disclosure */}
          <details className="rounded-xl bg-[var(--surface-1)] border border-[var(--border)] p-3">
            <summary className="cursor-pointer text-xs font-semibold text-[var(--foreground)]">
              Reference Diagram: Pipeline Execution Flow
            </summary>
            <div className="pt-3">
              <PipelineExecutionFlow />
            </div>
          </details>

          <LessonNextAction
            nextLabel="Compare implementations across two engines"
            nextDescription="See how the same task translates between Python, PySpark, Spark SQL, DuckDB, Snowflake, BigQuery, and Trino."
            nextHref="/code-practice?tab=matrix"
            parentLabel="Learning Paths"
            parentHref="/guided-learning"
          />
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/* 2. DATABRICKS CODING HUB TAB */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeMainTab === "databricks" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <DatabricksCodingClient
            suiteData={resolvedDatabricksSuite}
            operationsData={resolvedDatabricksOps}
          />
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/* 3. COMPARE CODE TAB (2 Engines by Default + Dialect Gaps & All 8 on Demand) */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeMainTab === "matrix" && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Task Selector & Two-Engine Picker */}
          <div className="mineral-well p-3.5 sm:p-4 rounded-xl space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <label className="text-xs font-semibold text-[var(--muted-foreground)]" htmlFor="compare-task-select">
                  Task:
                </label>
                <select
                  id="compare-task-select"
                  value={Math.min(selectedMatrixIdx, Math.max(0, filteredCodeMatrix.length - 1))}
                  onChange={(e) => setSelectedMatrixIdx(Number(e.target.value))}
                  className="flex-1 min-w-[200px] px-2.5 py-1.5 text-xs rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-[var(--foreground)] font-semibold"
                >
                  {filteredCodeMatrix.map((m, idx) => (
                    <option key={m.topic} value={idx}>
                      {idx + 1}. {m.topic}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative w-full md:w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="text"
                  placeholder="Filter tasks..."
                  value={matrixSearch}
                  onChange={(e) => {
                    setMatrixSearch(e.target.value);
                    setSelectedMatrixIdx(0);
                  }}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-[var(--foreground)]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[var(--muted-foreground)]">Compare two engines:</span>
                <select
                  aria-label="First engine"
                  value={matrixEngineA}
                  onChange={(e) => setMatrixEngineA(e.target.value as MatrixEngineKey)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-[var(--foreground)] font-semibold"
                >
                  {MATRIX_ENGINES.map((eng) => (
                    <option key={eng.id} value={eng.id}>{eng.label}</option>
                  ))}
                </select>
                <span className="text-[var(--muted-foreground)]">vs</span>
                <select
                  aria-label="Second engine"
                  value={matrixEngineB}
                  onChange={(e) => setMatrixEngineB(e.target.value as MatrixEngineKey)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-[var(--foreground)] font-semibold"
                >
                  {MATRIX_ENGINES.map((eng) => (
                    <option key={eng.id} value={eng.id}>{eng.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMatrixExtensions((v) => !v)}
                  aria-pressed={showMatrixExtensions}
                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showMatrixExtensions ? "Hide Dialect Notes & Extensions" : "Dialect Differences & Extensions"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAllMatrixEngines((v) => !v)}
                  aria-pressed={showAllMatrixEngines}
                  className={cn(
                    "px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer",
                    showAllMatrixEngines
                      ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                      : "bg-[var(--surface-1)] text-[var(--foreground)] border-[var(--border)]"
                  )}
                >
                  {showAllMatrixEngines ? "Back to 2 Engines" : "Show All 8 Engines"}
                </button>
              </div>
            </div>
          </div>

          {filteredCodeMatrix.length > 0 && (() => {
            const activeItem = filteredCodeMatrix[Math.min(selectedMatrixIdx, filteredCodeMatrix.length - 1)];
            const engA = MATRIX_ENGINES.find((e) => e.id === matrixEngineA) || MATRIX_ENGINES[0];
            const engB = MATRIX_ENGINES.find((e) => e.id === matrixEngineB) || MATRIX_ENGINES[1];
            const visibleEngines = showAllMatrixEngines ? MATRIX_ENGINES : [engA, engB];

            return (
              <div className="mineral-card p-4 sm:p-5 rounded-2xl space-y-3">
                <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)]">
                  {activeItem.topic}
                </h2>

                {(activeItem.inputDataset || activeItem.expectedResult) && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 text-xs">
                    {activeItem.inputDataset && (
                      <div className="p-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]">
                        <div className="text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400 e-ink:text-[#111111] mb-1">Shared Input</div>
                        <pre className="font-mono text-[11px] overflow-x-auto text-[var(--foreground)]">{activeItem.inputDataset}</pre>
                      </div>
                    )}
                    {activeItem.expectedResult && (
                      <div className="p-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]">
                        <div className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400 e-ink:text-[#111111] mb-1">Identical Expected Result</div>
                        <pre className="font-mono text-[11px] overflow-x-auto text-[var(--foreground)]">{activeItem.expectedResult}</pre>
                      </div>
                    )}
                  </div>
                )}

                <div className={cn("grid gap-3", showAllMatrixEngines ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1 lg:grid-cols-2")}>
                  {visibleEngines.map((eng) => (
                    <CodeBlock
                      key={eng.id}
                      code={activeItem[eng.id]}
                      language={eng.syntax}
                      filename={eng.label}
                      badge={eng.label}
                      showLineNumbers={false}
                    />
                  ))}
                </div>

                {showMatrixExtensions && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border)] text-xs">
                    {activeItem.dialectGaps && (
                      <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111]">
                        <strong className="text-amber-700 dark:text-amber-400 e-ink:!text-[#111111]">Dialect differences &amp; caveats: </strong>
                        <span className="text-[var(--foreground)]">{activeItem.dialectGaps}</span>
                      </div>
                    )}
                    {activeItem.extensions && Object.keys(activeItem.extensions).length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {Object.entries(activeItem.extensions).map(([k, v]) => (
                          <div key={k} className="p-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]">
                            <div className="text-[11px] font-bold uppercase text-purple-600 dark:text-purple-400 e-ink:text-[#111111]">{k} Extension</div>
                            <pre className="mt-1 font-mono text-[11px] overflow-x-auto text-[var(--foreground)]">{v}</pre>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/* 4. PYTHON & LAKEHOUSE RUNBOOKS TAB (MOVED FROM MODERN-STACK & ARCHITECTURE) */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeMainTab === "runbooks" && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="mineral-well flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                <Terminal size={16} className="text-emerald-500 shrink-0" />
                <span>Python Lakehouse &amp; Architecture Runbooks ({filteredRunbooks.length})</span>
              </h2>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Full-code production Python scripts covering Delta Lake, Iceberg REST, CDC streaming, and data pipelines.
              </p>
            </div>

            <div className="relative w-full sm:w-72 shrink-0">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <input
                type="text"
                placeholder="Search Python runbooks..."
                value={runbookSearch}
                onChange={(e) => setRunbookSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-[var(--surface-1)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-blue-500/50"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="mineral-well flex flex-wrap items-center gap-1.5 p-2 rounded-xl">
            {runbookCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setRunbookCategory(cat)}
                className={cn(
                  "px-3 py-1 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer",
                  runbookCategory === cat
                    ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-1)]"
                )}
              >
                {cat === "all" ? "All Categories" : cat}
              </button>
            ))}
          </div>

          {/* Runbook Cards */}
          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-3">
            {filteredRunbooks.map((rb) => (
              <div
                key={rb.id}
                className="mineral-card p-4 rounded-2xl space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono text-[var(--muted-foreground)]">ID: {rb.id}</span>
                      <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 e-ink:text-[#111111] uppercase">{rb.category}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]">
                        {rb.level}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--foreground)] [overflow-wrap:anywhere]">{rb.title}</h3>
                  </div>
                </div>

                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                  {rb.description}
                </p>

                <CodeBlock
                  code={rb.code}
                  language="python"
                  filename={`${rb.id}.py`}
                  badge="Python 3.11+"
                  showLineNumbers={true}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
