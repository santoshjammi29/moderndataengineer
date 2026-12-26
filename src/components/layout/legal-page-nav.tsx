import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/cookies", label: "Cookies" },
  { href: "/refunds", label: "Refunds" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/contact", label: "Contact" },
  { href: "/security", label: "Security" },
] as const;

export function LegalPageNav({ currentPath }: { currentPath: string }) {
  return (
    <div className="pt-6 border-t border-[var(--mineral-border,var(--border))] space-y-4 text-sm text-[var(--muted-foreground)]">
      <nav aria-label="Legal and compliance pages" className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {LEGAL_LINKS.map((item) => {
          const active = item.href === currentPath;
          return (
            <Link
              key={item.href}
              prefetch={false}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "font-semibold text-[var(--foreground)] underline underline-offset-4"
                  : "hover:text-[var(--foreground)] hover:underline underline-offset-2 transition-colors"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          prefetch={false}
          href="/"
          className="inline-flex items-center gap-1.5 hover:text-[var(--foreground)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <p className="text-xs">
          Last updated: <time dateTime="2026-12-26">26 December 2026</time> · Operated from India
        </p>
      </div>
    </div>
  );
}
