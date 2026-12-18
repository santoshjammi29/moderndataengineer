"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef, useMemo, Suspense } from "react";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { ThemeCycleButton, ThemeSegmentedPills } from "@/components/ui/theme-switcher";
import { TextSizeQuickToggle, TextSizeSegmentedPills } from "@/components/ui/text-size-controller";
import { KbdShortcut } from "@/components/ui/kbd-shortcut";
import { Search, Menu, X, ChevronDown, User } from "lucide-react";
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
  easy: "bg-green-500/10 text-green-400 border-green-500/20",
  medium: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  hard: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  architect: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  new: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

function MobileHeaderInner() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const rawSearchParams = useSearchParams();
  const mounted = useHasMounted();
  const searchParams = mounted ? rawSearchParams : null;
  const drawerRef = useRef<HTMLDivElement>(null);

  // Subpages expansion state in mobile drawer
  const [manualExpanded, setManualExpanded] = useState<Record<string, boolean>>({});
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
  }, [pathname, searchParams]);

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

  const isItemExpanded = (item: NavItem) => {
    if (manualExpanded[item.href] !== undefined) {
      return manualExpanded[item.href];
    }
    return defaultExpanded;
  };

  const areAllExpanded = useMemo(() => {
    return itemsWithSub.every((i) => {
      return manualExpanded[i.href] !== undefined ? manualExpanded[i.href] : defaultExpanded;
    });
  }, [itemsWithSub, manualExpanded, defaultExpanded]);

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
    if (areAllExpanded) {
      const newMap: Record<string, boolean> = {};
      itemsWithSub.forEach((i) => {
        newMap[i.href] = false;
      });
      setManualExpanded(newMap);
      setDefaultExpanded(false);
      try {
        localStorage.setItem("sidebar-expanded-groups", JSON.stringify(newMap));
        localStorage.setItem("sidebar-default-expanded", "false");
      } catch {}
    } else {
      const newMap: Record<string, boolean> = {};
      itemsWithSub.forEach((i) => {
        newMap[i.href] = true;
      });
      setManualExpanded(newMap);
      setDefaultExpanded(true);
      try {
        localStorage.setItem("sidebar-expanded-groups", JSON.stringify(newMap));
        localStorage.setItem("sidebar-default-expanded", "true");
      } catch {}
    }
  };

  useFocusTrap(drawerRef, drawerOpen, () => setDrawerOpen(false));

  // Close drawer on navigation
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname, searchParams]);

  // Listen for open-mobile-menu event from mobile bottom nav
  useEffect(() => {
    const handleOpenMenu = () => setDrawerOpen(true);
    window.addEventListener("open-mobile-menu", handleOpenMenu);
    return () => window.removeEventListener("open-mobile-menu", handleOpenMenu);
  }, []);

  // Lock body scroll when drawer is open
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

  return (
    <>
      <header
        className={cn(
          "lg:hidden sticky top-0 z-40 flex items-center justify-between h-14 px-3 sm:px-4",
          "bg-[var(--glass-bg)] backdrop-blur-xl border-b border-[var(--glass-border)]"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="p-2 rounded-xl text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors shrink-0 cursor-pointer"
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link prefetch={false} href="/" className="flex items-center gap-2.5 min-w-0" title="Modern Data Engineer">
            <BrandLogo size={28} className="rounded-lg shadow-xs" />
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-bold text-[var(--foreground)] leading-tight break-words">
                Modern Data Engineer
              </h2>
              <span className="text-[9px] sm:text-[10px] font-medium text-[var(--muted-foreground)] block -mt-0.5">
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
            <Search size={18} />
          </button>

          <Link prefetch={false}
            href="/studio"
            className={cn(
              "p-2 rounded-xl transition-colors",
              pathname === "/studio"
                ? "bg-blue-500/15 text-blue-500"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
            )}
            aria-label="My Studio"
            title="My Studio"
          >
            <User size={18} />
          </Link>

          <TextSizeQuickToggle size={18} />

          <ThemeCycleButton size={18} />
        </div>
      </header>

      {/* Slide-over Mobile Navigation Drawer — Full Study Navigation Tree */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
          />

          {/* Drawer Content */}
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Study Navigation Drawer"
            className="relative w-[85%] max-w-sm bg-[var(--surface-1)] border-r border-[var(--border)] h-full flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-left duration-250 overscroll-contain"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between h-14 px-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={28} className="rounded-lg shadow-xs" />
                <div>
                  <div className="text-xs font-bold text-[var(--foreground)]">Modern Data Engineer</div>
                  <div className="text-[10px] text-[var(--muted-foreground)]">Study Workspace &amp; Navigation Tree</div>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] cursor-pointer"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Quick Search Button & Tree Controls */}
            <div className="p-3 border-b border-[var(--border)] space-y-2 bg-[var(--surface-1)]">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  openSearch();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                aria-label="Search all lessons and tools"
              >
                <span className="flex items-center gap-2">
                  <Search size={14} className="text-blue-500" />
                  <span>Search lessons &amp; tools...</span>
                </span>
                <KbdShortcut shortcutKey="k" className="bg-[var(--surface-3)]" />
              </button>

              <div className="flex items-center justify-between px-1 text-[10px] text-[var(--muted-foreground)]">
                <span className="font-bold uppercase tracking-wider text-[9px]">Study Navigation</span>
                <button
                  type="button"
                  onClick={toggleAllSubpages}
                  aria-expanded={areAllExpanded}
                  className="text-blue-700 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 font-semibold transition-colors cursor-pointer"
                >
                  {areAllExpanded ? "Collapse subpages" : "Expand all subpages"}
                </button>
              </div>
            </div>

            {/* Nav Groups List — Design & Operate first in More */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-none overscroll-contain" aria-label="Mobile study navigation">
              {MOBILE_MORE_GROUPS.map((group) => (
                <div key={group.id} className="space-y-1">
                  <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                    {group.title}
                  </div>
                  <ul className="space-y-0.5" role="list">
                    {group.items.map((item) => {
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
                            <Link prefetch={false}
                              href={item.href}
                              onClick={() => setDrawerOpen(false)}
                              aria-current={isLeafActive ? "page" : undefined}
                              className={cn(
                                "flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all flex-1 min-w-0",
                                isLeafActive
                                  ? "bg-blue-700 text-white font-semibold shadow-xs"
                                  : active
                                  ? "text-[var(--foreground)] font-semibold bg-[var(--surface-2)]"
                                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                              )}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <Icon size={16} className={cn(isLeafActive ? "text-white" : "text-blue-500 dark:text-blue-400 shrink-0")} aria-hidden="true" />
                                <span className="break-words whitespace-normal leading-snug">{item.label}</span>
                              </div>
                              {item.pill && (
                                <span
                                  className={cn(
                                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                                    isLeafActive ? "bg-white/20 text-white border-white/30" : badgeVariants[item.pill.variant]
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
                                    expanded ? "rotate-0 text-blue-500" : "-rotate-90 text-[var(--muted-foreground)]"
                                  )}
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </div>

                          {/* Subpages when present */}
                          {expanded && hasChildren && item.subItems && (
                            <ul className="ml-5 pl-2.5 border-l-2 border-blue-500/25 my-1 space-y-1" role="list">
                              {item.subItems.map((sub) => {
                                const isSubActive = isSubHrefActive(pathname, searchParams, sub.href, currentHash);
                                return (
                                  <li key={sub.href}>
                                    <Link prefetch={false}
                                      href={sub.href}
                                      onClick={() => setDrawerOpen(false)}
                                      aria-current={isSubActive ? "page" : undefined}
                                      className={cn(
                                        "flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all",
                                        isSubActive
                                          ? "bg-blue-600/15 text-blue-500 dark:text-blue-400 font-semibold"
                                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                                      )}
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <span
                                          className={cn(
                                            "w-1.5 h-1.5 rounded-full shrink-0 transition-all",
                                            isSubActive
                                              ? "bg-blue-500 scale-125 shadow-[0_0_6px_rgba(59,130,246,0.8)]"
                                              : "bg-[var(--muted-foreground)]/30"
                                          )}
                                          aria-hidden="true"
                                        />
                                        <span className="break-words">{sub.label}</span>
                                      </div>
                                      {sub.badge && (
                                        <span
                                          className={cn(
                                            "text-[9px] font-mono px-1.5 py-0.2 rounded shrink-0",
                                            isSubActive
                                              ? "bg-blue-500/20 text-blue-700 dark:text-blue-300 font-bold"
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
                    })}
                  </ul>
                </div>
              ))}
            </nav>

            {/* Quick Link to Studio */}
            <div className="px-4 py-2 border-t border-[var(--border)] bg-[var(--surface-1)] flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span>Personal workspace:</span>
              <Link prefetch={false}
                href="/studio"
                onClick={() => setDrawerOpen(false)}
                className="text-blue-700 dark:text-blue-400 font-semibold hover:underline"
              >
                Open My Studio →
              </Link>
            </div>

            {/* Drawer Footer — Text Size & Theme controls */}
            <div className="p-3 border-t border-[var(--border)] bg-[var(--surface-2)] space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs px-1 mb-1.5">
                  <span className="font-semibold text-[var(--foreground)]">Text Size</span>
                  <span className="text-[10px] text-[var(--muted-foreground)]">Readability &amp; Scale</span>
                </div>
                <TextSizeSegmentedPills />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs px-1 mb-1.5">
                  <span className="font-semibold text-[var(--foreground)]">Theme</span>
                  <span className="text-[10px] text-[var(--muted-foreground)]">4 appearance modes</span>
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
        <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between h-14 px-3 sm:px-4 bg-[var(--surface-1)] border-b border-[var(--border)]" />
      }
    >
      <MobileHeaderInner />
    </Suspense>
  );
}
