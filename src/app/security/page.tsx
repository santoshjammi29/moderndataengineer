import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Mail, AlertTriangle, Lock, Eye, FileText } from "lucide-react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Security Policy & Responsible Disclosure | Modern Data Engineer",
  description: "Security policy, vulnerability reporting guidelines, and responsible disclosure terms for moderndataengineer.uk.",
  path: "/security",
});

export default function SecurityPage() {
  return (
    <div className="min-h-[70vh] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="mineral-surface rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Vulnerability Disclosure &amp; Security Policy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            Security &amp; Responsible Disclosure Policy
          </h1>
          <p className="max-w-[65ch] text-[var(--muted-foreground)] text-sm sm:text-base leading-relaxed text-pretty">
            We prioritize the security and confidentiality of our data systems and learners. If you discover a vulnerability, we encourage prompt and responsible disclosure.
          </p>
        </header>

        {/* Section 1: Reporting */}
        <section className="mineral-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111]">
            <Mail className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-[var(--foreground)]">Reporting a Security Vulnerability</h2>
          </div>
          <p className="max-w-[65ch] text-[var(--foreground)]/90 text-sm sm:text-base leading-relaxed">
            Please report any security findings directly to our administrative team at{" "}
            <a
              href="mailto:santu.jammi@gmail.com"
              className="text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] underline hover:opacity-80 font-mono font-medium"
            >
              santu.jammi@gmail.com
            </a>
            . We will review and acknowledge all submissions within 48 hours.
          </p>
          <div className="mineral-well rounded-xl p-4 font-mono text-xs text-[var(--foreground)] space-y-1 overflow-x-auto">
            <p className="text-[var(--muted-foreground)]"># Standard security.txt endpoint</p>
            <p>Canonical: https://moderndataengineer.uk/.well-known/security.txt</p>
            <p>Contact: mailto:santu.jammi@gmail.com</p>
            <p>Preferred-Languages: en</p>
          </div>
        </section>

        {/* Section 2: Ground Rules & Scope */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="mineral-card p-6 space-y-3 min-w-0">
            <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 e-ink:text-[#111111]">
              <Eye className="w-5 h-5" aria-hidden="true" />
              <h3 className="font-semibold text-[var(--foreground)]">In Scope</h3>
            </div>
            <ul className="text-sm text-[var(--foreground)]/90 space-y-2 list-disc list-inside leading-relaxed">
              <li>https://moderndataengineer.uk</li>
              <li>Authentication &amp; authorization flaws</li>
              <li>Serverless API endpoint security vulnerabilities</li>
              <li>Cross-Site Scripting (XSS) and injection vectors</li>
              <li>Data exposure or broken access controls</li>
            </ul>
          </div>

          <div className="mineral-card p-6 space-y-3 min-w-0">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 e-ink:text-[#111111]">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              <h3 className="font-semibold text-[var(--foreground)]">Out of Scope</h3>
            </div>
            <ul className="text-sm text-[var(--foreground)]/90 space-y-2 list-disc list-inside leading-relaxed">
              <li>Denial of Service (DoS / DDoS) attacks</li>
              <li>Social engineering or phishing targeting operators</li>
              <li>Spam, automated volumetric fuzzing, or scraping</li>
              <li>Issues in third-party CDN or DNS infrastructure</li>
            </ul>
          </div>
        </section>

        {/* Section 3: Safe Harbor */}
        <section className="mineral-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-indigo-700 dark:text-indigo-400 e-ink:text-[#111111]">
            <Lock className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-[var(--foreground)]">Safe Harbor &amp; Commitment</h2>
          </div>
          <p className="max-w-[65ch] text-[var(--foreground)]/90 text-sm sm:text-base leading-relaxed">
            We will not pursue legal action against researchers who make a good-faith effort to avoid privacy violations, data destruction, and service degradation, and who allow reasonable time for remediation before any public disclosure.
          </p>
        </section>

        {/* Footer Navigation */}
        <div className="pt-4 border-t border-[var(--mineral-border,var(--border))] flex flex-wrap justify-between items-center gap-3 text-sm text-[var(--muted-foreground)]">
          <Link
            prefetch={false}
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-[var(--foreground)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <a
            href="/.well-known/security.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111] hover:underline font-medium"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            View security.txt
          </a>
        </div>
      </div>
    </div>
  );
}
