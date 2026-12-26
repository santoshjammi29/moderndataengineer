import React from "react";
import type { Metadata } from "next";
import { AlertCircle } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { LegalPageNav } from "@/components/layout/legal-page-nav";

export const metadata: Metadata = buildPageMetadata({
  title: "Disclaimer & Trademark Notice | Modern Data Engineer",
  description:
    "Independent platform disclaimer, third-party trademark non-affiliation notice, and sponsorship/affiliate disclosure policy.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <div className="min-h-[70vh] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="mineral-surface rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-700 text-white text-xs font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
            <AlertCircle className="w-4 h-4" aria-hidden="true" />
            <span>Trademarks &amp; Disclosures</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            Disclaimer &amp; Trademark Notice
          </h1>
        </header>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">Trademark &amp; Non-Affiliation Notice</h2>
          <p className="max-w-[65ch]">
            Modern Data Engineer is an independent educational platform and is <strong>not affiliated with, endorsed by, or sponsored by</strong> Databricks, Microsoft, Snowflake, Amazon Web Services (AWS), Google Cloud, dbt Labs, Confluent, or the Apache Software Foundation.
          </p>
          <p className="max-w-[65ch] text-sm text-[var(--muted-foreground)]">
            Apache®, Apache Spark®, Spark®, Apache Iceberg™, Apache Kafka®, and Apache Airflow® are trademarks of the Apache Software Foundation. Databricks®, Delta Lake®, Photon™, and Unity Catalog™ are trademarks of Databricks, Inc. Microsoft®, Microsoft Azure®, Microsoft Fabric®, and Power BI® are trademarks of Microsoft Corporation. Snowflake® is a trademark of Snowflake Inc. All other product names and trademarks belong to their respective owners and are used solely for educational identification.
          </p>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">Affiliate &amp; Sponsorship Disclosure</h2>
          <p className="max-w-[65ch]">
            If we publish sponsored content, referral links, or affiliate recommendations, they will be clearly labeled upfront (e.g., <strong>#Ad</strong>, <strong>Sponsored</strong>, or <strong>Affiliate Link</strong>) in accordance with the US FTC Endorsement Guides (16 CFR Part 255) and UK ASA/CAP &amp; CMA guidance.
          </p>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">No Professional Advice Guarantee</h2>
          <p className="max-w-[65ch]">
            Nothing on this website constitutes legal, tax, financial, security certification, or employment-guarantee advice. Always consult qualified professionals and verify vendor documentation before making production or compliance decisions.
          </p>
        </section>

        <LegalPageNav currentPath="/disclaimer" />
      </div>
    </div>
  );
}
