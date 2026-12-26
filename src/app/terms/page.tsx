import React from "react";
import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { LegalPageNav } from "@/components/layout/legal-page-nav";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use | Modern Data Engineer",
  description:
    "Terms of use, MIT open-source license scope, acceptable use, and governing law (India) for moderndataengineer.uk.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="min-h-[70vh] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="mineral-surface rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-700 text-white text-xs font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Terms &amp; Conditions</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            Terms of Use
          </h1>
          <p className="max-w-[65ch] text-[var(--muted-foreground)] text-sm sm:text-base leading-relaxed text-pretty">
            By accessing or using <span className="font-mono">moderndataengineer.uk</span>, you agree to these terms.
          </p>
        </header>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">1. License (MIT)</h2>
          <p className="max-w-[65ch]">
            Public repository source code and content published in the accompanying GitHub repositories are licensed under the <strong>MIT License</strong> unless a specific file, paid product, or future commercial bundle states otherwise.
          </p>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">2. Acceptable Use</h2>
          <ul className="list-disc list-inside space-y-2 max-w-[65ch]">
            <li>Do not attempt unauthorized access, DDoS, credential stuffing, or automated volumetric scraping that degrades service stability.</li>
            <li>Do not use sandboxed or interactive lab features to process production secrets, regulated PII, or malicious payloads.</li>
            <li>Do not misrepresent official affiliation with Modern Data Engineer or third-party vendors referenced in educational content.</li>
          </ul>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">3. Educational Content &amp; No Warranty</h2>
          <p className="max-w-[65ch]">
            All architecture guides, SQL/PySpark snippets, calculators, and interview materials are provided <strong>&ldquo;as is&rdquo;</strong> for educational purposes only. Always validate configurations, cost estimates, security controls, and queries in non-production environments before deploying to live systems.
          </p>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">4. Paid Products &amp; Third-Party Services</h2>
          <p className="max-w-[65ch]">
            If paid digital packs, cohorts, or consulting sessions are offered via a third-party Merchant of Record (e.g., Polar.sh, Paddle, Gumroad) or booking platform (e.g., Topmate), checkout terms, tax invoices, and refund policies displayed at checkout apply alongside our <a href="/refunds" className="underline">Refund Policy</a>.
          </p>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">5. Governing Law &amp; Jurisdiction</h2>
          <p className="max-w-[65ch]">
            These terms are governed by the laws of <strong>India</strong>, without prejudice to mandatory consumer protection rights that apply in your country of residence (including the UK, EU/EEA, US, Canada, or Brazil).
          </p>
        </section>

        <LegalPageNav currentPath="/terms" />
      </div>
    </div>
  );
}
