"use client";

import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";

const TOPIC_HUBS = [
  { label: "Databricks", href: "/databricks", tag: "Lakehouse" },
  { label: "Snowflake", href: "/snowflake", tag: "Multi-Cloud" },
  { label: "Apache Spark", href: "/spark-engine", tag: "Compute" },
  { label: "SQL & T-SQL", href: "/sql", tag: "Query" },
  { label: "Python", href: "/python", tag: "Code" },
  { label: "Azure Data", href: "/azure", tag: "Cloud" },
  { label: "Microsoft Fabric", href: "/fabric", tag: "OneLake" },
  { label: "Power BI & DAX", href: "/powerbi", tag: "BI" },
  { label: "dbt & Mesh", href: "/dbt", tag: "Transform" },
  { label: "Streaming & CDC", href: "/streaming", tag: "Real-Time" },
  { label: "Apache Airflow", href: "/airflow", tag: "Orchestrate" },
  { label: "Data Modeling", href: "/data-modeling", tag: "Schema" },
  { label: "Table Formats", href: "/table-formats", tag: "Delta/Iceberg" },
  { label: "Data Quality", href: "/data-quality", tag: "Contracts" },
  { label: "System Design", href: "/system-design", tag: "Scale" },
  { label: "IaC & Terraform", href: "/iac", tag: "Infra" },
  { label: "Git & DevOps", href: "/git-devops", tag: "CI/CD" },
  { label: "Governance", href: "/governance", tag: "UC/PII" },
  { label: "Security", href: "/security", tag: "Zero Trust" },
  { label: "Banking ALM", href: "/banking", tag: "BCBS 239" },
  { label: "FinOps & Cost", href: "/finops", tag: "DBU/CU" },
  { label: "BCDR Resilience", href: "/resilience", tag: "RPO/RTO" },
  { label: "AI & RAG", href: "/ai-rag", tag: "LLM" },
  { label: "Interview Prep", href: "/interview", tag: "Mock" },
  { label: "Interactive Labs", href: "/labs", tag: "12 Tools" },
] as const;

export function TopicHubsGrid() {
  return (
    <section className="space-y-2.5" aria-labelledby="topic-hubs-grid-heading">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-700 text-white e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
            <Compass size={13} aria-hidden="true" />
          </span>
          <h2
            id="topic-hubs-grid-heading"
            className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)] text-balance"
          >
            Explore all 25 engineering hubs
          </h2>
        </div>
        <Link
          prefetch={false}
          href="/labs"
          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
        >
          <span>Open 12 interactive calculators</span>
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {TOPIC_HUBS.map((hub) => (
          <Link
            key={hub.href}
            prefetch={false}
            href={hub.href}
            className="group flex flex-col justify-between gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-1)] px-3 py-2 transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--surface-2)] min-w-0"
          >
            <span className="text-xs font-semibold leading-tight text-[var(--foreground)] group-hover:text-sky-700 dark:group-hover:text-sky-400 [overflow-wrap:anywhere]">
              {hub.label}
            </span>
            <span className="text-[11px] font-mono leading-none text-[var(--muted-foreground)]">
              {hub.tag}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
