"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Bot,
  Calculator,
  CheckCircle2,
  Database,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type TabId = "langgraph" | "hybrid-rag" | "vector-cost" | "gateway-evals" | "mlops";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "langgraph", label: "LangGraph & Deep Agents", icon: Bot },
  { id: "hybrid-rag", label: "Vectorless vs. Hybrid RAG", icon: Layers },
  { id: "vector-cost", label: "Vector DB Cost & LangSmith", icon: Calculator },
  { id: "gateway-evals", label: "LLM Gateways & Evals", icon: ShieldCheck },
  { id: "mlops", label: "MLOps (MLflow + DVC + Drift)", icon: Activity },
];

const GRAPH_STEPS = [
  {
    id: "plan",
    node: "planner_node",
    role: "Deep Agent Planner",
    stateDelta: "subtasks = [\"Verify RBAC\", \"Query Delta CDF\", \"Draft response\"]",
    checkpoint: "ckpt_01 (PostgresSaver)",
    detail:
      "Decomposes the user prompt into bounded subtasks and binds tenant ACL context before any retrieval node runs.",
  },
  {
    id: "retrieve",
    node: "hybrid_retriever_node",
    role: "Executor Subgraph",
    stateDelta: "docs = rrf_fuse(bm25_top20, dense_top20)[:8]",
    checkpoint: "ckpt_02 (PostgresSaver)",
    detail:
      "Executes pre-filtered BM25 lexical + dense HNSW retrieval, fusing results via Reciprocal Rank Fusion and cross-encoder reranking.",
  },
  {
    id: "reflect",
    node: "critic_reflect_edge",
    role: "Cyclic Reflection Edge",
    stateDelta: "faithfulness = 0.62 -> route('retrieve', retry=1)",
    checkpoint: "ckpt_03 (conditional loop)",
    detail:
      "Conditional edge checks grounding score. If evidence is insufficient (< 0.80) and retries < 2, routes back with rewritten query.",
  },
  {
    id: "hitl",
    node: "interrupt_before(['execute_action'])",
    role: "HITL Approval Gate",
    stateDelta: "status = 'PAUSED_FOR_REVIEW', reviewer = 'risk_officer'",
    checkpoint: "ckpt_04 (durable resume)",
    detail:
      "Halts execution cleanly and persists full graph state so a human reviewer can approve, edit tool arguments, or abort.",
  },
  {
    id: "synthesize",
    node: "citation_synthesizer_node",
    role: "Grounded Output",
    stateDelta: "citations_verified = true, trace_id = 'ls_9f41a'",
    checkpoint: "ckpt_05 (complete)",
    detail:
      "Emits final answer with immutable document revision IDs and logs end-to-end token, latency, and faithfulness spans to LangSmith.",
  },
];

const SAMPLE_CORPUS = [
  { id: "doc-1", title: "Delta CDF Vector Sync Runbook", bm25Rank: 1, denseRank: 3, tag: "Exact match: CDF + Delta" },
  { id: "doc-2", title: "Governed Banking AI HITL Controls", bm25Rank: 4, denseRank: 1, tag: "Semantic match: approval gate" },
  { id: "doc-3", title: "Qdrant Scalar Quantization Guide", bm25Rank: 2, denseRank: 6, tag: "Lexical match: int8 RAM" },
  { id: "doc-4", title: "LangGraph PostgresSaver Checkpoints", bm25Rank: 6, denseRank: 2, tag: "Semantic match: durable state" },
];

const HNSW_OVERHEAD_MULTIPLIER = 1.5;

const VECTOR_DBS = [
  {
    id: "pgvector",
    name: "pgvector (HNSW)",
    usdPerGibMonth: 11.5,
    strength: "Transactional SQL joins + ACLs in existing Postgres ($11.50/GiB/mo RDS proxy)",
  },
  {
    id: "chroma",
    name: "Chroma (Server / Cloud)",
    usdPerGibMonth: 4.5,
    strength: "Fast local prototyping & lightweight collections ($4.50/GiB/mo RAM proxy)",
  },
  {
    id: "qdrant",
    name: "Qdrant (HNSW + Quantization)",
    usdPerGibMonth: 5.2,
    strength: "Scalar/binary quantization (4x–32x RAM savings) + NVMe rescore ($5.20/GiB/mo)",
  },
] as const;

