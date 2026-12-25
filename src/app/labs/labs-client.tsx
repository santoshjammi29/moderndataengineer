"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Calculator,
  Cpu,
  Database,
  Gauge,
  GitBranch,
  GitMerge,
  Shield,
  ShieldCheck,
  Shuffle,
  Snowflake,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FinOpsCalculator } from "@/components/calculators/finops-calculator";
import { QueueDrainCalculator } from "@/components/calculators/queue-drain-calculator";
import { RpoRtoPlanner } from "@/components/calculators/rpo-rto-planner";
import { SparkWavesCalculator } from "@/components/calculators/spark-waves-calculator";
import { PowerBiCardinalityEstimator } from "@/components/calculators/powerbi-cardinality-estimator";
import { SqlSargabilityChecker } from "@/components/calculators/sql-sargability-checker";
import { GitRecoverySimulator } from "@/components/calculators/git-recovery-simulator";
import { DbtSlimCiSimulator } from "@/components/calculators/dbt-slim-ci-simulator";
import { FabricCuEstimator } from "@/components/calculators/fabric-cu-estimator";
import { CdcDedupePlayground } from "@/components/calculators/cdc-dedupe-playground";
import { SchemaContractDiff } from "@/components/calculators/schema-contract-diff";
import { SnowflakeWarehouseCalculator } from "@/components/calculators/snowflake-warehouse-calculator";

interface LabToolDef {
  id: string;
  label: string;
  icon: React.ElementType;
  hub: string;
  hubLabel: string;
  summary: string;
  cluster: string;
  render: () => React.ReactNode;
}

const LAB_CLUSTERS = [
  {
    id: "cloud-lakehouse",
    title: "Cloud & Lakehouse Platforms",
    description: "Capacity sizing, multi-cluster warehouse credits, and Photon DBU unit economics.",
  },
  {
    id: "compute-query",
    title: "Compute, Query & Modeling",
    description: "Executor wave efficiency, SQL sargability checks, and VertiPaq columnar RAM sizing.",
  },
  {
    id: "pipelines-quality",
    title: "Pipelines, Streaming & Quality",
    description: "Backpressure recovery, out-of-order CDC dedupe, schema contract gates, and dbt Slim CI.",
  },
  {
    id: "ops-resilience",
    title: "Governance, Ops & Delivery",
    description: "BCDR RPO/RTO replication tiering and safe Git recovery playbooks.",
  },
] as const;

const TOOLS: LabToolDef[] = [
  {
    id: "finops",
    label: "FinOps & Photon",
    icon: Calculator,
    hub: "/finops",
    hubLabel: "FinOps Hub",
    summary: "DBU cost, Photon break-even & effective unit cost per delivery.",
    cluster: "cloud-lakehouse",
    render: () => <FinOpsCalculator />,
  },
  {
    id: "snowflake",
    label: "Snowflake Warehouse",
    icon: Snowflake,
    hub: "/snowflake",
    hubLabel: "Snowflake Hub",
    summary: "Virtual Warehouse XS–4XL credits, 60s AUTO_SUSPEND savings & multi-cluster scaling.",
    cluster: "cloud-lakehouse",
    render: () => <SnowflakeWarehouseCalculator />,
  },
  {
    id: "fabric",
    label: "Fabric CU",
    icon: Gauge,
    hub: "/fabric",
    hubLabel: "Fabric Hub",
    summary: "F-SKU capacity sizing & daily auto-pause cost estimator.",
    cluster: "cloud-lakehouse",
    render: () => <FabricCuEstimator />,
  },
  {
    id: "spark",
    label: "Spark Waves",
    icon: Cpu,
    hub: "/databricks",
    hubLabel: "Databricks Hub",
    summary: "Executor-core alignment, wave efficiency & idle tail slots.",
    cluster: "compute-query",
    render: () => <SparkWavesCalculator />,
  },
  {
    id: "sql",
    label: "SQL Sargability",
    icon: Database,
    hub: "/sql",
    hubLabel: "SQL Hub",
    summary: "Live WHERE-clause detector for non-sargable anti-patterns.",
    cluster: "compute-query",
    render: () => <SqlSargabilityChecker />,
  },
  {
    id: "powerbi",
    label: "VertiPaq RAM",
    icon: Database,
    hub: "/powerbi",
    hubLabel: "Power BI Hub",
    summary: "Columnar dictionary & bit-packed memory footprint estimator.",
    cluster: "compute-query",
    render: () => <PowerBiCardinalityEstimator />,
  },
  {
    id: "streaming",
    label: "Queue Drain",
    icon: Activity,
    hub: "/streaming",
    hubLabel: "Streaming Hub",
    summary: "Arrival vs service rate backlog buildup & recovery time.",
    cluster: "pipelines-quality",
    render: () => <QueueDrainCalculator />,
  },
  {
    id: "cdc",
    label: "CDC Dedupe",
    icon: Shuffle,
    hub: "/streaming",
    hubLabel: "Streaming Hub",
    summary: "Out-of-order replay & tombstone correctness playground.",
    cluster: "pipelines-quality",
    render: () => <CdcDedupePlayground />,
  },
  {
    id: "contracts",
    label: "Schema Contracts",
    icon: ShieldCheck,
    hub: "/data-quality",
    hubLabel: "Data Quality Hub",
    summary: "JSON v1-to-v2 compatibility gate detecting breaking changes.",
    cluster: "pipelines-quality",
    render: () => <SchemaContractDiff />,
  },
  {
    id: "dbt",
    label: "dbt Slim CI",
    icon: GitMerge,
    hub: "/dbt",
    hubLabel: "dbt Hub",
    summary: "state:modified+ DAG selection & CI compute savings.",
    cluster: "pipelines-quality",
    render: () => <DbtSlimCiSimulator />,
  },
  {
    id: "bcdr",
    label: "RPO / RTO",
    icon: Shield,
    hub: "/resilience",
    hubLabel: "Resilience Hub",
    summary: "Tier 0–3 BCDR replication strategy & cost selector.",
    cluster: "ops-resilience",
    render: () => <RpoRtoPlanner />,
  },
  {
    id: "git",
    label: "Git Recovery",
    icon: GitBranch,
    hub: "/git-devops",
    hubLabel: "Git & DevOps Hub",
    summary: "Safe recovery playbooks for real Git disasters.",
    cluster: "ops-resilience",
    render: () => <GitRecoverySimulator />,
  },
];

