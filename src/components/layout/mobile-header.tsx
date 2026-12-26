"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef, useMemo, Suspense } from "react";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { ThemeCycleButton, ThemeSegmentedPills } from "@/components/ui/theme-switcher";
import { TextSizeQuickToggle, TextSizeSegmentedPills } from "@/components/ui/text-size-controller";
import { KbdShortcut } from "@/components/ui/kbd-shortcut";
import { ArrowRight, Search, Menu, X, ChevronDown, User } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utils";
import {
  MOBILE_MORE_GROUPS,
  isSubHrefActive,
  isNavItemActive,
  hasActiveSubItem,
  NavItem,
} from "@/data/navigation-data";
import { useHasMounted } from "@/lib/url-tab-sync";

const badgeVariants: Record<string, string> = {
  easy: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  medium: "bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  hard: "bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  architect: "bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  new: "bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 border-cyan-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  info: "bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
};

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

function MobileHeaderInner() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const rawSearchParams = useSearchParams();
  const mounted = useHasMounted();
  const searchParams = mounted ? rawSearchParams : null;
  const searchParamsKey = searchParams?.toString() ?? "";
  const drawerRef = useRef<HTMLDivElement>(null);

  const [manualExpanded, setManualExpanded] = useState<Record<string, boolean>>({});
  const [manualSubGroups, setManualSubGroups] = useState<Record<string, boolean>>({});
  const [defaultExpanded, setDefaultExpanded] = useState<boolean>(true);
  const [currentHash, setCurrentHash] = useState<string>("");

  useEffect(() => {
    const syncHash = () => setCurrentHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, [pathname, searchParamsKey]);

  useEffect(() => {
    try {
      const savedDefault = localStorage.getItem("sidebar-default-expanded");
      if (savedDefault === "false") setDefaultExpanded(false);
      else if (savedDefault === "true") setDefaultExpanded(true);
      const savedExpanded = localStorage.getItem("sidebar-expanded-groups");
      if (savedExpanded) {
        const parsed = JSON.parse(savedExpanded);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setManualExpanded(parsed);
        }
      }
    } catch {}
  }, []);

  const itemsWithSub = useMemo(() => {
    return MOBILE_MORE_GROUPS.flatMap((g) => g.items).filter((i) => i.subItems && i.subItems.length > 0);
  }, []);

  const subGroupKeys = useMemo(() => {
    const keys: string[] = [];
    for (const g of MOBILE_MORE_GROUPS) {
      for (const cluster of groupBySubGroup(g.items)) {
        if (cluster.subGroup) {
          keys.push(`${g.id}:${cluster.subGroup}`);
        }
      }
    }
    return keys;
  }, []);

  const isItemExpanded = (item: NavItem) => {
    if (manualExpanded[item.href] !== undefined) {
      return manualExpanded[item.href];
    }
    return defaultExpanded;
  };

  const isSubClusterExpanded = (groupId: string, subGroupName: string, clusterItems: NavItem[]) => {
    const key = `${groupId}:${subGroupName}`;
    if (manualSubGroups[key] !== undefined) {
      return manualSubGroups[key];
    }
    const hasActiveChild = clusterItems.some((item) => isNavItemActive(pathname, searchParams, item, currentHash));
    return hasActiveChild || defaultExpanded;
  };

  const toggleSubCluster = (groupId: string, subGroupName: string) => {
    const key = `${groupId}:${subGroupName}`;
    setManualSubGroups((prev) => {
      const current = prev[key] !== undefined ? prev[key] : defaultExpanded;
      return { ...prev, [key]: !current };
    });
  };

  const areAllExpanded = useMemo(() => {
    const itemsExpanded = itemsWithSub.every((i) =>
      manualExpanded[i.href] !== undefined ? manualExpanded[i.href] : defaultExpanded
    );
    const clustersExpanded = subGroupKeys.every((k) =>
      manualSubGroups[k] !== undefined ? manualSubGroups[k] : defaultExpanded
    );
    return itemsExpanded && clustersExpanded;
  }, [itemsWithSub, subGroupKeys, manualExpanded, manualSubGroups, defaultExpanded]);

  const toggleItemExpanded = (href: string) => {
    setManualExpanded((prev) => {
      const current = prev[href] !== undefined ? prev[href] : defaultExpanded;
      const next = {
        ...prev,
        [href]: !current,
      };
      try {
        localStorage.setItem("sidebar-expanded-groups", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleAllSubpages = () => {
    const nextState = !areAllExpanded;
    const newMap: Record<string, boolean> = {};
    itemsWithSub.forEach((i) => {
      newMap[i.href] = nextState;
    });
    const newClusterMap: Record<string, boolean> = {};
    subGroupKeys.forEach((k) => {
      newClusterMap[k] = nextState;
    });
    setManualExpanded(newMap);
    setManualSubGroups(newClusterMap);
    setDefaultExpanded(nextState);
    try {
      localStorage.setItem("sidebar-expanded-groups", JSON.stringify(newMap));
      localStorage.setItem("sidebar-default-expanded", String(nextState));
    } catch {}
  };

  useFocusTrap(drawerRef, drawerOpen, () => setDrawerOpen(false));

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname, searchParamsKey]);

  useEffect(() => {
    const handleOpenMenu = () => setDrawerOpen(true);
    window.addEventListener("open-mobile-menu", handleOpenMenu);
    return () => window.removeEventListener("open-mobile-menu", handleOpenMenu);
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const openSearch = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  const isItemActive = (item: NavItem) => {
    return isNavItemActive(pathname, searchParams, item, currentHash);
  };

  const renderDrawerItem = (item: NavItem) => {
    const active = isItemActive(item);
    const expanded = isItemExpanded(item);
    const Icon = item.icon;
    const hasChildren = Boolean(item.subItems && item.subItems.length > 0);
    const childActive =
      expanded && hasChildren && hasActiveSubItem(pathname, searchParams, item, currentHash);
    const isLeafActive = active && !childActive;

    return (
      <li key={item.href} className="space-y-0.5">
        <div className="flex items-center justify-between w-full">
          <Link
            prefetch={false}
            href={item.href}
            onClick={() => setDrawerOpen(false)}
            aria-current={isLeafActive ? "page" : undefined}
            className={cn(
              "flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-[background-color,color] flex-1 min-w-0",
              isLeafActive
                ? "bg-blue-700 text-white font-semibold shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
                : active
                ? "text-[var(--foreground)] font-semibold bg-[var(--surface-2)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <Icon
                size={16}
                className={cn(
                  isLeafActive
                    ? "text-white e-ink:text-white"
                    : "text-blue-700 dark:text-blue-400 e-ink:text-[#111111] shrink-0"
                )}
                aria-hidden="true"
              />
              <span className="break-words whitespace-normal leading-snug">{item.label}</span>
            </div>
            {item.pill && (
              <span
                className={cn(
                  "text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                  isLeafActive
                    ? "bg-white/20 text-white border-white/30 e-ink:bg-white e-ink:text-[#111111] e-ink:border-[#111111]"
                    : badgeVariants[item.pill.variant]
                )}
              >
                {item.pill.text}
              </span>
            )}
          </Link>

          {hasChildren && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleItemExpanded(item.href);
              }}
              className="p-2 rounded-lg hover:bg-[var(--surface-2)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer shrink-0 ml-1"
              aria-label={expanded ? `Collapse ${item.label} subpages` : `Expand ${item.label} subpages`}
              aria-expanded={expanded}
            >
              <ChevronDown
                size={14}
                className={cn(
                  "transition-transform duration-200",
                  expanded ? "rotate-0 text-blue-600 dark:text-blue-400" : "-rotate-90 text-[var(--muted-foreground)]"
                )}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {expanded && hasChildren && item.subItems && (
          <ul className="ml-5 pl-2.5 border-l-2 border-blue-500/25 e-ink:border-[#111111]/40 my-1 space-y-1" role="list">
            {item.subItems.map((sub) => {
              const isSubActive = isSubHrefActive(pathname, searchParams, sub.href, currentHash);
              return (
                <li key={sub.href}>
                  <Link
                    prefetch={false}
                    href={sub.href}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={isSubActive ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-[background-color,color]",
                      isSubActive
                        ? "bg-blue-700/15 text-blue-700 dark:text-blue-300 font-semibold e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn(
                          "w-1.5 h-1.5 rounded-full shrink-0 transition-transform",
                          isSubActive
                            ? "bg-blue-700 dark:bg-blue-400 scale-125 e-ink:bg-[#111111]"
                            : "bg-[var(--muted-foreground)]/35"
                        )}
                        aria-hidden="true"
                      />
                      <span className="break-words">{sub.label}</span>
                    </div>
                    {sub.badge && (
                      <span
                        className={cn(
                          "text-[11px] font-mono px-1.5 py-0.2 rounded shrink-0",
                          isSubActive
                            ? "bg-blue-500/20 text-blue-700 dark:text-blue-300 font-bold e-ink:bg-white e-ink:text-[#111111]"
                            : "bg-[var(--surface-3)] text-[var(--muted-foreground)]"
                        )}
                      >
                        {sub.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  };

  return (
    <>
      <header
        className={cn(
          "mineral-nav lg:hidden sticky top-0 z-40 flex items-center justify-between h-14 px-3 sm:px-4",
          "bg-[var(--mineral-glass-bg,var(--glass-bg))] backdrop-blur-xl border-b border-[var(--mineral-border,var(--glass-border))]"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="p-2 rounded-xl text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors shrink-0 cursor-pointer"
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>

          <Link prefetch={false} href="/" className="flex items-center gap-2.5 min-w-0" title="Modern Data Engineer">
            <BrandLogo size={28} className="rounded-lg shadow-xs" />
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-bold text-[var(--foreground)] leading-tight break-words">
                Modern Data Engineer
              </h2>
              <span className="text-[11px] font-medium text-[var(--muted-foreground)] block -mt-0.5">
                Study Workspace
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={openSearch}
            className="p-2 rounded-xl text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
            aria-label="Search all content and concepts"
            title="Search"
          >
            <Search size={18} aria-hidden="true" />
          </button>

          <Link
            prefetch={false}
            href="/studio"
            className={cn(
              "p-2 rounded-xl transition-colors",
              pathname === "/studio"
                ? "bg-blue-500/15 text-blue-700 dark:text-blue-400"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
            )}
            aria-label="My Studio"
            title="My Studio"
          >
            <User size={18} aria-hidden="true" />
          </Link>

          <TextSizeQuickToggle size={18} />

          <ThemeCycleButton size={18} />
        </div>
      </header>

      {/* Slide-over Mobile Navigation Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-[60] flex">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Study Navigation Drawer"
            className="mineral-surface relative w-[85%] max-w-sm bg-[var(--mineral-glass-bg,var(--surface-1))] border-r border-[var(--mineral-border,var(--border))] h-dvh max-h-dvh flex flex-col shadow-2xl z-10 overscroll-contain"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between h-12 px-4 border-b border-[var(--mineral-border,var(--border))] shrink-0">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={26} className="rounded-lg shadow-xs" />
                <div>
                  <div className="text-xs font-bold text-[var(--foreground)]">Modern Data Engineer</div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">Study workspace navigation</div>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] cursor-pointer"
                aria-label="Close menu"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Quick Search Button & Tree Controls */}
            <div className="mineral-well px-3 py-2 border-b border-[var(--mineral-border,var(--border))] space-y-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  openSearch();
                }}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                aria-label="Search all lessons and tools"
              >
                <span className="flex items-center gap-2">
                  <Search size={14} className="text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>Search lessons &amp; tools...</span>
                </span>
                <KbdShortcut shortcutKey="k" className="bg-[var(--surface-2)]" />
              </button>

              <div className="flex items-center justify-between px-1 text-xs text-[var(--muted-foreground)]">
                <span className="font-semibold">Study navigation</span>
                <button
                  type="button"
                  onClick={toggleAllSubpages}
                  aria-expanded={areAllExpanded}
                  className="text-blue-700 dark:text-blue-400 hover:underline font-semibold transition-colors cursor-pointer"
                >
                  {areAllExpanded ? "Collapse subpages" : "Expand all subpages"}
                </button>
              </div>
            </div>

            {/* Nav Groups List */}
            <nav className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3.5 scrollbar-none overscroll-contain" aria-label="Mobile study navigation">
              {MOBILE_MORE_GROUPS.map((group) => {
                const clusters = groupBySubGroup(group.items);
                return (
                  <div key={group.id} className="space-y-1.5">
                    <div className="px-2 text-xs font-semibold text-[var(--muted-foreground)]">
                      {group.title}
                    </div>
                    <div className="space-y-1.5">
                      {clusters.map((cluster, ci) => {
                        if (!cluster.subGroup) {
                          return (
                            <ul key={`${group.id}-flat-${ci}`} className="space-y-0.5" role="list">
                              {cluster.items.map((item) => renderDrawerItem(item))}
                            </ul>
                          );
                        }

                        const clusterExpanded = isSubClusterExpanded(
                          group.id,
                          cluster.subGroup,
                          cluster.items
                        );

                        return (
                          <div key={`${group.id}-${cluster.subGroup}`} className="space-y-1">
                            <button
                              type="button"
                              onClick={() => toggleSubCluster(group.id, cluster.subGroup!)}
                              aria-expanded={clusterExpanded}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] text-xs font-semibold text-[var(--foreground)] cursor-pointer"
                            >
                              <span>{cluster.subGroup}</span>
                              <span className="inline-flex items-center gap-1.5">
                                <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-[var(--surface-3)] text-[var(--muted-foreground)]">
                                  {cluster.items.length}
                                </span>
                                <ChevronDown
                                  size={12}
                                  className={cn(
                                    "transition-transform duration-200",
                                    clusterExpanded ? "rotate-0" : "-rotate-90"
                                  )}
                                  aria-hidden="true"
                                />
                              </span>
                            </button>
                            {clusterExpanded && (
                              <ul className="pl-2 border-l border-[var(--mineral-border,var(--border))] space-y-0.5" role="list">
                                {cluster.items.map((item) => renderDrawerItem(item))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>

            {/* Drawer Footer — Studio Link, Text Size & Theme controls */}
            <div className="mineral-well px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-[var(--mineral-border,var(--border))] space-y-2 shrink-0">
              <div className="flex items-center justify-between text-xs px-1 text-[var(--muted-foreground)]">
                <span>Personal workspace</span>
                <Link
                  prefetch={false}
                  href="/studio"
                  onClick={() => setDrawerOpen(false)}
                  className="text-blue-700 dark:text-blue-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Open My Studio</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs px-1 mb-1">
                  <span className="font-semibold text-[var(--foreground)]">Text Size</span>
                  <span className="text-[11px] text-[var(--muted-foreground)]">Scale</span>
                </div>
                <TextSizeSegmentedPills compact />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs px-1 mb-1">
                  <span className="font-semibold text-[var(--foreground)]">Theme</span>
                  <span className="text-[11px] text-[var(--muted-foreground)]">4 modes</span>
                </div>
                <ThemeSegmentedPills />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function MobileHeader() {
  return (
    <Suspense
      fallback={
        <header className="mineral-nav lg:hidden sticky top-0 z-40 flex items-center justify-between h-14 px-3 sm:px-4 bg-[var(--surface-1)] border-b border-[var(--border)]" />
      }
    >
      <MobileHeaderInner />
    </Suspense>
  );
}
