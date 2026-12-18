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
  isSubHrefActive,
  NavItem,
} from "@/data/navigation-data";
import { useHasMounted } from "@/lib/url-tab-sync";

const TOP_ITEMS: NavItem[] = [
  HOME_NAV_ITEM,
  ...CURRICULUM_SECTIONS.flatMap((section) => section.items),
  ...UTILITY_NAV_ITEMS,
];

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

  return (
    <div
      ref={navContainerRef}
      className="w-full bg-[var(--surface-1)] border-b border-[var(--border)] select-none shadow-2xs relative z-20"
    >
      <div className="mx-auto w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none px-3 sm:px-6 lg:px-8 2xl:px-10 py-2.5 space-y-2">
        <div role="search" aria-label="Universal Search Header">
          <button
            type="button"
            onClick={openSearch}
            className="w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] hover:border-blue-500/40 text-left transition-all duration-150 group shadow-2xs cursor-pointer"
            aria-label="Universal search across all Q&As, concepts, architecture blueprints, and topics"
          >
            <div className="flex items-center gap-2.5 min-w-0 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
              <Search size={15} className="shrink-0 text-blue-500 group-hover:scale-110 transition-transform" />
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
          aria-label="All Sections and Subpages Navigation"
          className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1 -mx-1 px-1"
        >
          {TOP_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(pathname, searchParams, item, currentHash);
            const hasSubpages = Boolean(item.subItems && item.subItems.length > 0);
            const isOpen = openDropdown === item.id;

            return (
              <div key={item.id} className="relative shrink-0">
                <div
                  className={cn(
                    "flex items-center rounded-lg border text-xs font-semibold transition-all duration-150",
                    active
                      ? "bg-blue-500/10 text-blue-500 border-blue-500/30"
                      : "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                  )}
                >
                  <Link prefetch={false}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-l-lg hover:text-[var(--foreground)] transition-colors whitespace-nowrap"
                  >
                    <Icon size={13} className={cn(active ? "text-blue-500" : "text-[var(--muted-foreground)]")} />
                    <span>{item.label}</span>
                  </Link>

                  {hasSubpages && (
                    <button
                      type="button"
                      onClick={() => setOpenDropdown((prev) => (prev === item.id ? null : item.id))}
                      className={cn(
                        "p-1.5 rounded-r-lg border-l transition-colors cursor-pointer",
                        active ? "border-blue-500/30 hover:bg-blue-500/20" : "border-[var(--border)] hover:bg-[var(--surface-1)]"
                      )}
                      aria-expanded={isOpen}
                      aria-label={`Show subsections for ${item.label}`}
                    >
                      <ChevronDown size={12} className={cn("transition-transform duration-200", isOpen && "rotate-180")} />
                    </button>
                  )}
                </div>

                {hasSubpages && isOpen && item.subItems && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full mt-1.5 w-64 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] shadow-xl p-1.5 z-50 space-y-0.5"
                  >
                    {item.subItems.map((sub) => {
                      const isSubActive = isSubHrefActive(pathname, searchParams, sub.href, currentHash);
                      return (
                        <Link prefetch={false}
                          key={sub.href}
                          href={sub.href}
                          role="menuitem"
                          onClick={() => setOpenDropdown(null)}
                          className={cn(
                            "flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors",
                            isSubActive
                              ? "bg-blue-500/15 text-blue-500 font-semibold"
                              : "hover:bg-[var(--surface-2)] text-[var(--foreground)] font-medium"
                          )}
                        >
                          <span className="break-words">{sub.label}</span>
                          {sub.badge && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-[var(--surface-2)] text-[var(--muted-foreground)] border border-[var(--border)] shrink-0">
                              {sub.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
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
