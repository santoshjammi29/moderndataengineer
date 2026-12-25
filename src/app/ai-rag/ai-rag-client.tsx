"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Printer,
  Search,
  Sparkles,
  Square,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AgenticRagArchitectures } from "@/components/ai-rag/agentic-rag-architectures";
import { GroupedDomainHubSwitcher } from "@/components/topic-hub-client";
import { TOTAL_WHITEBOARDS_COUNT } from "@/data/whiteboards-learning-data";

export interface AiConcept {
  id: string;
  term: string;
  category?: string;
  difficulty?: string;
  definition?: string;
  explanation?: string;
  keyPoints?: string[];
}

const AI_PILLARS = [
  {
    title: "1. Pre-Retrieval Tenant & ACL Filtering",
    detail:
      "Apply tenant ID, RBAC, and document classification filters before vector similarity ranking. A relevance score never grants access rights.",
  },
  {
    title: "2. Vectorless + Hybrid RRF & Reranking",
    detail:
      "Combine BM25 lexical/AST retrieval with dense HNSW vectors via Reciprocal Rank Fusion and cross-encoder reranking for high Recall@K.",
  },
  {
    title: "3. Stateful LangGraph & Deep Agents",
    detail:
      "Model cyclic reflection loops, PostgresSaver checkpoints, and interrupt_before HITL approval gates across planner-executor-critic subgraphs.",
  },
  {
    title: "4. LLM Gateways, Guardrails & Evals",
    detail:
      "Enforce model routing, semantic caching, prompt-injection/PII guardrails, and frozen golden-set CI regression evals before release.",
  },
  {
    title: "5. LangSmith Tracing & Vector Cost Math",
    detail:
      "Attribute token/dollar spend and latency per span while sizing pgvector, Chroma, or Qdrant scalar/binary quantization RAM budgets.",
  },
  {
    title: "6. MLOps: DVC + MLflow + Drift PSI",
    detail:
      "Version feature datasets with DVC, promote @challenger to @champion in MLflow Registry, and trigger retraining when PSI reaches >= 0.20.",
  },
];

const AI_HANDBOOK_GUIDES = [
  {
    kind: "Handbook Track",
    label: "AI, Agentic RAG & MLOps Suite",
    href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/python-fullstack-engineering/docs/ai_rag_mlops",
  },
  {
    kind: "Guide 01",
    label: "LangChain, LangGraph & Deep Agents",
    href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/python-fullstack-engineering/docs/ai_rag_mlops/01_langchain_langgraph_deep_agents.md",
  },
  {
    kind: "Guide 02–04",
    label: "Hybrid RAG, Vector Cost & LLM Gateways",
    href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/python-fullstack-engineering/docs/ai_rag_mlops/02_vectorless_rag_vs_hybrid_search_reranking.md",
  },
  {
    kind: "Guide 05",
    label: "MLflow, DVC & Drift Monitoring (PSI)",
    href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/python-fullstack-engineering/docs/ai_rag_mlops/05_mlops_mlflow_dvc_drift_monitoring.md",
  },
];

