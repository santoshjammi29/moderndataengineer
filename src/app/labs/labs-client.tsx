"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Calculator, Cpu, Database, Gauge, GitBranch, GitMerge, Activity, Shield, ShieldCheck, Shuffle, Snowflake, Sparkles } from "lucide-react";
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

const TOOLS = [
  { id: "finops", label: "FinOps & Photon", icon: Calculator, hub: "/finops", summary: "DBU cost, Photon break-even & effective unit cost per delivery." },
  { id: "snowflake", label: "Snowflake Warehouse", icon: Snowflake, hub: "/snowflake", summary: "Virtual Warehouse XS–4XL credits, 60s AUTO_SUSPEND savings & multi-cluster scaling." },
  { id: "spark", label: "Spark Waves", icon: Cpu, hub: "/databricks", summary: "Executor-core alignment, wave efficiency & idle tail slots." },
  { id: "sql", label: "SQL Sargability", icon: Database, hub: "/sql", summary: "Live WHERE-clause detector for non-sargable anti-patterns." },
  { id: "streaming", label: "Queue Drain", icon: Activity, hub: "/streaming", summary: "Arrival vs service rate backlog buildup & recovery time." },
  { id: "cdc", label: "CDC Dedupe", icon: Shuffle, hub: "/streaming", summary: "Out-of-order replay & tombstone correctness playground." },
  { id: "contracts", label: "Schema Contracts", icon: ShieldCheck, hub: "/data-quality", summary: "JSON v1-to-v2 compatibility gate detecting breaking changes." },
  { id: "bcdr", label: "RPO / RTO", icon: Shield, hub: "/resilience", summary: "Tier 0–3 BCDR replication strategy & cost selector." },
  { id: "fabric", label: "Fabric CU", icon: Gauge, hub: "/fabric", summary: "F-SKU capacity sizing & daily auto-pause cost estimator." },
  { id: "powerbi", label: "VertiPaq RAM", icon: Database, hub: "/powerbi", summary: "Columnar dictionary & bit-packed memory footprint estimator." },
  { id: "dbt", label: "dbt Slim CI", icon: GitMerge, hub: "/dbt", summary: "state:modified+ DAG selection & CI compute savings." },
  { id: "git", label: "Git Recovery", icon: GitBranch, hub: "/git-devops", summary: "Safe recovery playbooks for real Git disasters." },
] as const;

type ToolId = (typeof TOOLS)[number]["id"];
const VALID_TOOL_IDS = new Set<string>(TOOLS.map((t) => t.id));

export function LabsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const paramTool = searchParams.get("tool") || "";
  const initial: ToolId | "all" = VALID_TOOL_IDS.has(paramTool) ? (paramTool as ToolId) : "all";
  const [active, setActive] = useState<ToolId | "all">(initial);

  const selectTool = (next: ToolId | "all") => {
    setActive(next);
    const url = next === "all" ? "/labs" : `/labs?tool=${next}`;
    router.replace(url, { scroll: false });
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 min-w-0">
        <header className="space-y-3 border-b border-[var(--border)] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-700 text-white font-medium e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Interactive Engineering Labs
            </span>
            <span className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] font-mono text-[var(--muted-foreground)]">
              {TOOLS.length} Live Calculators &amp; Simulators · 100% Client-Side
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
            Data Engineering Calculators &amp; Simulators
          </h1>
          <p className="text-sm sm:text-base text-[var(--muted-foreground)] max-w-3xl leading-relaxed text-pretty">
            Test real production trade-offs directly in your browser — Photon break-even, Snowflake Virtual Warehouse credits,
            Spark wave sizing, streaming queue recovery, VertiPaq RAM, Fabric CUs, dbt Slim CI, SQL sargability, BCDR tiers, and Git recovery.
          </p>

          <div className="flex items-center gap-1.5 overflow-x-auto pt-2 pb-1">
            <button
              type="button"
              onClick={() => selectTool("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition shrink-0 ${
                active === "all"
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                  : "bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]"
              }`}
            >
              Show All ({TOOLS.length})
            </button>
            {TOOLS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTool(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition shrink-0 ${
                    active === t.id
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                      : "bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </header>

        <div className="space-y-6">
          {(active === "all" || active === "finops") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[0].summary}</span>
                <Link href={TOOLS[0].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  FinOps Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <FinOpsCalculator />
            </section>
          )}
          {(active === "all" || active === "snowflake") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[1].summary}</span>
                <Link href={TOOLS[1].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Snowflake Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <SnowflakeWarehouseCalculator />
            </section>
          )}
          {(active === "all" || active === "spark") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[2].summary}</span>
                <Link href={TOOLS[2].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Databricks Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <SparkWavesCalculator />
            </section>
          )}
          {(active === "all" || active === "sql") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[3].summary}</span>
                <Link href={TOOLS[3].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  SQL Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <SqlSargabilityChecker />
            </section>
          )}
          {(active === "all" || active === "streaming") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[4].summary}</span>
                <Link href={TOOLS[4].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Streaming Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <QueueDrainCalculator />
            </section>
          )}
          {(active === "all" || active === "cdc") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[5].summary}</span>
                <Link href={TOOLS[5].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Streaming Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <CdcDedupePlayground />
            </section>
          )}
          {(active === "all" || active === "contracts") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[6].summary}</span>
                <Link href={TOOLS[6].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Data Quality Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <SchemaContractDiff />
            </section>
          )}
          {(active === "all" || active === "bcdr") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[7].summary}</span>
                <Link href={TOOLS[7].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Resilience Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <RpoRtoPlanner />
            </section>
          )}
          {(active === "all" || active === "fabric") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[8].summary}</span>
                <Link href={TOOLS[8].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Fabric Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <FabricCuEstimator />
            </section>
          )}
          {(active === "all" || active === "powerbi") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[9].summary}</span>
                <Link href={TOOLS[9].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Power BI Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <PowerBiCardinalityEstimator />
            </section>
          )}
          {(active === "all" || active === "dbt") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[10].summary}</span>
                <Link href={TOOLS[10].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  dbt Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <DbtSlimCiSimulator />
            </section>
          )}
          {(active === "all" || active === "git") && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">{TOOLS[11].summary}</span>
                <Link href={TOOLS[11].hub} className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-medium">
                  Git &amp; DevOps Hub <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
              <GitRecoverySimulator />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
