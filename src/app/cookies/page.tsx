import React from "react";
import type { Metadata } from "next";
import { Cookie } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { LegalPageNav } from "@/components/layout/legal-page-nav";

export const metadata: Metadata = buildPageMetadata({
  title: "Cookie & Local Storage Notice | Modern Data Engineer",
  description:
    "How moderndataengineer.uk uses cookie-free analytics, browser localStorage, and strictly necessary authentication cookies.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <div className="min-h-[70vh] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="mineral-surface rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-700 text-white text-xs font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
            <Cookie className="w-4 h-4" aria-hidden="true" />
            <span>PECR / DUAA 2025 &amp; ePrivacy Notice</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            Cookie &amp; Local Storage Notice
          </h1>
          <p className="max-w-[65ch] text-[var(--muted-foreground)] text-sm sm:text-base leading-relaxed text-pretty">
            We do <strong>not</strong> use advertising, retargeting, or cross-site tracking cookies. Because we use cookie-free analytics and strictly necessary storage only, no intrusive consent popup is currently required.
          </p>
        </header>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">Storage Technologies Used</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--mineral-border,var(--border))]">
                  <th className="py-2 pr-4 font-semibold text-[var(--foreground)]">Name / Category</th>
                  <th className="py-2 pr-4 font-semibold text-[var(--foreground)]">Type</th>
                  <th className="py-2 font-semibold text-[var(--foreground)]">Purpose &amp; Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--mineral-border,var(--border))]/60">
                <tr>
                  <td className="py-2 pr-4 font-medium">Theme, scale &amp; study prefs</td>
                  <td className="py-2 pr-4 font-mono text-xs">localStorage</td>
                  <td className="py-2">Saves Dark/Light/Grey/E-Ink theme, text size, bookmarks, and progress locally on your device.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Chunk-error recovery guard</td>
                  <td className="py-2 pr-4 font-mono text-xs">sessionStorage</td>
                  <td className="py-2">Prevents infinite reload loops if a new deployment updates static assets while a tab is open.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Clerk auth *(only when signed in)*</td>
                  <td className="py-2 pr-4 font-mono text-xs">Cookie (__session)</td>
                  <td className="py-2">Strictly necessary to maintain an authenticated session.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Cloudflare Web Analytics</td>
                  <td className="py-2 pr-4">Cookie-free</td>
                  <td className="py-2">Aggregate, non-fingerprinting traffic &amp; performance metrics. No cookies stored on your browser.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="max-w-[65ch] text-sm text-[var(--muted-foreground)]">
            You can clear <span className="font-mono">localStorage</span> and cookies at any time in your browser settings. If we ever introduce optional non-essential analytics or advertising pixels in the future, we will deploy prior opt-in consent controls before loading them.
          </p>
        </section>

        <LegalPageNav currentPath="/cookies" />
      </div>
    </div>
  );
}
