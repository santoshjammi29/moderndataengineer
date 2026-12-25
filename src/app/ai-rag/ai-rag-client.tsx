"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import { AgenticRagArchitectures } from "@/components/ai-rag/agentic-rag-architectures";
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
      return "bg-emerald-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    case "intermediate":
    case "l2":
      return "bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    case "advanced":
    case "l3":
      return "bg-amber-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
    default:
      return "bg-slate-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]";
  }
}

export function AiRagClient({ items }: { items: AiConcept[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);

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
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 min-w-0">
        {/* Hero */}
        <header className="space-y-4 border-b border-[var(--border)] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-700 text-white font-medium e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              AI &amp; Agentic RAG Hub
            </span>
            <span className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] font-mono text-[var(--muted-foreground)]">
              LangGraph · Hybrid RRF · Vector Cost · Gateways · MLOps
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
                AI, GenAI &amp; Governed Agentic RAG
              </h1>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed text-pretty">
                Enterprise data engineering foundations for reliable, auditable AI systems — covering
                LangGraph stateful agents, vectorless vs. hybrid RRF retrieval, vector DB quantization
                math, LLM gateways, and MLflow/DVC drift monitoring across {items.length} curated concepts.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href="/security"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-medium hover:border-[var(--primary)] transition"
              >
                Security &amp; Zero Trust
              </Link>
              <a
                href="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/python-fullstack-engineering/docs/ai_rag_mlops"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-700 text-white text-xs font-medium hover:opacity-90 transition e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]"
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
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5"
              >
                <div className="text-[11px] text-[var(--muted-foreground)]">{k.label}</div>
                <div className="text-lg font-bold font-mono tabular-nums">{k.value}</div>
              </div>
            ))}
          </div>
        </header>

        {/* Interactive Agentic RAG & MLOps Workbench */}
        <AgenticRagArchitectures />

        {/* 6 Pillars */}
        <section aria-labelledby="ai-pillars-heading" className="space-y-3">
          <h2 id="ai-pillars-heading" className="text-[15px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Six Enterprise AI Data Pillars
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {AI_PILLARS.map((p) => (
              <div
                key={p.title}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-1.5 min-w-0"
              >
                <h3 className="text-sm font-semibold text-balance">{p.title}</h3>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
                  {p.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Whiteboards */}
        <section aria-labelledby="ai-wb-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="ai-wb-heading" className="text-[15px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
              AI &amp; RAG Architecture Whiteboards
            </h2>
            <Link
              href="/whiteboards"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
            >
              All {TOTAL_WHITEBOARDS_COUNT} whiteboards <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {AI_WHITEBOARDS.map((w) => (
              <Link
                key={w.id}
                href={`/whiteboards?diagram=${w.id}`}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-[var(--primary)] transition space-y-1.5 min-w-0"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted-foreground)]">
                  <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Whiteboard
                </div>
                <div className="text-sm font-semibold text-balance">{w.title}</div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
                  {w.note}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Handbook AI/RAG/MLOps Resources */}
        <section aria-labelledby="ai-resources-heading" className="space-y-3">
          <h2 id="ai-resources-heading" className="text-[15px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            Handbook AI, Agentic RAG &amp; MLOps Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {AI_HANDBOOK_GUIDES.map((g) => (
              <a
                key={g.href}
                href={g.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 hover:border-[var(--primary)] transition flex items-start justify-between gap-2 min-w-0"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] font-mono uppercase text-[var(--muted-foreground)]">
                    {g.kind}
                  </div>
                  <div className="text-xs sm:text-sm font-medium leading-snug text-pretty">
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
            <div className="space-y-0.5">
              <h2 id="ai-concepts-heading" className="text-lg font-bold">
                Curated AI &amp; RAG Concepts ({filtered.length} of {items.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Filtered live from <code className="font-mono">data_concepts.json</code> across RAG, Mosaic AI, Copilot, embeddings, HITL, and AI governance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search AI/RAG concepts..."
                  aria-label="Search AI and RAG concepts"
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)] w-52 focus:outline-none focus:border-[var(--primary)]"
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] max-w-[220px]"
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
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-4 py-3 flex items-start justify-between gap-3 hover:bg-[var(--background)]/40 transition"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {item.difficulty && (
                          <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${difficultyBadge(item.difficulty)}`}>
                            {item.difficulty}
                          </span>
                        )}
                        {item.category && (
                          <span className="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]">
                            {item.category}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-balance leading-snug">
                        {item.term}
                      </h3>
                      {item.definition && (
                        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
                          {item.definition}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 mt-1 text-[var(--muted-foreground)]">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--border)] px-4 py-3.5 space-y-3 bg-[var(--background)]/30 text-xs sm:text-sm">
                      {item.explanation && (
                        <p className="leading-relaxed text-pretty">{item.explanation}</p>
                      )}
                      {item.keyPoints && item.keyPoints.length > 0 && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                            Key Engineering Points
                          </h4>
                          <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed">
                            {item.keyPoints.map((kp, i) => (
                              <li key={i}>{kp}</li>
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
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)]">
                No AI/RAG concepts match your current filter.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
