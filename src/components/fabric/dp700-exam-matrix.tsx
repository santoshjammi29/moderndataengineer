"use client";

import { useState } from "react";
import { CheckSquare, Database, Layers, Shield, Square, Timer } from "lucide-react";

type FabricTab = "windowing" | "ingestion" | "mirroring" | "governance";

const EVENTSTREAM_WINDOWS = [
  {
    name: "TumblingWindow",
    overlap: "Disjoint (Non-overlapping)",
    syntax: "GROUP BY TumblingWindow(second, 30)",
    useCase: "Fixed 30-second transaction counts or billing buckets where every event belongs to exactly one window.",
  },
  {
    name: "HoppingWindow",
    overlap: "Overlapping (Fixed hop)",
    syntax: "GROUP BY HoppingWindow(second, 60, 10)",
    useCase: "Rolling 1-minute SLA alert evaluated every 10 seconds.",
  },
  {
    name: "SlidingWindow",
    overlap: "Event-triggered",
    syntax: "GROUP BY SlidingWindow(minute, 5)",
    useCase: "Fraud spike detection emitting output only when events enter or exit the 5-minute window.",
  },
  {
    name: "SessionWindow",
    overlap: "Dynamic (Inactivity gap)",
    syntax: "GROUP BY SessionWindow(minute, 5, 60)",
    useCase: "Clickstream or IoT burst sessions closing after 5 minutes idle (capped at 60 minutes max).",
  },
  {
    name: "SnapshotWindow",
    overlap: "Same timestamp",
    syntax: "GROUP BY System.Timestamp()",
    useCase: "Co-occurring telemetry readings sharing the exact same event timestamp.",
  },
];

const INGESTION_TOOLS = [
  {
    id: "dataflow",
    name: "Dataflow Gen2",
    badge: "Low-Code Power Query",
    bestFor: "Analyst-friendly transformations (< 50M rows), Power Query M steps, quick staging into Lakehouse/Warehouse.",
    watchout: "Staging Lakehouse/Warehouse adds CU overhead; avoid for multi-TB Spark ETL.",
  },
  {
    id: "pipeline",
    name: "Data Pipeline (Copy Activity)",
    badge: "Orchestration & High-Speed Copy",
    bestFor: "Bulk binary/Parquet ingestion from 100+ connectors, incremental watermark orchestration, metadata-driven loops.",
    watchout: "Use Copy Activity for movement, then delegate heavy transforms to Notebooks or T-SQL.",
  },
  {
    id: "notebook",
    name: "Fabric Notebook (PySpark / T-SQL)",
    badge: "Pro-Code Scale & V-Order",
    bestFor: "Multi-TB Delta MERGE, schema evolution, Lakehouse Bronze->Silver->Gold, V-Order & Liquid Clustering optimization.",
    watchout: "Use starter pools or high-concurrency sessions to avoid 2-minute cold-start CU burn.",
  },
];

const MIRRORING_SOURCES = [
  {
    source: "Azure SQL Database / Managed Instance",
    mechanism: "Change Feed / Transaction Log Replication",
    latency: "Near real-time (seconds to minutes)",
    notes: "Zero-ETL continuous sync into OneLake Delta tables without managing CDC pipelines or source CPU spikes.",
  },
  {
    source: "Snowflake",
    mechanism: "Metadata & Iceberg/Parquet Change Sync",
    latency: "Scheduled / continuous sync",
    notes: "Exposes Snowflake tables inside OneLake for cross-engine Direct Lake Power BI and Spark joins.",
  },
  {
    source: "Azure Cosmos DB",
    mechanism: "Analytical Store / Change Feed Mirror",
    latency: "Near real-time",
    notes: "Separates OLTP RU consumption from analytical Lakehouse queries in OneLake.",
  },
];

const GOVERNANCE_CONTROLS = [
  {
    id: "workspace",
    layer: "Workspace Roles (Admin / Member / Contributor / Viewer)",
    detail: "Viewer grants read-only access to reports; Contributor allows Spark/Pipeline writes; Admin controls capacity & workspace identity.",
  },
  {
    id: "onelake",
    layer: "OneLake Item & Folder Permissions (RBAC)",
    detail: "Scope Lakehouse read permissions to specific /Tables or /Files paths via ReadAll / OneLake security roles.",
  },
  {
    id: "ols",
    layer: "OLS — Object-Level Security",
    detail: "DENY SELECT on sensitive tables or columns in Warehouse / SQL Analytics Endpoint & Semantic Models so restricted fields disappear from metadata.",
  },
  {
    id: "rls",
    layer: "RLS — Row-Level Security",
    detail: "Filter rows dynamically per identity using Security Predicate functions (`CREATE SECURITY POLICY`) in Warehouse or DAX roles in Direct Lake.",
  },
  {
    id: "cls",
    layer: "CLS — Column-Level Security & Dynamic Data Masking",
    detail: "Restrict PII columns (`GRANT SELECT ON dbo.Customers(id, region)` or `MASKED WITH (FUNCTION = 'email()')`) without duplicating tables.",
  },
];

