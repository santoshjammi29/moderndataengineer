"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

const HUBS = [
  { slug: "databricks", label: "DBX", full: "Databricks", href: "/databricks", total: 6 },
  { slug: "azure", label: "Azure", full: "Azure Data", href: "/azure", total: 6 },
  { slug: "fabric", label: "Fabric", full: "Microsoft Fabric", href: "/fabric", total: 6 },
  { slug: "powerbi", label: "PowerBI", full: "Power BI & DAX", href: "/powerbi", total: 6 },
  { slug: "dbt", label: "dbt", full: "dbt & Analytics", href: "/dbt", total: 6 },
  { slug: "streaming", label: "Stream", full: "Streaming & CDC", href: "/streaming", total: 6 },
  { slug: "airflow", label: "Airflow", full: "Airflow & DAGs", href: "/airflow", total: 6 },
  { slug: "data-modeling", label: "Model", full: "Data Modeling", href: "/data-modeling", total: 6 },
  { slug: "table-formats", label: "Formats", full: "Delta & Iceberg", href: "/table-formats", total: 6 },
  { slug: "system-design", label: "SysDes", full: "System Design", href: "/system-design", total: 6 },
  { slug: "iac", label: "IaC", full: "IaC & Ansible", href: "/iac", total: 6 },
  { slug: "git-devops", label: "Git", full: "Git & Scripting", href: "/git-devops", total: 6 },
  { slug: "governance", label: "Gov", full: "Governance", href: "/governance", total: 6 },
  { slug: "banking", label: "Bank", full: "Banking ALM", href: "/banking", total: 6 },
  { slug: "finops", label: "FinOps", full: "FinOps & Cost", href: "/finops", total: 6 },
  { slug: "resilience", label: "BCDR", full: "Resilience", href: "/resilience", total: 6 },
];

export function PersonalMasteryRadar() {
  const [scores, setScores] = useState<number[]>(() => HUBS.map(() => 0));

  useEffect(() => {
    const next = HUBS.map((h) => {
      try {
        const raw = window.localStorage.getItem(`mde-mastery:${h.slug}`);
        if (!raw) return 0;
        const map = JSON.parse(raw) as Record<string, boolean>;
        const done = Object.values(map).filter(Boolean).length;
        return Math.min(10, (done / h.total) * 10);
      } catch {
        return 0;
      }
    });
    setScores(next);
  }, []);

  const size = 360;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 118;
  const n = HUBS.length;

  const pt = (i: number, val: number): [number, number] => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    const r = (val / 10) * radius;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };

  const poly = scores.map((v, i) => pt(i, v).map((z) => z.toFixed(1)).join(",")).join(" ");
  const avg = scores.reduce((a, b) => a + b, 0) / n;
  const started = scores.filter((s) => s > 0).length;

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold">Personal Topic Mastery Spider Web</h2>
        </div>
        <span className="text-xs font-mono text-[var(--muted-foreground)]">
          Avg {avg.toFixed(1)}/10 · {started}/{n} hubs started
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-6 flex justify-center">
          <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ maxWidth: "100%", height: "auto" }} role="img" aria-label="Personal mastery spider web across 16 topic hubs">
            {[2.5, 5, 7.5, 10].map((ring) => (
              <polygon
                key={ring}
                points={HUBS.map((_, i) => pt(i, ring).map((z) => z.toFixed(1)).join(",")).join(" ")}
                fill="none"
                stroke="var(--border)"
                strokeWidth={ring === 10 ? 1.1 : 0.7}
                strokeDasharray={ring === 10 ? undefined : "3,3"}
              />
            ))}
            {HUBS.map((h, i) => {
              const [x2, y2] = pt(i, 10);
              const [lx, ly] = pt(i, 11.7);
              return (
                <g key={h.slug}>
                  <line x1={cx} y1={cy} x2={x2.toFixed(1)} y2={y2.toFixed(1)} stroke="var(--border)" strokeWidth="0.6" />
                  <text x={lx.toFixed(1)} y={(ly + 3).toFixed(1)} textAnchor="middle" fontSize="9.5" fill="var(--muted-foreground)">
                    {h.label}
                  </text>
                </g>
              );
            })}
            <polygon points={poly} fill="var(--primary)" fillOpacity="0.2" stroke="var(--primary)" strokeWidth="2" />
            {scores.map((v, i) => {
              const [dx, dy] = pt(i, v);
              return <circle key={i} cx={dx.toFixed(1)} cy={dy.toFixed(1)} r="3" fill="var(--primary)" />;
            })}
          </svg>
        </div>

        <div className="md:col-span-6 space-y-2">
          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
            Check off mastery pillars on any topic hub to grow your personal spider web locally in your browser.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {HUBS.map((h, i) => (
              <Link
                key={h.slug}
                href={h.href}
                className="px-2 py-1 rounded-md border border-[var(--border)] bg-[var(--background)] text-[11px] font-mono hover:border-[var(--primary)] transition"
              >
                {h.label}: {scores[i].toFixed(1)}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
