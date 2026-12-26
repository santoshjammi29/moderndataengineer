import React from "react";
import type { Metadata } from "next";
import { Accessibility } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { LegalPageNav } from "@/components/layout/legal-page-nav";

export const metadata: Metadata = buildPageMetadata({
  title: "Accessibility Statement | Modern Data Engineer",
  description:
    "WCAG 2.2 AA accessibility commitment, EAA / UK Equality Act 2010 / ADA alignment, and feedback channel for moderndataengineer.uk.",
  path: "/accessibility",
});

export default function AccessibilityPage() {
  return (
    <div className="min-h-[70vh] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="mineral-surface rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
            <Accessibility className="w-4 h-4" aria-hidden="true" />
            <span>WCAG 2.2 AA Target</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            Accessibility Statement
          </h1>
          <p className="max-w-[65ch] text-[var(--muted-foreground)] text-sm sm:text-base leading-relaxed text-pretty">
            Modern Data Engineer is committed to making technical education usable for everyone, targeting <strong>WCAG 2.2 Level AA</strong> across our web hubs in alignment with the EU European Accessibility Act (Directive 2019/882), UK Equality Act 2010, and US ADA guidance.
          </p>
        </header>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">Accessibility Features Built In</h2>
          <ul className="list-disc list-inside space-y-2 max-w-[65ch]">
            <li>Four reading themes (<strong>Dark</strong>, <strong>Light</strong>, <strong>Grey</strong>, and high-contrast <strong>E-Ink</strong>) plus forced-colors support.</li>
            <li>Skip-to-content navigation, semantic landmarks, visible <span className="font-mono">:focus-visible</span> rings, and keyboard-accessible modals/lightboxes.</li>
            <li>Automated Playwright contrast and typography checks covering the 11px floor and WCAG contrast ratios.</li>
            <li>Respect for <span className="font-mono">prefers-reduced-motion</span> and responsive text wrapping without horizontal overflow.</li>
          </ul>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">Known Limitations &amp; Feedback</h2>
          <p className="max-w-[65ch]">
            Some older hand-drawn whiteboard diagrams and complex interactive simulators may carry dense visual labels. If you encounter an accessibility barrier or need content in an alternative format, please email{" "}
            <a href="mailto:santu.jammi@gmail.com" className="underline font-mono text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111]">
              santu.jammi@gmail.com
            </a>{" "}
            with the page URL and issue description. We aim to respond within 48 hours.
          </p>
        </section>

        <LegalPageNav currentPath="/accessibility" />
      </div>
    </div>
  );
}