const QUANTIZATION_BYTES_PER_DIM = {
  fp32: 4.0,
  int8: 1.0,
  binary: 0.125,
} as const;

const GATEWAY_TIERS = [
  {
    id: "fast",
    label: "Tier 1 · Small/Fast Router",
    example: "Classification, PII check, JSON extraction",
    cacheHitRate: "42%",
    p95Latency: "190 ms",
    costPer1M: "$0.15 / 1M in",
    guardrail: "Regex + Presidio PII scrub + strict JSON Schema validator",
  },
  {
    id: "balanced",
    label: "Tier 2 · Grounded RAG Synthesis",
    example: "Multi-doc synthesis with strict citation checks",
    cacheHitRate: "28% (semantic cache >= 0.95 cosine)",
    p95Latency: "850 ms",
    costPer1M: "$1.25 / 1M in",
    guardrail: "Prompt-injection classifier + faithfulness threshold >= 0.85",
  },
  {
    id: "reasoning",
    label: "Tier 3 · Deep Agent Escalation",
    example: "Complex SQL/PySpark root-cause triage & multi-step planning",
    cacheHitRate: "12%",
    p95Latency: "2.6 s",
    costPer1M: "$3.50+ / 1M in",
    guardrail: "Read-only sandboxed tools + circuit breaker + HITL interrupt",
  },
];

