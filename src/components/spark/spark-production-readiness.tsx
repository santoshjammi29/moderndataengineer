"use client";

import Link from "next/link";
import { ArrowRight, Calculator, GitBranch, ShieldCheck, Wrench } from "lucide-react";
import { SparkWavesCalculator } from "@/components/calculators/spark-waves-calculator";

const SECURITY_CHECKS = [
  "spark.authenticate=true & spark.io.encryption.enabled=true",
  "spark.network.crypto.enabled=true & spark.ssl.enabled=true",
  "spark.redact.regex configured to scrub secrets from UI/logs",
  "Unity Catalog External Locations / Managed Identity (zero static keys)",
  "DecimalType(18, 2) + ROUND_HALF_EVEN for monetary columns",
];

const GITOPS_CHECKS = [
  "Versioned Python wheel (.whl) built from pyproject.toml + uv.lock",
  "Databricks Asset Bundles (databricks.yml) with dev/staging/prod",
  "Production jobs execute via run_as Service Principal (never personal PAT)",
  "Keyless GitHub Actions OIDC deploy + gitleaks/ruff/pytest PR gates",
  "Delta Time Travel rollback ready (RESTORE TABLE ... TO VERSION AS OF)",
];

const RUNBOOK_LINKS = [
  {
    title: "Secret exposed in Spark UI / logs",
    action: "Rotate key in Key Vault immediately, audit system.access.audit, enforce spark.redact.regex.",
  },
  {
    title: "Unencrypted shuffle spill finding",
    action: "Restart cluster under hardened policy enforcing spark.io.encryption.enabled=true.",
  },
  {
    title: "Broken DABs prod deployment",
    action: "Stop UI hot-edits; validate bundle -t prod and redeploy last known-good Git SHA.",
  },
  {
    title: "2x+ DBU cost spike",
    action: "Check idle all-purpose clusters, skew tail waves, Photon-on-UDF misuse, and spill loops.",
  },
];

export function SparkProductionReadiness() {
  return (
    <section
      aria-labelledby="spark-prod-readiness-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 border-t border-[var(--border)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-[11px] font-semibold e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Production Readiness
          </div>
          <h2 id="spark-prod-readiness-heading" className="text-xl sm:text-2xl font-bold tracking-tight text-balance">
            PySpark Security, GitOps, FinOps &amp; SEV-1 Triage
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] max-w-3xl text-pretty">
            Hardening baseline covering Zero Trust Spark encryption, Databricks Asset Bundles (DABs) CI/CD,
            execution wave FinOps sizing, and rapid incident recovery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/labs?tool=finops"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] font-medium hover:border-[var(--primary)] transition"
          >
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            Photon Break-Even Lab
          </Link>
          <a
            href="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark/labs/e2e_ledger_pipeline"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-700 text-white font-medium hover:bg-sky-800 transition e-ink:bg-transparent e-ink:border e-ink:border-[var(--border)] e-ink:text-[var(--foreground)]"
          >
            E2E Ledger Repo Lab <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2.5 min-w-0">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            Security &amp; Compliance Baseline
          </h3>
          <ul className="space-y-1.5 text-xs text-[var(--muted-foreground)] leading-relaxed list-disc pl-4">
            {SECURITY_CHECKS.map((item) => (
              <li key={item} className="[overflow-wrap:anywhere]">{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2.5 min-w-0">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
            GitOps &amp; DABs Automation
          </h3>
          <ul className="space-y-1.5 text-xs text-[var(--muted-foreground)] leading-relaxed list-disc pl-4">
            {GITOPS_CHECKS.map((item) => (
              <li key={item} className="[overflow-wrap:anywhere]">{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2.5 min-w-0">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" aria-hidden="true" />
            Runbook 07 · SEV-1 Quick Triage
          </h3>
          <ul className="space-y-2 text-xs leading-relaxed">
            {RUNBOOK_LINKS.map((rb) => (
              <li key={rb.title} className="[overflow-wrap:anywhere]">
                <span className="font-semibold text-[var(--foreground)]">{rb.title}:</span>{" "}
                <span className="text-[var(--muted-foreground)]">{rb.action}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-bold">Interactive Spark Execution Wave &amp; Tail-Slot Sizer</h3>
        <SparkWavesCalculator />
      </div>
    </section>
  );
}
