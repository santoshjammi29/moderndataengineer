"use client";

import React, { useState, useMemo, useEffect, useDeferredValue, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Layers,
  Bookmark,
  BookmarkCheck,
  Copy,
  Check,
  ChevronDown,
  Sparkles,
  BookOpen,
  Code2,
  Terminal,
  Share2,
  CheckCircle2,
  ArrowRight,
  Target,
  Database,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SystemDesignFlow } from "@/components/architecture/system-design-flow";
import { TopicIcon } from "@/components/ui/topic-icon";
import { EvidenceSources } from "@/components/ui/evidence-sources";
import { UnifiedSearchFilterBox } from "@/components/ui/unified-search-filter-box";
import { architectureDiagrams } from "@/data/diagrams";
import { ArchitectureDiagramsGallery } from "@/components/architecture/diagrams-gallery";
import {
  KeywordFilterBar,
  ARCH_KEYWORDS,
  type ArchKeywordGroup,
} from "@/components/architecture/keyword-filter-bar";
import {
  ArchitectureQuestion,
  Difficulty,
  CodeSheetItem,
  CodeLevel,
  ModernCodeMatrix,
  ModernStackQuestion,
} from "@/types/data";
import { recordLastTopic } from "@/lib/user-progress";
import { fisherYatesShuffle, createSeededRandom } from "@/lib/shuffle";
import { ShuffleControl } from "@/components/ui/shuffle-control";
import { AnswerRenderer } from "@/components/ui/answer-renderer";
import { SmoothAccordion } from "@/components/ui/smooth-accordion";
import { CodeBlock } from "@/components/ui/code-block";
import { resolveQueryParam, pushUrlQuery, usePopstateSync } from "@/lib/url-tab-sync";

const ARCH_VALID_TABS = ["scenarios", "diagrams", "python", "polyglot", "distributed"] as const;

function resolveInitialArchTab(searchParams: Pick<URLSearchParams, "get">): ArchHubTab {
  const tab = resolveQueryParam(searchParams, "tab", ARCH_VALID_TABS, "scenarios");
  if (searchParams.get("tab")) return tab;
  const cardParam = searchParams.get("card") || searchParams.get("id") || searchParams.get("diagram");
  if (cardParam) {
    if (architectureDiagrams.some((d) => d.id === cardParam) || searchParams.get("diagram")) {
      return "diagrams";
    }
    if (cardParam.startsWith("py-") || cardParam.startsWith("python-")) {
      return "python";
    }
  }
  return "scenarios";
}


// Difficulty badges configuration
const difficultyColors: Record<Difficulty, { bg: string; text: string; border: string }> = {
  EASY: { bg: "bg-green-500/10 e-ink:bg-[#eeebe3]", text: "text-green-700 dark:text-green-400 e-ink:text-[#111111]", border: "border-green-500/20 e-ink:border-[#111111]" },
  MEDIUM: { bg: "bg-blue-500/10 e-ink:bg-[#eeebe3]", text: "text-blue-700 dark:text-blue-400 e-ink:text-[#111111]", border: "border-blue-500/20 e-ink:border-[#111111]" },
  HARD: { bg: "bg-orange-500/10 e-ink:bg-[#eeebe3]", text: "text-orange-700 dark:text-orange-400 e-ink:text-[#111111]", border: "border-orange-500/20 e-ink:border-[#111111]" },
  STAFF: { bg: "bg-rose-500/10 e-ink:bg-[#eeebe3]", text: "text-rose-700 dark:text-rose-400 e-ink:text-[#111111]", border: "border-rose-500/20 e-ink:border-[#111111]" },
  ARCHITECT: { bg: "bg-purple-500/10 e-ink:bg-[#eeebe3]", text: "text-purple-700 dark:text-purple-400 e-ink:text-[#111111]", border: "border-purple-500/20 e-ink:border-[#111111]" },
};

// Python Level badges configuration
const levelBadges: Record<CodeLevel, { bg: string; text: string; border: string; dot: string }> = {
  beginner: { bg: "bg-emerald-500/10 e-ink:bg-[#eeebe3]", text: "text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111]", border: "border-emerald-500/20 e-ink:border-[#111111]", dot: "bg-emerald-500 e-ink:bg-[#111111]" },
  intermediate: { bg: "bg-blue-500/10 e-ink:bg-[#eeebe3]", text: "text-blue-700 dark:text-blue-400 e-ink:text-[#111111]", border: "border-blue-500/20 e-ink:border-[#111111]", dot: "bg-blue-500 e-ink:bg-[#111111]" },
  advanced: { bg: "bg-amber-500/10 e-ink:!bg-[#eeebe3]", text: "text-amber-700 dark:text-amber-400 e-ink:!text-[#111111]", border: "border-amber-500/20 e-ink:!border-[#111111]", dot: "bg-amber-500 e-ink:!bg-[#111111]" },
  architect: { bg: "bg-purple-500/10 e-ink:bg-[#eeebe3]", text: "text-purple-700 dark:text-purple-400 e-ink:text-[#111111]", border: "border-purple-500/20 e-ink:border-[#111111]", dot: "bg-purple-500 e-ink:bg-[#111111]" },
};

type FrameworkKey = "all" | "pandas" | "polars" | "pyspark" | "delta" | "pure_python";

function detectFramework(item: CodeSheetItem): "pandas" | "polars" | "pyspark" | "delta" | "pure_python" {
  const text = `${item.title} ${item.category} ${item.description || ""} ${item.code || ""}`.toLowerCase();
  if (text.includes("polars") || text.includes("pl.")) return "polars";
  if (text.includes("pyspark") || text.includes("spark.") || text.includes("sparkcontext")) return "pyspark";
  if (text.includes("delta") || text.includes("deltalake")) return "delta";
  if (text.includes("pandas") || text.includes("pd.")) return "pandas";
  return "pure_python";
}

const FRAMEWORKS: { id: FrameworkKey; label: string; topicKey?: string; badgeColor: string }[] = [
  { id: "all", label: "All Stacks", badgeColor: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]" },
  { id: "polars", label: "Polars (Rust Engine)", topicKey: "polars", badgeColor: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]" },
  { id: "pyspark", label: "PySpark & Connect", topicKey: "spark", badgeColor: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]" },
  { id: "delta", label: "Delta-RS / Lakehouse", topicKey: "datalake", badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]" },
  { id: "pandas", label: "Pandas 2.0 / Arrow", topicKey: "pandas", badgeColor: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]" },
  { id: "pure_python", label: "Pure Python / AsyncIO", topicKey: "python", badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]" },
];

const _PYTHON_LEVELS: { id: CodeLevel | "all"; label: string; desc: string }[] = [
  { id: "all", label: "All Levels", desc: "Foundations to Enterprise Architect" },
  { id: "architect", label: "Architect", desc: "Zero-copy, lock-free, distributed engines" },
  { id: "advanced", label: "Advanced", desc: "Streaming, out-of-core, concurrency" },
  { id: "intermediate", label: "Intermediate", desc: "Vectorized processing & Lakehouse" },
  { id: "beginner", label: "Beginner", desc: "Foundations & essential data structures" },
];

type ArchHubTab = "scenarios" | "diagrams" | "python" | "polyglot" | "distributed";