const VALID_TOOL_IDS = new Set<string>(TOOLS.map((t) => t.id));

export function LabsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const paramTool = searchParams.get("tool") || "";
  const initial = VALID_TOOL_IDS.has(paramTool) ? paramTool : "all";
  const [active, setActive] = useState<string>(initial);

  const selectTool = (next: string) => {
    setActive(next);
    const url = next === "all" ? "/labs" : `/labs?tool=${next}`;
    router.replace(url, { scroll: false });
  };

  const renderToolSection = (tool: LabToolDef) => (
    <article key={tool.id} className="mineral-card p-4 sm:p-5 space-y-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{tool.summary}</span>
        <Link
          prefetch={false}
          href={tool.hub}
          className="inline-flex items-center gap-1 text-[var(--text-link)] hover:underline font-medium whitespace-nowrap shrink-0"
        >
          {tool.hubLabel} <ArrowRight className="w-3 h-3" aria-hidden="true" />
        </Link>
      </div>
      {tool.render()}
    </article>
  );

  const activeTool = active !== "all" ? TOOLS.find((t) => t.id === active) : undefined;

  return (
    <div className="min-h-screen text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 min-w-0">
        <header className="mineral-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-700 text-white font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Interactive Engineering Labs
            </span>
            <span className="mineral-well px-2.5 py-1 rounded-full font-mono text-[var(--muted-foreground)]">
              {TOOLS.length} Live Calculators &amp; Simulators (100% Client-Side)
            </span>
          </div>
          <div className="space-y-2 max-w-3xl min-w-0">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
              Data Engineering Calculators &amp; Simulators
            </h1>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed text-pretty [overflow-wrap:anywhere]">
              Test real production trade-offs directly in your browser — Photon break-even, Snowflake Virtual Warehouse credits,
              Spark wave sizing, streaming queue recovery, VertiPaq RAM, Fabric CUs, dbt Slim CI, SQL sargability, BCDR tiers, and Git recovery.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter interactive labs"
            className="mineral-well flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={active === "all"}
              onClick={() => selectTool("all")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition-[background-color,color,border-color] duration-150 shrink-0 cursor-pointer",
                active === "all"
                  ? "bg-blue-700 text-white border-blue-700 font-semibold e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                  : "border-transparent text-[var(--foreground)] hover:bg-[var(--surface-3)]"
              )}
            >
              Show All ({TOOLS.length})
            </button>
            {TOOLS.map((t) => {
              const Icon = t.icon;
              const isSelected = active === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => selectTool(t.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition-[background-color,color,border-color] duration-150 shrink-0 cursor-pointer",
                    isSelected
                      ? "bg-blue-700 text-white border-blue-700 font-semibold e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                      : "border-transparent text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </header>

        {activeTool ? (
          <div className="space-y-4">{renderToolSection(activeTool)}</div>
        ) : (
          <div className="space-y-8">
            {LAB_CLUSTERS.map((cluster) => {
              const clusterTools = TOOLS.filter((t) => t.cluster === cluster.id);
              return (
                <section
                  key={cluster.id}
                  aria-labelledby={`lab-cluster-${cluster.id}`}
                  className="space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 px-0.5">
                    <div>
                      <h2
                        id={`lab-cluster-${cluster.id}`}
                        className="text-lg font-bold tracking-tight text-[var(--foreground)]"
                      >
                        {cluster.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
                        {cluster.description}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[var(--muted-foreground)]">
                      {clusterTools.length} tools
                    </span>
                  </div>
                  <div className="space-y-4">
                    {clusterTools.map((tool) => renderToolSection(tool))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
