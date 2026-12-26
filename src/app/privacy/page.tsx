import React from "react";
import type { Metadata } from "next";
import { Shield } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { LegalPageNav } from "@/components/layout/legal-page-nav";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy | Modern Data Engineer",
  description:
    "How moderndataengineer.uk handles data across India (DPDP Act 2023 & Rules 2025), UK/EU GDPR, CCPA/CPRA, Quebec Law 25, and Brazil LGPD.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="min-h-[70vh] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="mineral-surface rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-700 text-white text-xs font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>Global Privacy Notice</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            Privacy Policy
          </h1>
          <p className="max-w-[65ch] text-[var(--muted-foreground)] text-sm sm:text-base leading-relaxed text-pretty">
            Modern Data Engineer (<span className="font-mono">moderndataengineer.uk</span>) is an independent educational platform operated from India. We design for minimal data collection and do not run third-party advertising trackers.
          </p>
        </header>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">1. Data Controller &amp; Grievance Contact</h2>
          <p className="max-w-[65ch]">
            <strong>Operator:</strong> Santosh Jammi / Modern Data Engineer (India)
            <br />
            <strong>Privacy &amp; Grievance Email:</strong>{" "}
            <a href="mailto:santu.jammi@gmail.com" className="underline font-mono text-sky-700 dark:text-sky-400 e-ink:text-[#111111]">
              santu.jammi@gmail.com
            </a>
            <br />
            <strong>Response Target:</strong> Acknowledgement within 48 hours; formal data requests addressed within 30 days (1 calendar month under UK/EU GDPR, with applicable statutory extensions/clarifications).
          </p>
        </section>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">2. What Data We Collect</h2>
          <ul className="list-disc list-inside space-y-2 max-w-[65ch]">
            <li><strong>Browsing without an account:</strong> No personal profile is created. Preferences (theme, text scale, local bookmarks/progress) stay in your browser&apos;s <span className="font-mono">localStorage</span>.</li>
            <li><strong>Aggregate analytics:</strong> When enabled, Cloudflare Web Analytics collects cookie-free, non-fingerprinting page-view and Core Web Vitals metrics.</li>
            <li><strong>Optional sign-in &amp; synced progress:</strong> If authentication (Clerk) is enabled and you sign in, we process your account identifier, email address, and optional study progress/bookmarks stored in Upstash Redis with TTL controls. You may delete synced progress at any time via <span className="font-mono">DELETE /api/progress</span> or by emailing us.</li>
            <li><strong>Security &amp; edge logs:</strong> Standard HTTP request metadata (IP address, user agent, timestamp) processed transiently by Cloudflare for DDoS mitigation, rate limiting, and service reliability.</li>
          </ul>
        </section>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">3. Subprocessors &amp; International Transfers</h2>
          <p className="max-w-[65ch]">
            We rely on vetted infrastructure providers who may process data outside your country of residence under their respective Data Processing Addenda (DPAs) and Standard Contractual Clauses (SCCs) where applicable:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--mineral-border,var(--border))]">
                  <th className="py-2 pr-4 font-semibold text-[var(--foreground)]">Provider</th>
                  <th className="py-2 pr-4 font-semibold text-[var(--foreground)]">Purpose</th>
                  <th className="py-2 font-semibold text-[var(--foreground)]">Cookies / Storage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--mineral-border,var(--border))]/60">
                <tr>
                  <td className="py-2 pr-4 font-medium">Cloudflare, Inc.</td>
                  <td className="py-2 pr-4">Edge hosting, Workers, R2 artifacts, WAF, cookie-free Web Analytics</td>
                  <td className="py-2">No analytics cookies; strictly necessary security tokens if challenged</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Clerk, Inc. *(when enabled)*</td>
                  <td className="py-2 pr-4">User authentication &amp; session management</td>
                  <td className="py-2">Strictly necessary auth cookies (e.g., <span className="font-mono">__session</span>)</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Upstash, Inc. *(when enabled)*</td>
                  <td className="py-2 pr-4">Synced study progress &amp; distributed rate limiting</td>
                  <td className="py-2">Server-side Redis (30-day TTL for anonymous progress hashes)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] max-w-[65ch]">
            We do not sell or share personal information for cross-context behavioral advertising.
          </p>
        </section>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">4. Your Regional Privacy Rights</h2>
          <ul className="list-disc list-inside space-y-2 max-w-[65ch]">
            <li><strong>India (DPDP Act 2023 &amp; Rules 2025):</strong> Right to access, correction/erasure, grievance redressal, and nomination. Contact our grievance email above to exercise any right.</li>
            <li><strong>UK &amp; EU/EEA (UK GDPR, DUAA 2025 &amp; EU GDPR):</strong> Right to access, rectify, erase, restrict, object, port data, and withdraw consent, plus the right to complain to your supervisory authority (e.g., UK ICO or EU DPA).</li>
            <li><strong>US (CCPA/CPRA &amp; State Laws):</strong> Right to know, delete, correct, and non-discrimination. We do not sell personal data and respect Global Privacy Control (GPC) signals.</li>
            <li><strong>Canada (PIPEDA / Quebec Law 25) &amp; Brazil (LGPD):</strong> Right to access, correct, delete, or request portability where applicable.</li>
          </ul>
          <h3 className="text-base font-semibold text-[var(--foreground)] pt-2">Data Breach Notification</h3>
          <p className="max-w-[65ch]">
            In the event of a qualifying personal data breach, we follow applicable statutory timelines, including 72-hour notification to competent authorities (e.g., UK ICO / EU DPAs under Art. 33) and affected individuals where required.
          </p>
        </section>

        <LegalPageNav currentPath="/privacy" />
      </div>
    </div>
  );
}