const AI_WHITEBOARDS = [
  {
    id: "governed_agentic_rag_pipeline_architecture",
    title: "Governed Agentic RAG Pipeline",
    note: "Metadata filtering, hybrid retrieval, grounding checks, and observability.",
  },
  {
    id: "governed_banking_ai_hitl_architecture",
    title: "Governed Banking AI & HITL",
    note: "Regulatory guardrails, audit trails, and human approval checkpoints.",
  },
  {
    id: "rag_vector_search_data_pipeline",
    title: "RAG Vector Search Data Pipeline",
    note: "Chunking, incremental embedding refresh, and index sync from Delta/CDC.",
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

export function AiRagClient({ items }: { items: AiConcept[] }) {
  const storageKey = "mde-mastery:ai-rag";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);
  const [checkedPillars, setCheckedPillars] = useState<Record<number, boolean>>({});

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setCheckedPillars(JSON.parse(saved) as Record<number, boolean>);
    } catch {
      // ignore storage errors
    }
  }, []);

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

  const masteredCount = AI_PILLARS.filter((_, i) => checkedPillars[i]).length;
  const masteryPct = Math.round((masteredCount / AI_PILLARS.length) * 100);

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
      const hay = [
        c.term,
        c.category,
        c.definition,
        c.explanation,
        ...(c.keyPoints || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, category]);

  return (
    <div className="min-h-screen text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 min-w-0">
        {/* Grouped Domain Hub Switcher */}
        <GroupedDomainHubSwitcher currentHref="/ai-rag" />

        {/* Mineral Hero */}
        <header className="mineral-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-700 text-white font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              AI &amp; Agentic RAG Hub
            </span>
            <span className="mineral-well px-2.5 py-1 rounded-full font-mono text-[var(--muted-foreground)]">
              LangGraph, Hybrid RRF, Vector Cost, Gateways, MLOps
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
                AI, GenAI &amp; Governed Agentic RAG
              </h1>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
                Enterprise data engineering foundations for reliable, auditable AI systems — covering
                LangGraph stateful agents, vectorless vs. hybrid RRF retrieval, vector DB quantization
                math, LLM gateways, and MLflow/DVC drift monitoring across {items.length} curated concepts.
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
                href="/governance"
                className="mineral-well inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium hover:border-[var(--border-hover)] transition-[border-color,background-color] duration-150"
              >
                Governance &amp; Zero Trust
              </Link>
              <a
                href="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/python-fullstack-engineering/docs/ai_rag_mlops"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-700 text-white text-xs font-medium hover:opacity-90 transition-[opacity,background-color] duration-150 e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                Open AI/RAG &amp; MLOps Track
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { label: "AI/RAG Concepts", value: String(items.length) },
              { label: "AI Whiteboards", value: "3" },
              { label: "Handbook Modules", value: "5 Guides + Lab" },
              { label: "Interactive Workbench", value: "5 Tabs" },
            ].map((k) => (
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

        {/* Interactive Agentic RAG & MLOps Workbench */}
        <AgenticRagArchitectures />

        {/* 6 Mastery Pillars */}
        <section aria-labelledby="ai-pillars-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="ai-pillars-heading" className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
              Six Enterprise AI Data Pillars
            </h2>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[var(--muted-foreground)]">
                Mastery: {masteredCount}/{AI_PILLARS.length} ({masteryPct}%)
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
            {AI_PILLARS.map((p, i) => {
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

        {/* Whiteboards */}
        <section aria-labelledby="ai-wb-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="ai-wb-heading" className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
              AI &amp; RAG Architecture Whiteboards
            </h2>
            <Link
              prefetch={false}
              href="/whiteboards"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-link)] hover:underline"
            >
              All {TOTAL_WHITEBOARDS_COUNT} whiteboards <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {AI_WHITEBOARDS.map((w) => (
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

        {/* Handbook AI/RAG/MLOps Resources */}
        <section aria-labelledby="ai-resources-heading" className="space-y-3">
          <h2 id="ai-resources-heading" className="text-base sm:text-lg font-semibold text-[var(--foreground)]">
            Handbook AI, Agentic RAG &amp; MLOps Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {AI_HANDBOOK_GUIDES.map((g) => (
              <a
                key={g.href}
                href={g.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mineral-card p-3.5 flex items-start justify-between gap-2 min-w-0"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
                    {g.kind}
                  </div>
                  <div className="text-xs sm:text-sm font-medium leading-snug text-pretty [overflow-wrap:anywhere]">
                    {g.label}
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0 mt-0.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        {/* Searchable Concepts */}
        <section aria-labelledby="ai-concepts-heading" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <h2 id="ai-concepts-heading" className="text-lg font-bold">
                Curated AI &amp; RAG Concepts ({filtered.length} of {items.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Filtered live from <code className="font-mono">data_concepts.json</code> across RAG, Mosaic AI, Copilot, embeddings, HITL, and AI governance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search AI/RAG concepts..."
                  aria-label="Search AI and RAG concepts"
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
                          <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${difficultyBadge(item.difficulty)}`}>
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
                      {isOpen ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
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
                No AI/RAG concepts match your current filter.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
