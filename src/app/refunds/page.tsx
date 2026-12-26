import React from "react";
import type { Metadata } from "next";
import { RotateCcw } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { LegalPageNav } from "@/components/layout/legal-page-nav";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund & Digital Delivery Policy | Modern Data Engineer",
  description:
    "Digital product refund policy, UK CCR 2013 Regulation 37 & EU CRD 14-day withdrawal notice for moderndataengineer.uk.",
  path: "/refunds",
});

export default function RefundsPage() {
  return (
    <div className="min-h-[70vh] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="mineral-surface rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-700 text-white text-xs font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Consumer Rights &amp; Refunds</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            Refund &amp; Digital Delivery Policy
          </h1>
          <p className="max-w-[65ch] text-[var(--muted-foreground)] text-sm sm:text-base leading-relaxed text-pretty">
            All core guides, whiteboards, and calculators on <span className="font-mono">moderndataengineer.uk</span> are currently free. When optional paid digital packs, cohorts, or 1:1 sessions are offered, these terms apply.
          </p>
        </header>

        <section className="mineral-card p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[var(--foreground)]/90">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">1. UK &amp; EU 14-Day Digital Content Right</h2>
          <p className="max-w-[65ch]">
            Under the <strong>UK Consumer Contracts Regulations 2013 (Reg. 37)</strong> and the <strong>EU Consumer Rights Directive</strong>, buyers of digital downloads have a statutory 14-day cancellation right <em>unless</em> at checkout they (a) give express prior consent for immediate digital delivery, (b) explicitly acknowledge that the 14-day cancellation right is lost once delivery begins, and (c) receive durable confirmation by email.
          </p>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">2. Defective Files, Duplicate Charges &amp; Support</h2>
          <p className="max-w-[65ch]">
            If you receive a corrupted file, cannot access a purchased bundle, or are accidentally double-charged, email{" "}
            <a href="mailto:santu.jammi@gmail.com" className="underline font-mono text-cyan-700 dark:text-cyan-400 e-ink:text-[#111111]">
              santu.jammi@gmail.com
            </a>{" "}
            within 14 days with your order receipt. We will replace the file, resolve access, or issue a full refund via the checkout provider (Merchant of Record).
          </p>
          <h2 className="text-xl font-semibold text-[var(--foreground)] pt-2">3. 1:1 Consulting &amp; Live Sessions</h2>
          <p className="max-w-[65ch]">
            Bookings made on third-party platforms (e.g., Topmate) follow the rescheduling and cancellation terms displayed at booking time. Please request reschedules at least 24 hours before a scheduled session.
          </p>
        </section>

        <LegalPageNav currentPath="/refunds" />
      </div>
    </div>
  );
}