export function AgenticRagArchitectures() {
  const [activeTab, setActiveTab] = useState<TabId>("langgraph");
  const [stepIdx, setStepIdx] = useState(0);
  const [rrfK, setRrfK] = useState(60);
  const [lexicalWeight, setLexicalWeight] = useState(50);

  const [vectorCountMillions, setVectorCountMillions] = useState(10);
  const [dims, setDims] = useState<384 | 1536 | 3072>(1536);
  const [quant, setQuant] = useState<"fp32" | "int8" | "binary">("int8");
  const [selectedTier, setSelectedTier] = useState("balanced");
  const [psiScore, setPsiScore] = useState(0.18);

  const rankedDocs = useMemo(() => {
    const wLex = lexicalWeight / 100;
    const wDense = 1 - wLex;
    return [...SAMPLE_CORPUS]
      .map((doc) => {
        const score =
          wLex * (1 / (rrfK + doc.bm25Rank)) + wDense * (1 / (rrfK + doc.denseRank));
        return { ...doc, rrfScore: score };
      })
      .sort((a, b) => b.rrfScore - a.rrfScore);
  }, [rrfK, lexicalWeight]);

  const vectorEstimates = useMemo(() => {
    const totalVectors = vectorCountMillions * 1_000_000;
    const bytesPerDim = QUANTIZATION_BYTES_PER_DIM[quant];
    const rawBytes = totalVectors * dims * bytesPerDim;
    const hnswRamGib = (rawBytes * HNSW_OVERHEAD_MULTIPLIER) / (1024 ** 3);
    return VECTOR_DBS.map((db) => {
      const exactUsd = hnswRamGib * db.usdPerGibMonth;
      return {
        ...db,
        ramGib: hnswRamGib.toFixed(1),
        estMonthlyUsd: Math.round(exactUsd),
        exactMonthlyUsd: exactUsd.toFixed(2),
      };
    });
  }, [vectorCountMillions, dims, quant]);

  const psiStatus =
    psiScore < 0.1
      ? { label: "Stable (No Action)", badge: "bg-emerald-700 text-white", action: "Keep @champion alias active; log baseline metrics." }
      : psiScore < 0.2
        ? { label: "Moderate Shift (Watch)", badge: "bg-amber-700 text-white", action: "Run shadow evals on @challenger and inspect top drifting features." }
        : { label: "Significant Drift (Retrain)", badge: "bg-rose-700 text-white", action: "Trigger DVC dataset snapshot + MLflow retrain pipeline & alert on-call." };

  const activeStep = GRAPH_STEPS[stepIdx];
  const activeTier = GATEWAY_TIERS.find((t) => t.id === selectedTier) || GATEWAY_TIERS[1];

  return (
    <section
      aria-labelledby="agentic-rag-workbench-heading"
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4 min-w-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
          <h2 id="agentic-rag-workbench-heading" className="text-base sm:text-lg font-bold text-balance">
            Production Agentic AI, Vector Cost &amp; MLOps Workbench
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
          LangGraph · RRF · Quantization · PSI
        </span>
      </div>

      {/* Tab strip */}
      <div role="tablist" aria-label="Agentic AI and MLOps sections" className="flex flex-wrap gap-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                active
                  ? "bg-amber-700 text-white border-amber-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)] e-ink:underline"
                  : "bg-[var(--background)] border-[var(--border)] text-[var(--foreground)] hover:border-[var(--primary)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: LangGraph & Deep Agents */}
      {activeTab === "langgraph" && (
        <div className="space-y-4">
          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
            Unlike linear chains, <strong className="text-[var(--foreground)]">LangGraph StateGraph</strong> models cyclic reflection loops,
            durable Postgres/MemorySaver checkpoints, and <code className="font-mono">interrupt_before</code> HITL pauses across planner-executor-critic Deep Agent subgraphs.
          </p>

          <div className="flex flex-wrap gap-1.5">
            {GRAPH_STEPS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`px-2.5 py-1 rounded-full text-xs font-mono border transition ${
                  idx === stepIdx
                    ? "bg-sky-700 text-white border-sky-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)]"
                    : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
                }`}
              >
                {idx + 1}. {st.role}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <GitBranch className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span className="text-sm font-bold font-mono [overflow-wrap:anywhere]">{activeStep.node}</span>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
                {activeStep.checkpoint}
              </span>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
              {activeStep.detail}
            </p>
            <pre className="rounded border border-[var(--border)] bg-[var(--card)] p-2.5 text-xs font-mono overflow-x-auto">
              <code>{activeStep.stateDelta}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Tab 2: Vectorless vs Hybrid RAG */}
      {activeTab === "hybrid-rag" && (
        <div className="space-y-4">
          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed text-pretty">
            <strong className="text-[var(--foreground)]">Vectorless RAG</strong> (BM25 lexical + AST/SQL/page-tree navigation, like this site&apos;s MiniSearch catalog) excels on exact identifiers and deterministic trees.
            <strong className="text-[var(--foreground)]"> Hybrid Search</strong> fuses BM25 + Dense HNSW via <code className="font-mono">RRF(d) = Σ w / (k + rank_i(d))</code> before cross-encoder reranking.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[var(--muted-foreground)] flex justify-between">
                RRF Smoothing Constant (k) <strong className="font-mono text-[var(--foreground)]">k = {rrfK}</strong>
              </span>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={rrfK}
                onChange={(e) => setRrfK(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[var(--muted-foreground)] flex justify-between">
                BM25 vs. Dense Weight
                <strong className="font-mono text-[var(--foreground)]">
                  {lexicalWeight}% BM25 / {100 - lexicalWeight}% Dense
                </strong>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={lexicalWeight}
                onChange={(e) => setLexicalWeight(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </label>
          </div>

          <div className="space-y-2">
            {rankedDocs.map((d, i) => (
              <div
                key={d.id}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs min-w-0"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-semibold [overflow-wrap:anywhere]">
                    #{i + 1} · {d.title}
                  </div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">{d.tag}</div>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                  <span>BM25 #{d.bm25Rank}</span>
                  <span>Dense #{d.denseRank}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
                    RRF {d.rrfScore.toFixed(4)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Vector DB Cost & LangSmith */}
      {activeTab === "vector-cost" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[var(--muted-foreground)] flex justify-between">
                Vectors (Millions) <strong className="font-mono text-[var(--foreground)]">{vectorCountMillions}M</strong>
              </span>
              <input
                type="range"
                min={1}
                max={50}
                value={vectorCountMillions}
                onChange={(e) => setVectorCountMillions(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[var(--muted-foreground)] block">Embedding Dimensions</span>
              <select
                value={dims}
                onChange={(e) => setDims(Number(e.target.value) as 384 | 1536 | 3072)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-mono"
              >
                <option value={384}>384 dims (MiniLM / bge-small)</option>
                <option value={1536}>1536 dims (text-embedding-3-small)</option>
                <option value={3072}>3072 dims (text-embedding-3-large)</option>
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="text-[var(--muted-foreground)] block">Quantization Mode</span>
              <select
                value={quant}
                onChange={(e) => setQuant(e.target.value as "fp32" | "int8" | "binary")}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-mono"
              >
                <option value="fp32">fp32 (1× baseline RAM)</option>
                <option value="int8">int8 Scalar (4× RAM savings)</option>
                <option value="binary">1-bit Binary (32× RAM savings)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {vectorEstimates.map((est) => (
              <div
                key={est.id}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3.5 space-y-1.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
                    {est.name}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
                    ~${est.estMonthlyUsd}/mo
                  </span>
                </div>
                <div className="text-sm font-mono font-bold tabular-nums">{est.ramGib} GiB HNSW RAM</div>
                <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
                  ${est.exactMonthlyUsd}/mo ({HNSW_OVERHEAD_MULTIPLIER}× HNSW overhead)
                </div>
                <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed text-pretty">
                  {est.strength}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-xs flex flex-wrap items-center justify-between gap-2">
            <span className="text-[var(--muted-foreground)]">
              <strong className="text-[var(--foreground)]">LangSmith Observability Spans:</strong> Attribute token cost, p95 retrieval latency, and Recall@K / faithfulness per trace ID before scaling cluster RAM.
            </span>
          </div>
        </div>
      )}

      {/* Tab 4: LLM Gateways, Guardrails & Evals */}
      {activeTab === "gateway-evals" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {GATEWAY_TIERS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTier(t.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                  selectedTier === t.id
                    ? "bg-emerald-700 text-white border-emerald-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)]"
                    : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--muted-foreground)]">Routed Workload</div>
              <div className="font-semibold [overflow-wrap:anywhere]">{activeTier.example}</div>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--muted-foreground)]">Semantic Cache Hit</div>
              <div className="font-mono font-bold">{activeTier.cacheHitRate}</div>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--muted-foreground)]">p95 Latency / Price</div>
              <div className="font-mono font-bold">{activeTier.p95Latency} · {activeTier.costPer1M}</div>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--muted-foreground)]">Active Guardrail &amp; CI Eval</div>
              <div className="font-medium [overflow-wrap:anywhere]">{activeTier.guardrail}</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: MLOps (MLflow + DVC + Drift) */}
      {activeTab === "mlops" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                1. DVC Data Versioning
              </div>
              <p className="text-[var(--muted-foreground)] leading-relaxed">
                Content-addressed <code className="font-mono">dvc.yaml</code> locks Parquet/feature snapshots to Git commits for deterministic replay.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
                2. MLflow Registry Aliases
              </div>
              <p className="text-[var(--muted-foreground)] leading-relaxed">
                Promote models via <code className="font-mono">@challenger</code> shadow traffic to <code className="font-mono">@champion</code> without breaking endpoints.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                3. PSI &amp; KS Drift Alerts
              </div>
              <p className="text-[var(--muted-foreground)] leading-relaxed">
                Monitor feature freshness and Population Stability Index (<code className="font-mono">PSI &gt;= 0.20</code> triggers automated retrain; <code className="font-mono">0.10–0.20</code> watch).
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3.5 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="psi-slider" className="text-[var(--muted-foreground)]">
                Simulated Feature PSI Score:{" "}
                <strong className="font-mono text-[var(--foreground)]">{psiScore.toFixed(2)}</strong>
              </label>
              <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full ${psiStatus.badge} e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]`}>
                {psiStatus.label}
              </span>
            </div>
            <input
              id="psi-slider"
              type="range"
              min={0.02}
              max={0.45}
              step={0.01}
              value={psiScore}
              onChange={(e) => setPsiScore(Number(e.target.value))}
              className="w-full accent-[var(--primary)]"
            />
            <p className="text-[var(--muted-foreground)]">
              <strong className="text-[var(--foreground)]">Runbook Action:</strong> {psiStatus.action}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
