"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";
import { BrandLogo } from "@/components/ui/brand-logo";
import { SITEMAP_SECTIONS, RESOURCE_FOOTER_ITEMS, UTILITY_NAV_ITEMS } from "@/data/navigation-data";

function AllPagesFooterInner() {
  return (
    <footer
      className="editorial-footer mineral-nav mt-16 border-t border-[var(--mineral-border,var(--border))] e-ink:border-[#111111]"
      role="contentinfo"
      aria-label="Platform Sitemap and Resource Footer"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Logo Mark + Mission + Clean Stat Chips */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link prefetch={false} href="/" className="inline-flex items-center gap-3 hover:opacity-90 transition-opacity">
                <span className="p-1.5 rounded-lg bg-white e-ink:border e-ink:border-[#111111] inline-flex items-center justify-center shrink-0">
                  <BrandLogo size={24} className="rounded-sm" />
                </span>
                <span className="font-black text-lg tracking-tight">
                  Modern Data Engineer
                </span>
              </Link>
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-[var(--mineral-glass-raised,var(--surface-2))] border border-[var(--mineral-border,var(--border))] text-[var(--foreground)] e-ink:bg-[#eeebe3] e-ink:border-[#111111]/30 e-ink:text-[#111111]">
                2026 Edition
              </span>
            </div>
            <p className="text-sm opacity-85 leading-relaxed max-w-xs">
              A calm, visual-first workbench for learning lakehouse architecture, practising real production drills, and preparing for senior interviews.
            </p>
            <dl className="flex flex-wrap items-center gap-2 text-[11px] font-mono opacity-90">
              <div className="inline-flex items-center gap-1 rounded-md border border-[var(--mineral-border,var(--border))] px-2 py-0.5">
                <dt className="sr-only">Searchable Items</dt>
                <dd>
                  <strong>{formatContentCount(CONTENT_COUNTS.searchDocuments)}</strong> items
                </dd>
              </div>
              <div className="inline-flex items-center gap-1 rounded-md border border-[var(--mineral-border,var(--border))] px-2 py-0.5">
                <dt className="sr-only">Whiteboards</dt>
                <dd>{CONTENT_COUNTS.whiteboards} whiteboards</dd>
              </div>
              <div className="inline-flex items-center gap-1 rounded-md border border-[var(--mineral-border,var(--border))] px-2 py-0.5">
                <dt className="sr-only">Company Profiles</dt>
                <dd>{formatContentCount(CONTENT_COUNTS.companyProfiles)} companies</dd>
              </div>
              <div className="inline-flex items-center gap-1 rounded-md border border-[var(--mineral-border,var(--border))] px-2 py-0.5">
                <dt className="sr-only">Concepts</dt>
                <dd>{formatContentCount(CONTENT_COUNTS.concepts)} concepts</dd>
              </div>
            </dl>
          </div>

          {/* Right: 5 Canonical Pillar Columns covering all live routes */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-xs">
            {SITEMAP_SECTIONS.map((section) => (
              <div key={section.id} className="space-y-3 min-w-0">
                <h4 className="font-semibold text-xs opacity-90">
                  {section.title}
                </h4>
                <ul className="space-y-2" role="list">
                  {section.pages.map((page) => (
                    <li key={page.id}>
                      <Link
                        prefetch={false}
                        href={page.href}
                        className="opacity-85 hover:opacity-100 hover:underline underline-offset-2 transition-opacity [overflow-wrap:anywhere]"
                      >
                        {page.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Utility + Resources + Copyright Row */}
        <div className="pt-6 border-t border-[var(--mineral-border,var(--border))] e-ink:border-[#111111]/25 space-y-4 text-xs opacity-90">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5">
              {UTILITY_NAV_ITEMS.map((u) => (
                <Link prefetch={false} key={u.id} href={u.href} className="hover:opacity-100 hover:underline underline-offset-2 font-medium">
                  {u.label}
                </Link>
              ))}
              {RESOURCE_FOOTER_ITEMS.map((res) => (
                <Link prefetch={false} key={res.id} href={res.href} className="hover:opacity-100 hover:underline underline-offset-2 font-medium">
                  {res.label}
                </Link>
              ))}
            </div>
            <p>
              © 2026 Modern Data Engineer (
              <a href="https://moderndataengineer.uk" className="hover:opacity-100 underline underline-offset-2">
                moderndataengineer.uk
              </a>
              )
            </p>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-[11px] opacity-85">
            <nav aria-label="Legal and compliance" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <Link prefetch={false} href="/privacy" className="hover:opacity-100 hover:underline underline-offset-2">Privacy</Link>
              <Link prefetch={false} href="/terms" className="hover:opacity-100 hover:underline underline-offset-2">Terms</Link>
              <Link prefetch={false} href="/cookies" className="hover:opacity-100 hover:underline underline-offset-2">Cookies</Link>
              <Link prefetch={false} href="/refunds" className="hover:opacity-100 hover:underline underline-offset-2">Refunds</Link>
              <Link prefetch={false} href="/accessibility" className="hover:opacity-100 hover:underline underline-offset-2">Accessibility</Link>
              <Link prefetch={false} href="/disclaimer" className="hover:opacity-100 hover:underline underline-offset-2">Disclaimer</Link>
              <Link prefetch={false} href="/contact" className="hover:opacity-100 hover:underline underline-offset-2">Contact</Link>
            </nav>
            <p className="text-left md:text-right">
              Independent educational platform operated from India · Not affiliated with Databricks, Microsoft, Snowflake, AWS, Google, or ASF.
            </p>
          </div>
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
