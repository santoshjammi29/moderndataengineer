"use client";

import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";
import React, { Suspense } from "react";
import Link from "next/link";
import { Layers, Sparkles, BookOpen, Compass } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { SITEMAP_SECTIONS, RESOURCE_FOOTER_ITEMS, UTILITY_NAV_ITEMS } from "@/data/navigation-data";

function AllPagesFooterInner() {
  return (
    <footer
      className="mt-12 border-t border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)]"
      role="contentinfo"
      aria-label="Platform Sitemap and Resource Footer"
    >
      <div className="mx-auto w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none px-4 py-6 sm:px-6 lg:px-8 2xl:px-10 space-y-6">
        {/* Compact Brand + Live Counts Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link prefetch={false} href="/" className="inline-flex items-center gap-2 hover:text-blue-500 transition-colors">
              <BrandLogo size={24} className="rounded-md" />
              <h3 className="font-semibold text-sm text-[var(--foreground)] tracking-tight">
                Modern Data Engineer
              </h3>
            </Link>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--muted-foreground)] border border-[var(--border)]">
              2026 Edition
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-mono text-[var(--muted-foreground)]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen size={12} className="text-blue-500 shrink-0" />
              <strong className="text-[var(--foreground)]">{formatContentCount(CONTENT_COUNTS.searchDocuments)}</strong>
              <span>Searchable Items</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers size={12} className="text-emerald-500 shrink-0" />
              <strong className="text-[var(--foreground)]">{CONTENT_COUNTS.whiteboards} Whiteboards</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Compass size={12} className="text-purple-500 shrink-0" />
              <strong className="text-[var(--foreground)]">{formatContentCount(CONTENT_COUNTS.companyProfiles)} Companies</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={12} className="text-amber-500 shrink-0" />
              <strong className="text-[var(--foreground)]">{formatContentCount(CONTENT_COUNTS.concepts)} Concepts</strong>
            </span>
          </div>
        </div>

        {/* 5 Ordered Curriculum Sections */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-xs">
          {SITEMAP_SECTIONS.map((section) => (
            <div key={section.id} className="space-y-2">
              <h4 className="font-semibold text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                {section.title}
              </h4>
              <ul className="space-y-1.5">
                {section.pages.map((page) => (
                  <li key={page.id}>
                    <Link prefetch={false}
                      href={page.href}
                      className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors break-words"
                    >
                      {page.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Resource Footer + Utilities + Copyright */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[var(--muted-foreground)] border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-4">
            {UTILITY_NAV_ITEMS.map((u) => (
              <Link prefetch={false} key={u.id} href={u.href} className="hover:text-[var(--foreground)] font-medium transition-colors">
                {u.label}
              </Link>
            ))}
            <span className="opacity-40" aria-hidden="true">·</span>
            {RESOURCE_FOOTER_ITEMS.map((res) => (
              <Link prefetch={false} key={res.id} href={res.href} className="hover:text-[var(--foreground)] font-medium transition-colors">
                {res.label}
              </Link>
            ))}
          </div>
          <p>
            © 2026 Modern Data Engineer (
            <a href="https://moderndataengineer.uk" className="hover:text-[var(--foreground)] underline underline-offset-2">
              moderndataengineer.uk
            </a>
            )
          </p>
        </div>
      </div>
    </footer>
  );
}

export function AllPagesFooter() {
  return (
    <Suspense fallback={null}>
      <AllPagesFooterInner />
    </Suspense>
  );
}