// Sub-component: Runbook Card for Python Runbooks
const RunbookCard = React.memo(function RunbookCard({
  item,
  isExpanded,
  onToggle,
  onCopy,
  onBookmark,
  onShare,
  copied,
  bookmarked,
}: {
  item: CodeSheetItem;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  onCopy: (code: string, id: string, e: React.MouseEvent) => void;
  onBookmark: (id: string, e: React.MouseEvent) => void;
  onShare: (id: string, e: React.MouseEvent) => void;
  copied: boolean;
  bookmarked: boolean;
}) {
  const fw = detectFramework(item);
  const fwMeta = FRAMEWORKS.find((f) => f.id === fw) || FRAMEWORKS[0];
  const lvlMeta = levelBadges[item.level] || levelBadges.intermediate;

  const notesList = useMemo(() => {
    if (Array.isArray(item.notes)) return item.notes;
    if (typeof item.notes === "string") return [item.notes];
    return [];
  }, [item.notes]);

  return (
    <div
      id={`python-${item.id}`}
      className={cn(
        "mineral-card transition-all duration-200 overflow-hidden scroll-mt-20",
        isExpanded
          ? "border-emerald-500/50 ring-1 ring-emerald-500/20"
          : "hover:border-[var(--border-hover)]"
      )}
    >
      <div
        onClick={() => onToggle(item.id)}
        className="p-3 sm:p-3.5 cursor-pointer select-none space-y-1.5"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] tracking-wider uppercase px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 e-ink:bg-[#eeebe3] e-ink:border-[#111111]">
                {item.category}
              </span>
              <span
                className={cn(
                  "text-[11px] font-semibold px-2 py-0.5 rounded-md border flex items-center gap-1",
                  lvlMeta.bg,
                  lvlMeta.text,
                  lvlMeta.border
                )}
              >
                <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", lvlMeta.dot)} />
                <span className="capitalize">{item.level}</span>
              </span>
              <span
                className={cn(
                  "text-[11px] font-semibold px-2 py-0.5 rounded-md border flex items-center gap-1",
                  fwMeta.badgeColor
                )}
              >
                {fwMeta.topicKey ? <TopicIcon topic={fwMeta.topicKey} size={11} /> : <Sparkles size={11} />}
                <span>{fwMeta.label}</span>
              </span>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)] tracking-tight break-words pt-0.5 leading-snug">
              {item.title}
            </h3>
          </div>

          <div className="flex items-center gap-1 shrink-0 pt-0.5">
            <button
              onClick={(e) => onShare(item.id, e)}
              className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors"
              title="Copy direct link to this runbook"
              aria-label="Copy direct link"
            >
              <Share2 size={14} />
            </button>
            <button
              onClick={(e) => onBookmark(item.id, e)}
              className={cn(
                "p-1.5 rounded-lg transition-colors",
                bookmarked
                  ? "text-amber-400 bg-amber-400/10"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
              )}
              title={bookmarked ? "Remove Bookmark" : "Save Bookmark"}
              aria-label={bookmarked ? "Remove Bookmark" : "Save Bookmark"}
            >
              {bookmarked ? <BookmarkCheck size={14} className="text-amber-400" /> : <Bookmark size={14} />}
            </button>
            <button
              onClick={(e) => onCopy(item.code, item.id, e)}
              className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors"
              title="Copy Code"
              aria-label="Copy Code"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            </button>
            <div className="p-2 text-[var(--muted-foreground)]">
              <ChevronDown
                size={18}
                className={cn(
                  "transform transition-transform duration-300",
                  isExpanded ? "rotate-180 text-emerald-400" : "rotate-0"
                )}
              />
            </div>
          </div>
        </div>

        {!isExpanded && (
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
            {item.description}
          </p>
        )}
      </div>

      <SmoothAccordion isOpen={isExpanded} innerClassName="px-3.5 py-3 sm:px-4 sm:py-3.5 space-y-3 text-xs sm:text-sm bg-[var(--surface-2)]/30">
        <div className="space-y-1">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--foreground)] opacity-90 flex items-center gap-1.5">
            <BookOpen size={13} className="text-emerald-400" /> Architecture Overview
          </h4>
          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span className="font-mono text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] text-[11px]">
              {item.title.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 42)}.py
            </span>
            <span className="text-[11px] uppercase font-semibold text-[var(--muted-foreground)]">Python 3.11+ / Data Platform</span>
          </div>
          <CodeBlock
            code={item.code}
            language="python"
            filename={`${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 36)}.py`}
            showLineNumbers
          />
        </div>

        {notesList.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 e-ink:text-[#111111] flex items-center gap-1.5">
              <Sparkles size={13} /> Production Tuning &amp; Gotchas
            </h4>
            <ul className="space-y-1">
              {notesList.map((note, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-xs text-[var(--muted-foreground)]">
                  <CheckCircle2 size={13} className="text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] mt-0.5 shrink-0" />
                  <span className="leading-snug text-[var(--foreground)]">{note}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {item.use_case && (
          <div className="pt-2 border-t border-[var(--border)]">
            <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 e-ink:bg-[#eeebe3] e-ink:border-[#111111] text-xs space-y-1">
              <div className="font-bold text-purple-700 dark:text-purple-300 e-ink:text-[#111111] flex items-center gap-1.5 text-[11px]">
                <Target size={13} className="text-purple-700 dark:text-purple-400 e-ink:text-[#111111] shrink-0" />
                <span>Enterprise Scenario:</span>
              </div>
              <p className="text-[var(--foreground)] e-ink:text-[#111111] leading-relaxed text-xs">{item.use_case}</p>
            </div>
          </div>
        )}
      </SmoothAccordion>
    </div>
  );
});

// Sub-component: Polyglot Card
function PolyglotCard({
  item,
  copiedKey,
  onCopySnippet,
}: {
  item: ModernCodeMatrix;
  copiedKey: string | null;
  onCopySnippet: (code: string, key: string) => void;
}) {
  const [activeEngine, setActiveEngine] = useState<"side_by_side" | "python" | "pyspark" | "duckdb" | "sparksql" | "snowflake">("side_by_side");

  return (
    <div className="mineral-card p-3.5 sm:p-4 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 e-ink:bg-[#eeebe3] e-ink:border-[#111111] text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] mb-1">
            <Sparkles size={12} />
            <span>Cross-Engine Translation</span>
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)]">{item.topic}</h3>
        </div>

        <div className="mineral-well flex flex-wrap items-center gap-1 p-1 rounded-xl self-start sm:self-auto max-w-full">
          {[
            { id: "side_by_side", label: "Side-by-Side" },
            { id: "python", label: "Python (Polars)" },
            { id: "pyspark", label: "PySpark" },
            { id: "duckdb", label: "DuckDB" },
            { id: "sparksql", label: "Spark SQL" },
            { id: "snowflake", label: "Snowflake" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveEngine(tab.id as typeof activeEngine)}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer",
                activeEngine === tab.id
                  ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeEngine === "side_by_side" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <TopicIcon topic="python" size={13} />
                <span>Python (Polars/Pandas)</span>
              </span>
              <button
                onClick={() => onCopySnippet(item.python, `${item.topic}-python`)}
                className="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1"
              >
                {copiedKey === `${item.topic}-python` ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>Copy</span>
              </button>
            </div>
            <CodeBlock code={item.python} language="python" filename="python_polars.py" showLineNumbers={false} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-orange-400 flex items-center gap-1.5">
                <TopicIcon topic="spark" size={13} />
                <span>PySpark</span>
              </span>
              <button
                onClick={() => onCopySnippet(item.pyspark, `${item.topic}-pyspark`)}
                className="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1"
              >
                {copiedKey === `${item.topic}-pyspark` ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>Copy</span>
              </button>
            </div>
            <CodeBlock code={item.pyspark} language="python" filename="pyspark_job.py" showLineNumbers={false} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Database size={13} className="text-amber-400" />
                <span>DuckDB</span>
              </span>
              <button
                onClick={() => onCopySnippet(item.duckdb, `${item.topic}-duckdb`)}
                className="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1"
              >
                {copiedKey === `${item.topic}-duckdb` ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>Copy</span>
              </button>
            </div>
            <CodeBlock code={item.duckdb} language="sql" filename="duckdb_query.sql" showLineNumbers={false} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                <TopicIcon topic="spark" size={13} />
                <span>Spark SQL</span>
              </span>
              <button
                onClick={() => onCopySnippet(item.sparksql, `${item.topic}-sparksql`)}
                className="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1"
              >
                {copiedKey === `${item.topic}-sparksql` ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>Copy</span>
              </button>
            </div>
            <CodeBlock code={item.sparksql} language="sql" filename="spark_query.sql" showLineNumbers={false} />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                <TopicIcon topic="snowflake" size={13} />
                <span>Snowflake SQL</span>
              </span>
              <button
                onClick={() => onCopySnippet(item.snowflake, `${item.topic}-snowflake`)}
                className="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1"
              >
                {copiedKey === `${item.topic}-snowflake` ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>Copy</span>
              </button>
            </div>
            <CodeBlock code={item.snowflake} language="sql" filename="snowflake.sql" showLineNumbers={false} />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[var(--foreground)] uppercase tracking-wider">
              {activeEngine} Implementation
            </span>
            <button
              onClick={() => onCopySnippet((item as any)[activeEngine], `${item.topic}-${activeEngine}`)}
              className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1"
            >
              {copiedKey === `${item.topic}-${activeEngine}` ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              <span>Copy Snippet</span>
            </button>
          </div>
          <CodeBlock
            code={(item as any)[activeEngine]}
            language={activeEngine === "python" || activeEngine === "pyspark" ? "python" : "sql"}
            filename={`${item.topic.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_${activeEngine}`}
            showLineNumbers
          />
        </div>
      )}
    </div>
  );
}

export interface ArchitectureClientProps {
  initialArchitecture: ArchitectureQuestion[];
  initialPython: CodeSheetItem[];
  initialMatrix: ModernCodeMatrix[];
  initialModernStack: ModernStackQuestion[];
  totalCount?: number;
}

function ArchitectureHubContent(props: ArchitectureClientProps) {
  const {
    initialArchitecture,
    initialPython: pythonData,
    initialMatrix: modernCodeMatrix,
    initialModernStack: modernStackDb,
    totalCount: serverTotalCount,
  } = props;

  const [architectureData, setArchitectureData] = useState<ArchitectureQuestion[]>(initialArchitecture);
  const totalScenariosCount = Math.max(serverTotalCount || 0, architectureData.length);

  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  // Active Tab state: 'scenarios' | 'diagrams' | 'python' | 'polyglot' | 'distributed'
  const [activeTab, setActiveTab] = useState<ArchHubTab>(() => resolveInitialArchTab(searchParams));

  // Scenarios filter states
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedKeyword, setSelectedKeyword] = useState<string>("ALL");
  const [selectedKeywordGroup, setSelectedKeywordGroup] = useState<ArchKeywordGroup>("ALL");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [isReadAllMode, setIsReadAllMode] = useState(false);
  const [collapsedInReadMode, setCollapsedInReadMode] = useState<Set<string>>(new Set());
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const initialBatch = 25;
  const [visibleCount, setVisibleCount] = useState(initialBatch);
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [statusAnnouncement, setStatusAnnouncement] = useState("");

  // Python Runbook filter states
  const [pySearch, setPySearch] = useState("");
  const deferredPySearch = useDeferredValue(pySearch);
  const [selectedPyLevel, setSelectedPyLevel] = useState<CodeLevel | "all">("all");
  const [selectedPyDomain, setSelectedPyDomain] = useState<string>("all");
  const [selectedPyFramework, setSelectedPyFramework] = useState<FrameworkKey>("all");
  const [showPyBookmarksOnly, setShowPyBookmarksOnly] = useState(false);
  const [pyBookmarks, setPyBookmarks] = useState<string[]>([]);
  const [pyExpandedIds, setPyExpandedIds] = useState<Set<string>>(new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [pyPage, setPyPage] = useState(1);
  const pyPageSize = 15;

  const handleShuffle = useCallback(() => {
    setIsShuffled(true);
    setShuffleSeed((s) => s + 1);
    setVisibleCount(initialBatch);
    setPyPage(1);
    setStatusAnnouncement("Shuffled architecture cards. Order randomized.");
    toast.success("Shuffled architecture cards");
  }, [initialBatch]);

  const handleResetOrder = useCallback(() => {
    setIsShuffled(false);
    setVisibleCount(initialBatch);
    setPyPage(1);
    setStatusAnnouncement("Reset architecture cards to default order.");
    toast.info("Reset to default order");
  }, [initialBatch]);

  const scrollTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const copyTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Sync bookmarks from unified localStorage store (MDE-24)
  useEffect(() => {
    try {
      import("@/lib/bookmarks").then(({ loadUnifiedBookmarks }) => {
        const unified = loadUnifiedBookmarks();
        setBookmarks(unified);
        setPyBookmarks(unified);
      });
    } catch {}
  }, []);

  // Progressive background loading of remaining scenarios from R2 shards with retry (MDE-05, MDE-62)
  useEffect(() => {
    let isCancelled = false;

    async function loadMoreScenarios() {
      if (architectureData.length >= (serverTotalCount || 3000)) return;

      try {
        const { fetchArtifactManifest, jsonFetcher, getArtifactUrl } = await import("@/lib/artifact-client");
        const manifest = await fetchArtifactManifest();
        const shards = manifest?.collections?.scenarios?.shards || [];
        if (shards.length === 0) return;

        const existingIds = new Set(initialArchitecture.map((a) => a.id));
        const accumulated: ArchitectureQuestion[] = [...initialArchitecture];
        const failedShards: typeof shards = [];

        const normalizeNiche = (val: unknown, fallback: string): string => {
          if (typeof val === "string") return val;
          if (val && typeof val === "object") {
            return Object.values(val as Record<string, unknown>).filter(Boolean).join(" / ");
          }
          return fallback;
        };

        const appendItems = (items: any[]) => {
          for (const item of items) {
            if (item && item.id && !existingIds.has(item.id)) {
              existingIds.add(item.id);
              const cat = typeof item.category === "string" ? item.category : "General Architecture";
              accumulated.push({
                id: item.id,
                source: typeof item.source === "string" ? item.source : "Architecture Hub",
                category: cat,
                niche: normalizeNiche(item.niche, cat),
                difficulty: item.difficulty || "ARCHITECT",
                question: String(item.question || item.title || item.problemStatement || ""),
                answer: String(item.answer || item.architectureSolution || ""),
                sources: Array.isArray(item.sources) ? item.sources : [],
              });
            }
          }
        };

        // Fetch in batches of 4 concurrent shards
        for (let i = 0; i < shards.length; i += 4) {
          if (isCancelled) return;
          const chunk = shards.slice(i, i + 4);
          const results = await Promise.all(
            chunk.map(async (shardMeta) => {
              try {
                const cacheKey = `scenarios:${shardMeta.index}:${shardMeta.hash || shardMeta.key}`;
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
            setArchitectureData([...accumulated]);
          }
        }

        // Retry any failed shards once (MDE-05)
        if (failedShards.length > 0 && !isCancelled) {
          let stillFailed = 0;
          const retries = await Promise.all(
            failedShards.map(async (shardMeta) => {
              try {
                const cacheKey = `scenarios:${shardMeta.index}:${shardMeta.hash || shardMeta.key}`;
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
            setArchitectureData([...accumulated]);
            if (stillFailed > 0) {
              toast.error(`Loaded ${accumulated.length.toLocaleString()} scenarios (${stillFailed} shard(s) unavailable).`);
            }
          }
        }
      } catch (err) {
        console.warn("Could not background load scenario shards:", err);
      }
    }

    if (typeof window !== "undefined") {
      if ("requestIdleCallback" in window) {
        (window as any).requestIdleCallback(() => loadMoreScenarios(), { timeout: 1500 });
      } else {
        setTimeout(loadMoreScenarios, 300);
      }
    }

    return () => {
      isCancelled = true;
    };
  }, [serverTotalCount, initialArchitecture, architectureData.length]);

  const syncFromParams = useCallback((params: URLSearchParams) => {
    const qTab = params.get("tab");
    const cardParam = params.get("card") || params.get("id") || params.get("diagram");
    const qParam = params.get("q") || params.get("search") || params.get("scenario");
    const catParam = params.get("category");
    const diffParam = params.get("difficulty");
    const levelParam = params.get("level");
    const kwParam = params.get("keyword") || params.get("kw");

    setActiveTab(resolveInitialArchTab(params));
    setSearchQuery(qParam ?? "");
    setPySearch(qParam ?? "");
    setSelectedCategory(catParam || "ALL");
    setSelectedDifficulty(diffParam || "ALL");
    setSelectedKeyword(kwParam || "ALL");
    if (levelParam && ["all", "beginner", "intermediate", "advanced", "architect"].includes(levelParam)) {
      setSelectedPyLevel(levelParam as CodeLevel);
    } else {
      setSelectedPyLevel("all");
    }

    if (cardParam) {
      const isDiagram = qTab?.toLowerCase() === "diagrams" || architectureDiagrams.some((d) => d.id === cardParam);
      if (isDiagram) {
        setActiveTab("diagrams");
      } else if (cardParam.startsWith("py-") || cardParam.startsWith("python-")) {
        setActiveTab("python");
        const cleanId = cardParam.replace(/^python-/, "");
        setPyExpandedIds((prev) => new Set([...prev, cleanId]));
        if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = setTimeout(() => {
          const el = document.getElementById(`python-${cleanId}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }, 350);
      } else {
        // Preserve real IDs that legitimately start with "arch-" while also matching stripped aliases (MDE-10)
        const strippedId = cardParam.replace(/^arch-/, "");
        setExpandedIds((prev) => new Set([...prev, cardParam, strippedId]));
        if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = setTimeout(() => {
          const el =
            document.getElementById(`arch-${cardParam}`) ||
            document.getElementById(`arch-${strippedId}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }, 350);
      }
    }
  }, []);

  // Sync URL parameters reactively on searchParams change & browser Back/Forward
  useEffect(() => {
    syncFromParams(new URLSearchParams(searchKey));
    return () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, [searchKey, syncFromParams]);

  usePopstateSync(
    useCallback(() => {
      syncFromParams(new URLSearchParams(window.location.search));
    }, [syncFromParams])
  );

  // Update URL helper
  const updateUrlParam = useCallback((key: string, value: string | null) => {
    pushUrlQuery((params) => {
      if (value && value !== "ALL" && value !== "all") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
  }, []);

  const handleTabChange = useCallback((tab: ArchHubTab) => {
    setActiveTab(tab);
    pushUrlQuery((params) => {
      if (tab === "scenarios") {
        params.delete("tab");
      } else {
        params.set("tab", tab);
      }
      if (tab !== "diagrams") {
        params.delete("diagram");
      }
    });
  }, []);

  // Distinct categories for System Scenarios (include architectureData so background shards update categories - MDE-09)
  const _categories = useMemo(() => {
    const set = new Set<string>();
    architectureData.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ["ALL", ...Array.from(set).sort()];
  }, [architectureData]);

  // Distinct domains for Python Runbooks
  const _pyDomains = useMemo(() => {
    const set = new Set<string>();
    pythonData.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ["all", ...Array.from(set).sort()];
  }, [pythonData]);

  // Filtered System Scenarios (include architectureData & guard niche type - MDE-09, MDE-62)
  const filteredItems = useMemo(() => {
    return architectureData.filter((item) => {
      const nicheStr = typeof item.niche === "string" ? item.niche : "";
      const categoryStr = typeof item.category === "string" ? item.category : "";
      const questionStr = typeof item.question === "string" ? item.question : "";
      const answerStr = typeof item.answer === "string" ? item.answer : "";

      if (selectedDifficulty !== "ALL" && item.difficulty !== selectedDifficulty) {
        return false;
      }
      if (selectedCategory !== "ALL" && categoryStr !== selectedCategory) {
        return false;
      }
      if (selectedKeyword !== "ALL") {
        const kwObj = ARCH_KEYWORDS.find((k) => k.id === selectedKeyword);
        if (kwObj) {
          const q = kwObj.query.toLowerCase();
          const inQuestion = questionStr.toLowerCase().includes(q);
          const inAnswer = answerStr.toLowerCase().includes(q);
          const inCategory = categoryStr.toLowerCase().includes(q);
          const inNiche = nicheStr.toLowerCase().includes(q);
          if (!inQuestion && !inAnswer && !inCategory && !inNiche) {
            return false;
          }
        }
      }
      if (deferredSearch.trim()) {
        const q = deferredSearch.toLowerCase().trim();
        const tokens = q
          .split(/\s+/)
          .map((t) => t.replace(/[^\w-]/g, ""))
          .filter((t) => t.length > 2 && !["and", "the", "for", "with", "from", "into"].includes(t));
        const inQuestion = questionStr.toLowerCase().includes(q);
        const inAnswer = answerStr.toLowerCase().includes(q);
        const inCategory = categoryStr.toLowerCase().includes(q);
        const inNiche = nicheStr.toLowerCase().includes(q);
        if (inQuestion || inAnswer || inCategory || inNiche) return true;
        const combined = `${questionStr} ${answerStr} ${categoryStr} ${nicheStr}`.toLowerCase();
        if (tokens.length > 0 && tokens.every((t) => combined.includes(t))) return true;
        if (tokens.length >= 2 && tokens.filter((t) => combined.includes(t)).length >= Math.ceil(tokens.length * 0.6)) return true;
        return false;
      }
      return true;
    });
  }, [architectureData, deferredSearch, selectedDifficulty, selectedCategory, selectedKeyword]);

  const displayedFilteredItems = useMemo(() => {
    if (!isShuffled || filteredItems.length <= 1) return filteredItems;
    return fisherYatesShuffle(filteredItems, createSeededRandom(shuffleSeed));
  }, [filteredItems, isShuffled, shuffleSeed]);

  // Resolve deep-linked card BEFORE pagination so items beyond initial batch render and scroll (MDE-10)
  const deepLinkCardParam = searchParams.get("card") || searchParams.get("id");
  useEffect(() => {
    if (!deepLinkCardParam || activeTab !== "scenarios") return;
    const stripped = deepLinkCardParam.replace(/^arch-/, "");
    const idx = displayedFilteredItems.findIndex(
      (item) => item.id === deepLinkCardParam || item.id === stripped
    );
    if (idx !== -1) {
      const targetId = displayedFilteredItems[idx].id;
      if (idx >= visibleCount) {
        setVisibleCount(Math.min(displayedFilteredItems.length, idx + 5));
      }
      setExpandedIds((prev) => (prev.has(targetId) ? prev : new Set([...prev, targetId])));
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(() => {
        const el = document.getElementById(`arch-${targetId}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 180);
    }
  }, [deepLinkCardParam, activeTab, displayedFilteredItems, visibleCount]);

  // Keep a bounded window even in Read All mode to prevent mounting 3,300+ answer trees at once (MDE-06)
  const paginatedItems = useMemo(() => {
    const bound = isReadAllMode ? Math.max(visibleCount, 60) : visibleCount;
    return displayedFilteredItems.slice(0, bound);
  }, [displayedFilteredItems, visibleCount, isReadAllMode]);

  // Filtered Python Runbooks
  const filteredRunbooks = useMemo(() => {
    return pythonData.filter((item) => {
      if (selectedPyLevel !== "all" && item.level !== selectedPyLevel) return false;
      if (selectedPyDomain !== "all" && item.category !== selectedPyDomain) return false;
      if (selectedPyFramework !== "all") {
        const detected = detectFramework(item);
        if (detected !== selectedPyFramework) return false;
      }
      if (showPyBookmarksOnly && !pyBookmarks.includes(item.id)) return false;

      if (deferredPySearch.trim()) {
        const q = deferredPySearch.toLowerCase();
        const inTitle = item.title.toLowerCase().includes(q);
        const inDesc = item.description?.toLowerCase().includes(q) ?? false;
        const inCode = item.code?.toLowerCase().includes(q) ?? false;
        const inCat = item.category?.toLowerCase().includes(q) ?? false;
        const inUseCase = item.use_case?.toLowerCase().includes(q) ?? false;
        const notesArr = Array.isArray(item.notes) ? item.notes : typeof item.notes === "string" ? [item.notes] : [];
        const inNotes = notesArr.some((n) => n.toLowerCase().includes(q));
        return inTitle || inDesc || inCode || inCat || inUseCase || inNotes;
      }
      return true;
    });
  }, [pythonData, deferredPySearch, selectedPyLevel, selectedPyDomain, selectedPyFramework, showPyBookmarksOnly, pyBookmarks]);

  const displayedFilteredRunbooks = useMemo(() => {
    if (!isShuffled || filteredRunbooks.length <= 1) return filteredRunbooks;
    return fisherYatesShuffle(filteredRunbooks, createSeededRandom(shuffleSeed + 1337));
  }, [filteredRunbooks, isShuffled, shuffleSeed]);

  const totalPyPages = Math.ceil(displayedFilteredRunbooks.length / pyPageSize) || 1;
  const paginatedRunbooks = useMemo(() => {
    const start = (pyPage - 1) * pyPageSize;
    return displayedFilteredRunbooks.slice(start, start + pyPageSize);
  }, [displayedFilteredRunbooks, pyPage]);

  // Distributed Python scenarios from modernStackDb
  const modernStackWithPy = useMemo(() => {
    return modernStackDb.filter((q) => Boolean(q.py_code));
  }, [modernStackDb]);

  // Handlers for System Scenarios & Read All Mode
  const handleExpandAllScenarios = useCallback(() => {
    setIsReadAllMode(true);
    setCollapsedInReadMode(new Set());
    setVisibleCount(filteredItems.length);
    setExpandedIds(new Set(filteredItems.map((i) => i.id)));
    toast.success(`Read All Mode: All ${filteredItems.length.toLocaleString()} architecture scenarios expanded`);
  }, [filteredItems]);

  const handleCollapseAllScenarios = useCallback(() => {
    setIsReadAllMode(false);
    setExpandedIds(new Set());
    setCollapsedInReadMode(new Set());
    toast.info("Collapsed all architecture scenarios");
  }, []);

  const toggleReadAllScenarios = useCallback(() => {
    if (!isReadAllMode) {
      handleExpandAllScenarios();
    } else {
      handleCollapseAllScenarios();
    }
  }, [isReadAllMode, handleExpandAllScenarios, handleCollapseAllScenarios]);

  const handleExpandAllRunbooks = useCallback(() => {
    setPyExpandedIds(new Set(filteredRunbooks.map((r) => r.id)));
    toast.success(`Expanded all ${filteredRunbooks.length.toLocaleString()} Python runbooks`);
  }, [filteredRunbooks]);

  const handleCollapseAllRunbooks = useCallback(() => {
    setPyExpandedIds(new Set());
    toast.info("Collapsed all Python runbooks");
  }, []);

  const toggleExpand = (id: string) => {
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
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
          const item = architectureData.find((a) => a.id === id);
          if (item) {
            recordLastTopic({
              title: item.question.slice(0, 60),
              href: `/architecture?card=${id}`,
              category: item.category || "Architecture",
            });
          }
        }
        return next;
      });
    }
  };

  // Global keyboard shortcut: Shift + E to toggle Read All mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }
      if (e.shiftKey && (e.key === "E" || e.key === "e")) {
        e.preventDefault();
        if (activeTab === "scenarios") {
          toggleReadAllScenarios();
        } else if (activeTab === "python") {
          if (pyExpandedIds.size > 0) {
            handleCollapseAllRunbooks();
          } else {
            handleExpandAllRunbooks();
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, toggleReadAllScenarios, pyExpandedIds, handleCollapseAllRunbooks, handleExpandAllRunbooks]);

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id];
      try {
        localStorage.setItem("fabric_arch_bookmarks_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const copyScenario = (item: ArchitectureQuestion, e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `${item.question}\n\n${item.answer}`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    toast.success("Scenario copied to clipboard");
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedId(null), 2000);
  };

  // Handlers for Python Runbooks
  const togglePyExpand = (id: string) => {
    setPyExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        const item = pythonData.find((p) => p.id === id);
        if (item) {
          recordLastTopic({
            title: item.title.slice(0, 60),
            href: `/architecture?tab=python&card=python-${id}`,
            category: item.category || "Python Architecture",
          });
        }
      }
      return next;
    });
  };

  const togglePyBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPyBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id];
      try {
        localStorage.setItem("fabric_python_bookmarks_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const copyCode = (code: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedKey(id);
    toast.success("Python code copied to clipboard!");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const copyPolyglotSnippet = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    toast.success("Snippet copied to clipboard!");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const shareCardLink = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("tab", "python");
    url.searchParams.set("card", `python-${id}`);
    navigator.clipboard.writeText(url.toString());
    toast.success("Direct link to runbook copied!");
  };

  const hasActiveScenarioFilters =
    selectedCategory !== "ALL" ||
    selectedDifficulty !== "ALL" ||
    selectedKeyword !== "ALL" ||
    searchQuery.trim().length > 0;

  const handleResetScenarioFilters = useCallback(() => {
    setSelectedCategory("ALL");
    setSelectedDifficulty("ALL");
    setSelectedKeyword("ALL");
    setSelectedKeywordGroup("ALL");
    setSearchQuery("");
    setIsShuffled(false);
    setVisibleCount(initialBatch);
    updateUrlParam("category", "ALL");
    updateUrlParam("difficulty", "ALL");
    updateUrlParam("keyword", "ALL");
    toast.info("Reset all scenario filters");
  }, [initialBatch, updateUrlParam]);

  const handleKeywordChange = useCallback(
    (kwId: string) => {
      setSelectedKeyword(kwId);
      setVisibleCount(initialBatch);
      updateUrlParam("keyword", kwId);
    },
    [initialBatch, updateUrlParam]
  );

  const hasActivePyFilters =
    selectedPyFramework !== "all" ||
    selectedPyDomain !== "all" ||
    selectedPyLevel !== "all" ||
    showPyBookmarksOnly ||
    pySearch.trim().length > 0;

  const handleResetPyFilters = useCallback(() => {
    setSelectedPyFramework("all");
    setSelectedPyDomain("all");
    setSelectedPyLevel("all");
    setShowPyBookmarksOnly(false);
    setPySearch("");
    setPyPage(1);
    toast.info("Reset all runbook filters");
  }, []);

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-2 sm:px-4 2xl:px-6 space-y-4 pb-16 animate-in fade-in duration-300 min-w-0">
      {/* 1. FOCUSED ARCHITECTURE TABS + CANONICAL CROSS-LINKS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="mineral-well flex flex-wrap items-center gap-1 p-1 rounded-xl max-w-full">
          {[
            { id: "scenarios", label: "System Scenarios", count: totalScenariosCount, iconComponent: Layers, iconColor: "text-purple-600 dark:text-purple-400" },
            { id: "distributed", label: "Distributed Systems", count: modernStackWithPy.length, iconComponent: Terminal, iconColor: "text-blue-600 dark:text-blue-400" },
          ].map((tab) => {
            const TabIcon = tab.iconComponent;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id as ArchHubTab)}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 cursor-pointer",
                  activeTab === tab.id
                    ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                <TabIcon size={13} className={activeTab === tab.id ? "text-white" : tab.iconColor} />
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "text-[11px] px-1.5 py-0.2 rounded-full font-bold",
                    activeTab === tab.id
                      ? "bg-white/20 text-white e-ink:bg-white e-ink:text-[#111111]"
                      : "bg-[var(--surface-3)] text-[var(--muted-foreground)] e-ink:bg-white e-ink:text-[#111111]"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <Link prefetch={false}
            href="/whiteboards"
            className="mineral-well inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-[var(--surface-3)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles size={12} className="text-purple-600 dark:text-purple-400 e-ink:text-[#111111]" />
            <span>Whiteboard Blueprints ({architectureDiagrams.length})</span>
            <ArrowRight size={11} />
          </Link>
          <Link prefetch={false}
            href="/code-practice?tab=runbooks"
            className="mineral-well inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-[var(--surface-3)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0"
          >
            <Code2 size={12} className="text-cyan-600 dark:text-cyan-500 e-ink:text-[#111111]" />
            <span>Python Runbooks &amp; Matrix</span>
            <ArrowRight size={11} />
          </Link>
        </div>
      </div>

      {/* 2. MARBLE HERO HEADER BANNER */}
      <header className="mineral-surface relative rounded-2xl p-5 sm:p-6 isolate">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
                <Layers size={11} />
                <span>Architecture Hub</span>
              </span>
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Enterprise Systems Engineering
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)] tracking-tight break-words">
              Enterprise Architecture &amp; Systems Engineering Hub
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] max-w-3xl leading-relaxed break-words">
              End-to-end distributed system blueprints, Lakehouse medallion topologies, high-performance Python runbooks, and cross-engine polyglot translation matrices engineered for high-concurrency production platforms.
            </p>
          </div>
          <div className="mineral-well px-3 py-2 rounded-xl text-xs text-[var(--muted-foreground)] shrink-0 self-start sm:self-auto">
            {activeTab === "scenarios" && (
              <span>Showing <strong className="text-[var(--foreground)]">{paginatedItems.length}</strong> of {filteredItems.length} scenarios</span>
            )}
            {activeTab === "diagrams" && (
              <span>Showing <strong className="text-[var(--foreground)]">{architectureDiagrams.length}</strong> blueprints</span>
            )}
            {activeTab === "python" && (
              <span>Showing <strong className="text-[var(--foreground)]">{filteredRunbooks.length}</strong> of {pythonData.length} runbooks</span>
            )}
            {activeTab === "polyglot" && (
              <span>Showing <strong className="text-[var(--foreground)]">{modernCodeMatrix.length}</strong> matrices</span>
            )}
            {activeTab === "distributed" && (
              <span>Showing <strong className="text-[var(--foreground)]">{modernStackWithPy.length}</strong> architectures</span>
            )}
          </div>
        </div>
      </header>

      {/* ─── UNIFIED SEARCH & MULTI-LEVEL FILTER BOX (ACTIVE PER TAB) ─── */}
      {activeTab === "scenarios" && (
        <div className="space-y-3.5">
          <SystemDesignFlow
            onSelectSearchQuery={(val) => {
              setSearchQuery(val);
              setVisibleCount(initialBatch);
            }}
          />
          <UnifiedSearchFilterBox
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              setVisibleCount(initialBatch);
            }}
          searchPlaceholder={`Search ${totalScenariosCount.toLocaleString()} architecture blueprints (e.g., Vitess, Spanner TrueTime, Little's Law)... (Press / to search)`}
          matchCount={filteredItems.length}
          totalCount={totalScenariosCount}
          countUnit="scenarios"
          themeAccent="purple"
          hasActiveFilters={hasActiveScenarioFilters}
          onResetAll={handleResetScenarioFilters}
          actions={{
            readAll: {
              isActive: isReadAllMode,
              onToggle: toggleReadAllScenarios,
              shortcut: "⇧E",
              count: filteredItems.length,
            },
            shuffle: {
              isShuffled,
              onShuffle: handleShuffle,
              onReset: handleResetOrder,
              label: isShuffled ? "Reshuffle Scenarios" : "Shuffle Scenarios",
              statusAnnouncement,
            },
            expandCollapse: {
              onExpandAll: handleExpandAllScenarios,
              onCollapseAll: handleCollapseAllScenarios,
            },
          }}
          levels={[]}
          activeFilters={[
            ...(isReadAllMode
              ? [
                  {
                    id: "readall",
                    label: `Read All Mode Active (${filteredItems.length.toLocaleString()} Scenarios)`,
                    color: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold",
                    onRemove: handleCollapseAllScenarios,
                  },
                ]
              : []),
            ...(selectedCategory !== "ALL"
              ? [
                  {
                    id: "category",
                    label: `Spec: ${selectedCategory}`,
                    color: "bg-purple-500/10 border-purple-500/30 text-purple-400",
                    onRemove: () => {
                      setSelectedCategory("ALL");
                      setVisibleCount(initialBatch);
                      updateUrlParam("category", "ALL");
                    },
                  },
                ]
              : []),
            ...(selectedKeyword !== "ALL"
              ? [
                  {
                    id: "keyword",
                    label: `Keyword: ${ARCH_KEYWORDS.find((k) => k.id === selectedKeyword)?.label || selectedKeyword}`,
                    color: "bg-purple-500/10 border-purple-500/30 text-purple-400 font-semibold",
                    onRemove: () => {
                      setSelectedKeyword("ALL");
                      setVisibleCount(initialBatch);
                      updateUrlParam("keyword", "ALL");
                    },
                  },
                ]
              : []),
            ...(selectedDifficulty !== "ALL"
              ? [
                  {
                    id: "difficulty",
                    label: `Difficulty: ${selectedDifficulty}`,
                    color: "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]",
                    onRemove: () => {
                      setSelectedDifficulty("ALL");
                      setVisibleCount(initialBatch);
                      updateUrlParam("difficulty", "ALL");
                    },
                  },
                ]
              : []),
            ...(searchQuery.trim().length > 0
              ? [
                  {
                    id: "search",
                    label: `Search: "${searchQuery}"`,
                    color: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111]",
                    onRemove: () => {
                      setSearchQuery("");
                      setVisibleCount(initialBatch);
                    },
                  },
                ]
              : []),
          ]}
        />
        </div>
      )}

      {activeTab === "python" && (
        <UnifiedSearchFilterBox
          searchQuery={pySearch}
          onSearchChange={(val) => {
            setPySearch(val);
            setPyPage(1);
          }}
          searchPlaceholder="Search Python runbooks (e.g., streaming, deltalake, asyncio, tracemalloc)... (Press / to search)"
          matchCount={filteredRunbooks.length}
          totalCount={pythonData.length}
          countUnit="runbooks"
          themeAccent="cyan"
          hasActiveFilters={hasActivePyFilters}
          onResetAll={handleResetPyFilters}
          actions={{
            customActions: (
              <button
                type="button"
                onClick={() => {
                  setShowPyBookmarksOnly(!showPyBookmarksOnly);
                  setPyPage(1);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0",
                  showPyBookmarksOnly
                    ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]"
                    : "bg-[var(--surface-2)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                )}
              >
                {showPyBookmarksOnly ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
                <span>Saved ({pyBookmarks.length})</span>
              </button>
            ),
          }}
          levels={[]}
          activeFilters={[
            ...(selectedPyFramework !== "all"
              ? [
                  {
                    id: "framework",
                    label: `Engine: ${FRAMEWORKS.find((f) => f.id === selectedPyFramework)?.label || selectedPyFramework}`,
                    color: "bg-cyan-500/10 border-cyan-500/30 text-cyan-700 dark:text-cyan-400 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111]",
                    onRemove: () => {
                      setSelectedPyFramework("all");
                      setPyPage(1);
                    },
                  },
                ]
              : []),
            ...(selectedPyLevel !== "all"
              ? [
                  {
                    id: "level",
                    label: `Level: ${selectedPyLevel}`,
                    color: "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]",
                    onRemove: () => {
                      setSelectedPyLevel("all");
                      setPyPage(1);
                      updateUrlParam("level", "all");
                    },
                  },
                ]
              : []),
            ...(showPyBookmarksOnly
              ? [
                  {
                    id: "bookmarks",
                    label: `Bookmarks Only (${pyBookmarks.length})`,
                    color: "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]",
                    onRemove: () => {
                      setShowPyBookmarksOnly(false);
                      setPyPage(1);
                    },
                  },
                ]
              : []),
            ...(pySearch.trim().length > 0
              ? [
                  {
                    id: "search",
                    label: `Search: "${pySearch}"`,
                    color: "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111]",
                    onRemove: () => {
                      setPySearch("");
                      setPyPage(1);
                    },
                  },
                ]
              : []),
          ]}
        />
      )}

      {/* 3. SYSTEM SCENARIOS VIEW */}
      {activeTab === "scenarios" && (
        <div className="space-y-4 animate-in fade-in duration-300">
          {/* Keyword Filters Section (36 Architectural Focus Areas) */}
          <KeywordFilterBar
            selectedKeyword={selectedKeyword}
            onSelectKeyword={handleKeywordChange}
            selectedGroup={selectedKeywordGroup}
            onSelectGroup={setSelectedKeywordGroup}
          />

          {/* Results Meta */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted-foreground)] px-1">
            <div className="flex items-center gap-2.5">
              <span>
                Showing <strong className="text-[var(--foreground)]">{paginatedItems.length}</strong> of{" "}
                <strong className="text-[var(--foreground)]">{filteredItems.length}</strong> scenarios
              </span>
              <ShuffleControl
                isShuffled={isShuffled}
                onShuffle={handleShuffle}
                onReset={handleResetOrder}
                itemLabel="Scenarios"
                count={filteredItems.length}
                statusAnnouncement={statusAnnouncement}
                size="sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleReadAllScenarios}
                className={cn(
                  "inline-flex items-center gap-1 font-semibold transition-colors cursor-pointer",
                  isReadAllMode ? "text-emerald-500 dark:text-emerald-400 font-bold" : "hover:text-[var(--foreground)]"
                )}
                title="Toggle continuous read-all mode (Shift + E)"
              >
                <BookOpen size={13} className={cn(isReadAllMode && "text-emerald-500 dark:text-emerald-400")} />
                <span>{isReadAllMode ? "Exit Read All" : "Read All"}</span>
              </button>
              <span>•</span>
              <button
                onClick={handleExpandAllScenarios}
                className="hover:text-[var(--foreground)] font-medium transition-colors cursor-pointer"
              >
                Expand All
              </button>
              <span>•</span>
              <button
                onClick={handleCollapseAllScenarios}
                className="hover:text-[var(--foreground)] font-medium transition-colors cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Scenarios Stream */}
          {filteredItems.length === 0 ? (
            <div className="mineral-card py-20 text-center p-8">
              <Layers size={40} className="mx-auto text-[var(--muted-foreground)] mb-3 opacity-40" />
              <h3 className="text-base font-semibold text-[var(--foreground)]">No matching scenarios found</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-1 max-w-sm mx-auto">
                Try adjusting your search keywords or switching spec filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("ALL");
                  setSelectedDifficulty("ALL");
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-purple-700 text-white text-xs font-semibold hover:bg-purple-800 transition-colors cursor-pointer e-ink:bg-[#111111] e-ink:text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedItems.map((item) => {
                const isExpanded = isReadAllMode ? !collapsedInReadMode.has(item.id) : expandedIds.has(item.id);
                const isBookmarked = bookmarks.includes(item.id);
                const diffStyle = difficultyColors[item.difficulty] || difficultyColors.ARCHITECT;

                return (
                  <div
                    key={item.id}
                    id={`arch-${item.id}`}
                    className={cn(
                      "mineral-card transition-all duration-200 overflow-hidden scroll-mt-20",
                      isExpanded
                        ? "border-blue-500/40"
                        : "hover:border-[var(--border-hover)]"
                    )}
                  >
                    <div className="p-3 sm:p-3.5 select-none space-y-1">
                      <div className="flex items-start justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleExpand(item.id)}
                          aria-expanded={isExpanded}
                          className="flex-1 min-w-0 text-left space-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 e-ink:text-[#111111] tracking-wide uppercase">
                              {item.category} {typeof item.niche === "string" && item.niche ? `· ${item.niche}` : ""}
                            </span>
                            <span
                              className={cn(
                                "text-[11px] font-semibold px-1.5 py-0.5 rounded border",
                                diffStyle.bg,
                                diffStyle.text,
                                diffStyle.border
                              )}
                            >
                              {item.difficulty}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)] tracking-tight leading-snug break-words">
                            {item.question}
                          </h3>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => toggleBookmark(item.id, e)}
                            className={cn(
                              "p-1.5 rounded-lg transition-colors cursor-pointer",
                              isBookmarked
                                ? "text-amber-700 dark:text-amber-400 bg-amber-500/10 e-ink:!bg-[#111111] e-ink:!text-white"
                                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                            )}
                            aria-label={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
                            title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
                          >
                            {isBookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                          </button>

                          <button
                            type="button"
                            onClick={(e) => copyScenario(item, e)}
                            className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
                            aria-label="Copy Scenario"
                            title="Copy Scenario"
                          >
                            {copiedId === item.id ? (
                              <Check size={14} className="text-green-500 dark:text-green-400" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleExpand(item.id)}
                            aria-expanded={isExpanded}
                            aria-label={isExpanded ? "Collapse scenario solution" : "Expand scenario solution"}
                            className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                          >
                            <ChevronDown
                              size={15}
                              className={cn(
                                "transition-transform duration-200",
                                isExpanded && "rotate-180 text-blue-600 dark:text-blue-400 e-ink:text-[#111111]"
                              )}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    <SmoothAccordion isOpen={isExpanded} innerClassName="px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-1.5 text-xs sm:text-sm bg-[var(--surface-2)]/30">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400 e-ink:text-[#111111] pb-0.5">
                        <Sparkles size={12} className="shrink-0" />
                        <span>Principal Architect Blueprint</span>
                      </div>
                      <div className="pt-0.5">
                        <AnswerRenderer text={item.answer} />
                      </div>
                      <EvidenceSources sources={item.sources} className="pt-2" />
                    </SmoothAccordion>
                  </div>
                );
              })}

              {paginatedItems.length < filteredItems.length && (
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => setVisibleCount((prev) => prev * 2)}
                    className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 e-ink:bg-[#111111] e-ink:text-white"
                  >
                    <span>⚡ Load More (+{Math.min(paginatedItems.length, filteredItems.length - paginatedItems.length).toLocaleString()})</span>
                    <span className="opacity-75 font-normal">· {(filteredItems.length - paginatedItems.length).toLocaleString()} remaining</span>
                  </button>
                  <button
                    onClick={() => setVisibleCount(filteredItems.length)}
                    className="mineral-well px-4 py-3 rounded-2xl hover:bg-[var(--surface-3)] text-[var(--foreground)] text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Load All ({filteredItems.length.toLocaleString()})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3.5. WHITEBOARD ARCHITECTURE DIAGRAMS VIEW */}
      {activeTab === "diagrams" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <ArchitectureDiagramsGallery />
        </div>
      )}

      {/* 4. PYTHON RUNBOOKS VIEW */}
      {activeTab === "python" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Relocated Notice */}
          <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/30 e-ink:bg-[#eeebe3] e-ink:border-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-blue-700 dark:text-blue-400 e-ink:text-[#111111] flex items-center gap-1.5">
                <Terminal size={14} /> Unified into Code Practice Hub
              </div>
              <p className="text-xs text-[var(--muted-foreground)] e-ink:text-[#111111]">
                All production Python runbooks, multi-engine drills, and polyglot code matrices are now unified under one dedicated Code Practice hub.
              </p>
            </div>
            <Link prefetch={false}
              href="/code-practice?tab=runbooks"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold whitespace-nowrap transition-colors shrink-0 shadow-xs e-ink:bg-[#111111] e-ink:text-white"
            >
              <span>Open in Code Practice</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {/* Results Meta */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted-foreground)] px-1">
            <div className="flex items-center gap-3">
              <span>
                Showing <strong className="text-[var(--foreground)]">{paginatedRunbooks.length}</strong> of{" "}
                <strong className="text-[var(--foreground)]">{filteredRunbooks.length}</strong> runbooks
              </span>
              <ShuffleControl
                isShuffled={isShuffled}
                onShuffle={handleShuffle}
                onReset={handleResetOrder}
                itemLabel="Runbooks"
                count={filteredRunbooks.length}
                statusAnnouncement={statusAnnouncement}
                size="sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExpandAllRunbooks}
                className="hover:text-[var(--foreground)] font-medium transition-colors cursor-pointer"
              >
                Expand All
              </button>
              <span>•</span>
              <button
                onClick={handleCollapseAllRunbooks}
                className="hover:text-[var(--foreground)] font-medium transition-colors cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Runbooks Stream */}
          {filteredRunbooks.length === 0 ? (
            <div className="mineral-card py-20 text-center p-8">
              <Code2 size={40} className="mx-auto text-[var(--muted-foreground)] mb-3 opacity-40" />
              <h3 className="text-base font-semibold text-[var(--foreground)]">No matching runbooks found</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-1 max-w-sm mx-auto">
                No runbooks match your selected Level, Domain, Framework, or Search query.
              </p>
              <button
                onClick={() => {
                  setPySearch("");
                  setSelectedPyLevel("all");
                  setSelectedPyDomain("all");
                  setSelectedPyFramework("all");
                  setShowPyBookmarksOnly(false);
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors shadow-sm cursor-pointer e-ink:bg-[#111111] e-ink:text-white"
              >
                Reset All Slicers
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedRunbooks.map((item) => (
                <RunbookCard
                  key={item.id}
                  item={item}
                  isExpanded={pyExpandedIds.has(item.id)}
                  onToggle={togglePyExpand}
                  onCopy={copyCode}
                  onBookmark={togglePyBookmark}
                  onShare={shareCardLink}
                  copied={copiedKey === item.id}
                  bookmarked={pyBookmarks.includes(item.id)}
                />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {filteredRunbooks.length > pyPageSize && (
            <div className="flex justify-center items-center gap-3 pt-4">
              <button
                onClick={() => setPyPage((p) => Math.max(p - 1, 1))}
                disabled={pyPage === 1}
                className={cn(
                  "px-4 py-2 rounded-xl border text-xs font-semibold transition-all whitespace-nowrap shrink-0",
                  pyPage === 1
                    ? "opacity-50 cursor-not-allowed border-[var(--border)] text-[var(--muted-foreground)]"
                    : "mineral-well hover:bg-[var(--surface-3)] text-[var(--foreground)] cursor-pointer"
                )}
              >
                Previous
              </button>
              <div className="flex items-center gap-1 flex-wrap justify-center">
                {Array.from({ length: totalPyPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPyPage(p)}
                    className={cn(
                      "w-8 h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                      pyPage === p
                        ? "bg-emerald-700 text-white shadow-sm e-ink:bg-[#111111] e-ink:text-white"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPyPage((p) => Math.min(p + 1, totalPyPages))}
                disabled={pyPage === totalPyPages}
                className={cn(
                  "px-4 py-2 rounded-xl border text-xs font-semibold transition-all whitespace-nowrap shrink-0",
                  pyPage === totalPyPages
                    ? "opacity-50 cursor-not-allowed border-[var(--border)] text-[var(--muted-foreground)]"
                    : "mineral-well hover:bg-[var(--surface-3)] text-[var(--foreground)] cursor-pointer"
                )}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* 5. POLYGLOT TRANSLATION MATRIX VIEW */}
      {activeTab === "polyglot" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Relocated Notice */}
          <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/30 e-ink:bg-[#eeebe3] e-ink:border-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-purple-700 dark:text-purple-400 e-ink:text-[#111111] flex items-center gap-1.5">
                <Code2 size={14} /> Unified into Code Practice Hub
              </div>
              <p className="text-xs text-[var(--muted-foreground)] e-ink:text-[#111111]">
                The Polyglot Code Translation Matrix is now unified under the single Code Practice hub.
              </p>
            </div>
            <Link prefetch={false}
              href="/code-practice?tab=matrix"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold whitespace-nowrap transition-colors shrink-0 shadow-xs e-ink:bg-[#111111] e-ink:text-white"
            >
              <span>Open in Code Practice</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mineral-surface rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400 e-ink:text-[#111111]">
              <Sparkles size={14} />
              <span>Multi-Engine Code Equivalents</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--foreground)]">
              Cross-Engine Polyglot Translation Matrix
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
              Compare how foundational analytical data operations (Parquet readers, partition pruning, window functions, and MERGE INTO upserts) are implemented across Polars, PySpark, DuckDB, Spark SQL, and Snowflake.
            </p>
          </div>

          <div className="space-y-6">
            {modernCodeMatrix.map((item, idx) => (
              <PolyglotCard
                key={idx}
                item={item}
                copiedKey={copiedKey}
                onCopySnippet={copyPolyglotSnippet}
              />
            ))}
          </div>
        </div>
      )}

      {/* 6. MODERN STACK PYTHON SCENARIOS VIEW */}
      {activeTab === "distributed" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="mineral-surface rounded-2xl p-5 sm:p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400 e-ink:text-[#111111]">
              <Terminal size={14} />
              <span>Production Distributed Scenarios</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--foreground)]">
              Modern Stack Python Solutions &amp; System Scenarios
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
              Real-world distributed systems, Iceberg table formats, and SIMD-vectorized compute engines with complete Python implementations.
            </p>
          </div>

          <div className="space-y-4">
            {modernStackWithPy.map((q) => (
              <div
                key={q.id}
                className="mineral-card p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-blue-700 dark:text-blue-400 e-ink:text-[#111111] uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 e-ink:bg-[#eeebe3] e-ink:border-[#111111]">
                      {q.category}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] font-semibold px-2 py-0.5 rounded-md border e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]",
                        q.difficulty === "HARD"
                          ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border-[#111111]"
                          : q.difficulty === "ARCHITECT"
                          ? "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border-[#111111]"
                          : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] e-ink:!border-[#111111]"
                      )}
                    >
                      {q.difficulty}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-[var(--muted-foreground)]">ID: #{q.id}</span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] leading-snug break-words">
                  {q.question}
                </h3>

                <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed border-l-2 border-blue-500/40 pl-3">
                  {q.answer}
                </p>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] px-1">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] flex items-center gap-1.5">
                      <Code2 size={14} /> Production Python Implementation
                    </span>
                  </div>
                  <CodeBlock code={q.py_code} language="python" filename={`${q.id}_solution.py`} showLineNumbers />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ArchitectureClient(props: ArchitectureClientProps) {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-[var(--muted-foreground)]">
          Loading Enterprise Architecture &amp; Python Hub...
        </div>
      }
    >
      <ArchitectureHubContent {...props} />
    </Suspense>
  );
}
