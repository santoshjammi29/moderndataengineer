import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, Globe } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { LegalPageNav } from "@/components/layout/legal-page-nav";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact | Modern Data Engineer",
  description:
    "Contact Modern Data Engineer for support, privacy/grievance requests, accessibility feedback, or partnership inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="min-h-[70vh] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="mineral-surface rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-700 text-white text-xs font-medium e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Direct Contact</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            Contact Modern Data Engineer
          </h1>
          <p className="max-w-[65ch] text-[var(--muted-foreground)] text-sm sm:text-base leading-relaxed text-pretty">
            Reach out for technical corrections, privacy/DPDP/GDPR requests, accessibility feedback, security reports, or collaboration inquiries.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="mineral-card p-6 space-y-3 min-w-0">
            <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 e-ink:text-[#111111]">
              <Mail className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-semibold text-[var(--foreground)]">Email</h2>
            </div>
            <p className="text-sm text-[var(--foreground)]/90 leading-relaxed">
              <a
                href="mailto:santu.jammi@gmail.com"
                className="underline font-mono font-medium text-sky-700 dark:text-sky-400 e-ink:text-[#111111]"
              >
                santu.jammi@gmail.com
              </a>
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              Typical acknowledgement within 48 hours.
            </p>
          </div>

          <div className="mineral-card p-6 space-y-3 min-w-0">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111]">
              <MapPin className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-semibold text-[var(--foreground)]">Operating Jurisdiction</h2>
            </div>
            <p className="text-sm text-[var(--foreground)]/90 leading-relaxed">
              Santosh Jammi · Modern Data Engineer
              <br />
              Operated from <strong>India</strong>
            </p>
            <p className="text-xs text-[var(--muted-foreground)] inline-flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Serving learners globally via moderndataengineer.uk</span>
            </p>
          </div>
        </section>

        <LegalPageNav currentPath="/contact" />
      </div>
    </div>
  );
}
