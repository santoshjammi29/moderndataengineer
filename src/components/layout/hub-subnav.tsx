"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/url-tab-sync";

export interface HubSubnavItem {
  label: string;
  href: string;
  icon?: React.ElementType;
  badge?: string;
  badgeColor?: string;
}

interface HubSubnavProps {
  hubTitle?: string;
  items: HubSubnavItem[];
  className?: string;
}

function HubSubnavInner({ hubTitle, items, className }: HubSubnavProps) {
  const pathname = usePathname();
  const rawSearchParams = useSearchParams();
  const mounted = useHasMounted();
  const searchParams = mounted ? rawSearchParams : null;

  const isItemActive = (href: string) => {
    const [itemPath, itemQuery] = href.split("?");
    const pathMatches = pathname === itemPath;

    if (!pathMatches) return false;

    if (!itemQuery) {
      const currentTab = searchParams?.get("tab");
      const currentDb = searchParams?.get("db");
      if (!currentTab && !currentDb) return true;
      const otherMatches = items.some((it) => {
        const [, otherQuery] = it.href.split("?");
        if (!otherQuery) return false;
        const otherParams = new URLSearchParams(otherQuery);
        if (currentTab && otherParams.get("tab") === currentTab) return true;
        if (currentDb && otherParams.get("db") === currentDb) return true;
        return false;
      });
      return !otherMatches;
    }

    const itemSearchParams = new URLSearchParams(itemQuery);
    const expectedTab = itemSearchParams.get("tab");
    if (expectedTab) {
      const currentTab = searchParams?.get("tab") || (pathname === "/architecture" ? "scenarios" : null);
      return currentTab === expectedTab;
    }

    const expectedDb = itemSearchParams.get("db");
    if (expectedDb) {
      const currentDb = searchParams?.get("db") || (pathname === "/code-practice" ? "pyspark" : null);
      return currentDb === expectedDb;
    }

    for (const [key, val] of itemSearchParams.entries()) {
      if (searchParams?.get(key) !== val) {
        return false;
      }
    }

    return true;
  };

  return (
    <nav
      className={cn(
        "mineral-well flex items-center gap-1.5 p-1 rounded-xl bg-[var(--mineral-glass-raised,var(--surface-2))] border border-[var(--mineral-border,var(--border))] overflow-x-auto scrollbar-none mb-3 sm:mb-4",
        className
      )}
      aria-label={hubTitle ? `${hubTitle} Navigation` : "Hub Sub-navigation"}
    >
      {hubTitle && (
        <span className="hidden sm:inline-flex items-center px-3 text-xs font-semibold text-[var(--muted-foreground)] shrink-0">
          {hubTitle}:
        </span>
      )}
      {items.map((item) => {
        const active = isItemActive(item.href);
        const Icon = item.icon;

        return (
          <Link
            prefetch={false}
            key={item.href}
            href={item.href}
            scroll={false}
            aria-current={active ? "page" : undefined}
            className={cn(
              "hub-subnav-item flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-[background-color,color,border-color] duration-150 shrink-0 whitespace-nowrap",
              active
                ? "hub-subnav-item-active bg-blue-700 text-white font-semibold shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
                : "hub-subnav-item-idle text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
            )}
          >
            {Icon && (
              <Icon
                size={14}
                className={cn(
                  active
                    ? "text-white e-ink:text-white"
                    : "text-[var(--muted-foreground)]"
                )}
                aria-hidden="true"
              />
            )}
            <span>{item.label}</span>
            {item.badge && (
              <span
                className={cn(
                  "text-[11px] font-semibold px-1.5 py-0.2 rounded-full border leading-tight",
                  active
                    ? "bg-white/20 text-white border-white/30 e-ink:bg-white e-ink:text-[#111111] e-ink:border-[#111111]"
                    : item.badgeColor || "bg-[var(--surface-3)] text-[var(--muted-foreground)] border-[var(--border)]"
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function HubSubnav(props: HubSubnavProps) {
  return (
    <Suspense fallback={null}>
      <HubSubnavInner {...props} />
    </Suspense>
  );
}
