"use client";

import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";
import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CURRICULUM_SECTIONS,
  HOME_NAV_ITEM,
  UTILITY_NAV_ITEMS,
  isNavItemActive,
  NavItem,
} from "@/data/navigation-data";
import { useHasMounted } from "@/lib/url-tab-sync";

function groupBySubGroup(items: NavItem[]): Array<{ subGroup?: string; items: NavItem[] }> {
  const clusters: Array<{ subGroup?: string; items: NavItem[] }> = [];
  for (const item of items) {
    const last = clusters[clusters.length - 1];
    if (last && last.subGroup === item.subGroup) {
      last.items.push(item);
    } else {
      clusters.push({ subGroup: item.subGroup, items: [item] });
    }
  }
  return clusters;
}

function AllPagesNavInner() {
  const pathname = usePathname();
  const rawSearchParams = useSearchParams();
  const mounted = useHasMounted();
  const searchParams = mounted ? rawSearchParams : null;
  const searchParamsString = searchParams?.toString();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [currentHash, setCurrentHash] = useState<string>("");
  const navContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncHash = () => setCurrentHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, [pathname, searchParamsString]);

  const openSearch = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
  }, [pathname, searchParamsString]);

  const studioItem = UTILITY_NAV_ITEMS.find((u) => u.id === "studio");
  const isHomeActive = pathname === "/";

  return (
    <div
      ref={navContainerRef}
      className="mineral-nav w-full bg-[var(--mineral-glass-bg,var(--surface-1))] border-b border-[var(--mineral-border,var(--border))] select-none shadow-2xs relative z-20"
    >
      <div className="mx-auto w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none px-3 sm:px-6 lg:px-8 2xl:px-10 py-2.5 space-y-2">
        <div role="search" aria-label="Universal Search Header">
          <button
            type="button"
            onClick={openSearch}
            className="w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--mineral-border,var(--border))] hover:border-blue-500/40 text-left transition-[background-color,border-color] duration-150 group shadow-2xs cursor-pointer"
            aria-label="Universal search across all Q&As, concepts, architecture blueprints, and topics"
          >
            <div className="flex items-center gap-2.5 min-w-0 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
              <Search size={15} className="shrink-0 text-blue-700 dark:text-blue-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-medium truncate">
                {`Search ${formatContentCount(CONTENT_COUNTS.searchDocuments)} learning items, problems, incidents, and concepts...`}
              </span>
            </div>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-semibold rounded-md bg-[var(--surface-1)] text-[var(--muted-foreground)] border border-[var(--border)]">
              ⌘K
            </kbd>
          </button>
        </div>

        <nav
          aria-label="Grouped Pillars Navigation"
          className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1 -mx-1 px-1"
        >
          <Link
            prefetch={false}
            href={HOME_NAV_ITEM.href}
            aria-current={isHomeActive ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 whitespace-nowrap transition-[background-color,color,border-color] duration-150",
              isHomeActive
                ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]"
                : "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
            )}
          >
            <HOME_NAV_ITEM.icon size={13} aria-hidden="true" />
            <span>{HOME_NAV_ITEM.label}</span>
          </Link>

          {CURRICULUM_SECTIONS.map((section) => {
            const sectionActive = section.items.some((item) =>
              isNavItemActive(pathname, searchParams, item, currentHash)
            );
            const isOpen = openDropdown === section.id;
            const clusters = groupBySubGroup(section.items);

            return (
              <div key={section.id} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setOpenDropdown((prev) => (prev === section.id ? null : section.id))}
                  aria-expanded={isOpen}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap transition-[background-color,color,border-color] duration-150 cursor-pointer",
                    sectionActive
                      ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]"
                      : "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                  )}
                >
                  <span>{section.title}</span>
                  <ChevronDown
                    size={12}
                    className={cn("transition-transform duration-200", isOpen && "rotate-180")}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    className="mineral-surface absolute left-0 top-full mt-1.5 w-72 max-h-[70vh] overflow-y-auto rounded-xl bg-[var(--mineral-glass-bg,var(--surface-1))] border border-[var(--mineral-border,var(--border))] shadow-xl p-2 z-50 space-y-2"
                  >
                    {clusters.map((cluster, ci) => (
                      <div key={`${section.id}-${ci}`} className="space-y-1">
                        {cluster.subGroup && (
                          <div className="px-2 pt-1 text-[11px] font-semibold text-[var(--muted-foreground)]">
                            {cluster.subGroup}
                          </div>
                        )}
                        <ul className="space-y-0.5" role="list">
                          {cluster.items.map((item) => {
                            const Icon = item.icon;
                            const active = isNavItemActive(pathname, searchParams, item, currentHash);
                            return (
                              <li key={item.id}>
                                <Link
                                  prefetch={false}
                                  href={item.href}
                                  onClick={() => setOpenDropdown(null)}
                                  aria-current={active ? "page" : undefined}
                                  className={cn(
                                    "flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors",
                                    active
                                      ? "bg-blue-700/15 text-blue-700 dark:text-blue-300 font-semibold e-ink:bg-[#eeebe3] e-ink:text-[#111111]"
                                      : "hover:bg-[var(--surface-2)] text-[var(--foreground)] font-medium"
                                  )}
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <Icon size={13} className="shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                                    <span className="break-words">{item.label}</span>
                                  </span>
                                  {item.pill?.text && (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-[var(--surface-2)] text-[var(--muted-foreground)] border border-[var(--border)] shrink-0">
                                      {item.pill.text}
                                    </span>
                                  )}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {studioItem && (
            <Link
              prefetch={false}
              href={studioItem.href}
              aria-current={pathname === studioItem.href ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 whitespace-nowrap transition-[background-color,color,border-color] duration-150",
                pathname === studioItem.href
                  ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]"
                  : "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
              )}
            >
              <studioItem.icon size={13} aria-hidden="true" />
              <span>{studioItem.label}</span>
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}

export function AllPagesNav() {
  return (
    <Suspense fallback={null}>
      <AllPagesNavInner />
    </Suspense>
  );
}