export function Dp700ExamMatrix() {
  const [tab, setTab] = useState<FabricTab>("windowing");
  const [workloadSize, setWorkloadSize] = useState<"lowcode" | "copy" | "spark">("spark");
  const [checkedGov, setCheckedGov] = useState<Record<string, boolean>>({});

  const toggleGov = (id: string) => {
    setCheckedGov((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="dp700-matrix-heading"
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4 min-w-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <h2 id="dp700-matrix-heading" className="text-base sm:text-lg font-bold text-balance">
            DP-700 Fabric Data Engineering Exam Matrix
          </h2>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
          Eventstream · Ingestion · Mirroring · OLS/RLS/CLS
        </span>
      </div>

      <div role="tablist" aria-label="DP-700 topic tabs" className="flex flex-wrap gap-1.5">
        {[
          { id: "windowing" as const, label: "Eventstream Windowing", icon: Timer },
          { id: "ingestion" as const, label: "Dataflow Gen2 vs Pipeline vs Notebook", icon: Layers },
          { id: "mirroring" as const, label: "Database Mirroring", icon: Database },
          { id: "governance" as const, label: "OLS / RLS / CLS Checklist", icon: Shield },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                active
                  ? "bg-emerald-700 text-white border-emerald-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)] e-ink:underline"
                  : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "windowing" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {EVENTSTREAM_WINDOWS.map((w) => (
            <div
              key={w.name}
              className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3.5 space-y-2 min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">{w.name}</span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
                  {w.overlap}
                </span>
              </div>
              <pre className="rounded border border-[var(--border)] bg-[var(--card)] p-2 text-[11px] font-mono overflow-x-auto">
                <code>{w.syntax}</code>
              </pre>
              <p className="text-[var(--muted-foreground)] leading-relaxed text-pretty">{w.useCase}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "ingestion" && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "lowcode" as const, label: "Analyst / Power Query Prep" },
              { id: "copy" as const, label: "100+ Connectors / Orchestration" },
              { id: "spark" as const, label: "Multi-TB MERGE / V-Order" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWorkloadSize(opt.id)}
                className={`px-2.5 py-1 rounded-full border font-medium transition ${
                  workloadSize === opt.id
                    ? "bg-sky-700 text-white border-sky-700 e-ink:bg-transparent e-ink:border-[var(--foreground)] e-ink:text-[var(--foreground)]"
                    : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {INGESTION_TOOLS.map((tool) => {
              const recommended =
                (workloadSize === "lowcode" && tool.id === "dataflow") ||
                (workloadSize === "copy" && tool.id === "pipeline") ||
                (workloadSize === "spark" && tool.id === "notebook");
              return (
                <div
                  key={tool.id}
                  className={`rounded-lg border p-3.5 space-y-2 min-w-0 ${
                    recommended
                      ? "border-emerald-700 bg-emerald-700/10"
                      : "border-[var(--border)] bg-[var(--background)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{tool.name}</span>
                    {recommended && (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--muted-foreground)]">{tool.badge}</div>
                  <p className="text-[var(--muted-foreground)] leading-relaxed">{tool.bestFor}</p>
                  <p className="text-[11px] leading-relaxed">
                    <strong>Trade-off:</strong> {tool.watchout}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "mirroring" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {MIRRORING_SOURCES.map((m) => (
            <div
              key={m.source}
              className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3.5 space-y-1.5 min-w-0"
            >
              <div className="font-bold text-sm [overflow-wrap:anywhere]">{m.source}</div>
              <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                {m.mechanism} · {m.latency}
              </div>
              <p className="text-[var(--muted-foreground)] leading-relaxed text-pretty">{m.notes}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "governance" && (
        <div className="space-y-2 text-xs">
          {GOVERNANCE_CONTROLS.map((g) => {
            const checked = !!checkedGov[g.id];
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleGov(g.id)}
                aria-pressed={checked}
                className={`w-full text-left rounded-lg border p-3 flex items-start gap-3 transition ${
                  checked
                    ? "border-emerald-700 bg-emerald-700/10"
                    : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]"
                }`}
              >
                {checked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Square className="w-4 h-4 text-[var(--muted-foreground)] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="space-y-0.5 min-w-0">
                  <div className="font-semibold [overflow-wrap:anywhere]">{g.layer}</div>
                  <p className="text-[var(--muted-foreground)] leading-relaxed text-pretty">{g.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
