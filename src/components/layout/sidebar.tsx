"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef, useMemo, Suspense } from "react";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { TextSizeController } from "@/components/ui/text-size-controller";
import { ArrowRight, ChevronLeft, Columns2, ChevronDown, Search, Sparkles, GitBranch } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import {
  NAV_GROUPS,
  isSubHrefActive,
  isNavItemActive,
  hasActiveSubItem,
  NavItem,
} from "@/data/navigation-data";
import { useHasMounted } from "@/lib/url-tab-sync";

const pillVariants: Record<string, string> = {
  easy: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  medium: "bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  hard: "bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  architect: "bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  new: "bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 border-cyan-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
  info: "bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]/40",
};

const iconColorClasses: Record<string, string> = {
  blue: "text-blue-700 dark:text-blue-400 e-ink:text-[#111111]",
  emerald: "text-emerald-700 dark:text-emerald-400 e-ink:text-[#111111]",
  indigo: "text-indigo-700 dark:text-indigo-400 e-ink:text-[#111111]",
  cyan: "text-cyan-700 dark:text-cyan-400 e-ink:text-[#111111]",
  purple: "text-purple-700 dark:text-purple-400 e-ink:text-[#111111]",
  amber: "text-amber-700 dark:text-amber-400 e-ink:text-[#111111]",
};

const DEFAULT_WIDTH = 285;
const MIN_WIDTH = 230;
const MAX_WIDTH = 520;
const COLLAPSED_WIDTH_DESKTOP = 72;

interface SubCluster {
  subGroup?: string;
  items: NavItem[];
}

function groupBySubGroup(items: NavItem[]): SubCluster[] {
  const clusters: SubCluster[] = [];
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

function SidebarInner() {
  const pathname = usePathname();
  const rawSearchParams = useSearchParams();
  const mounted = useHasMounted();
  const searchParams = mounted ? rawSearchParams : null;
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [isDragging, setIsDragging] = useState(false);
  const [showWidthMenu, setShowWidthMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [manualExpanded, setManualExpanded] = useState<Record<string, boolean>>({});
  const [manualSubGroups, setManualSubGroups] = useState<Record<string, boolean>>({});
  const [defaultExpanded, setDefaultExpanded] = useState<boolean>(false);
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

  const itemsWithSub = useMemo(() => {
    return NAV_GROUPS.flatMap((g) => g.items).filter((i) => i.subItems && i.subItems.length > 0);
  }, []);

  const subGroupKeys = useMemo(() => {
    const keys: string[] = [];
    for (const g of NAV_GROUPS) {
      for (const cluster of groupBySubGroup(g.items)) {
        if (cluster.subGroup) {
          keys.push(`${g.id}:${cluster.subGroup}`);
        }
      }
    }
    return keys;
  }, []);

  const isItemActiveForExpand = (item: NavItem) => {
    return isNavItemActive(pathname, searchParams, item, currentHash);
  };

  const isItemExpanded = (item: NavItem) => {
    if (manualExpanded[item.href] !== undefined) {
      return manualExpanded[item.href];
    }
    return isItemActiveForExpand(item) || defaultExpanded;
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

  useEffect(() => {
    const savedCollapsed = localStorage.getItem("sidebar-collapsed");
    if (savedCollapsed === "true") {
      setCollapsed(true);
    } else if (savedCollapsed === "false") {
      setCollapsed(false);
    }

    const savedWidth = localStorage.getItem("sidebar-width");
    if (savedWidth) {
      const num = parseInt(savedWidth, 10);
      if (!isNaN(num) && num >= MIN_WIDTH && num <= MAX_WIDTH) {
        setWidth(num);
      }
    }

    try {
      const savedDefaultExpanded = localStorage.getItem("sidebar-default-expanded");
      if (savedDefaultExpanded === "false") {
        setDefaultExpanded(false);
      } else if (savedDefaultExpanded === "true") {
        setDefaultExpanded(true);
      }
      const savedExpanded = localStorage.getItem("sidebar-expanded-groups");
      if (savedExpanded) {
        const parsed = JSON.parse(savedExpanded);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setManualExpanded(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!showWidthMenu) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowWidthMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showWidthMenu]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, e.clientX));
      setWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  useEffect(() => {
    if (width >= MIN_WIDTH && width <= MAX_WIDTH) {
      localStorage.setItem("sidebar-width", String(width));
    }
  }, [width]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("sidebar-collapsed", String(next));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const setPresetWidth = (newWidth: number) => {
    setWidth(newWidth);
    setShowWidthMenu(false);
  };

  const isItemActive = (item: NavItem) => {
    return isNavItemActive(pathname, searchParams, item, currentHash);
  };

  const openSearch = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  const currentWidth = collapsed ? COLLAPSED_WIDTH_DESKTOP : width;

  const renderNavItem = (item: NavItem) => {
    const active = isItemActive(item);
    const expanded = isItemExpanded(item);
    const Icon = item.icon;
    const hasChildren = Boolean(item.subItems && item.subItems.length > 0);
    const childActive =
      expanded && !collapsed && hasChildren && hasActiveSubItem(pathname, searchParams, item, currentHash);
    const isLeafActive = active && !childActive;

    return (
      <li key={item.href}>
        <div className="flex items-center justify-between w-full group/navitem">
          <Link
            prefetch={false}
            href={item.href}
            aria-current={isLeafActive ? "page" : undefined}
            className={cn(
              "flex items-start gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-[background-color,color,border-color] duration-150 flex-1 min-w-0",
              "hover:bg-[var(--surface-3)]",
              isLeafActive
                ? "bg-blue-500/12 text-blue-700 dark:text-blue-300 font-semibold shadow-[inset_2px_0_0_rgb(29,78,216)] e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]"
                : active
                ? "text-[var(--foreground)] font-semibold"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
              collapsed && "justify-center px-0 py-2.5 items-center"
            )}
            title={collapsed ? item.label : undefined}
          >
            <Icon
              size={18}
              className={cn(
                "shrink-0 transition-colors mt-0.5",
                active
                  ? "text-blue-700 dark:text-blue-300 e-ink:text-[#111111]"
                  : iconColorClasses[item.categoryColor || "blue"] || "text-blue-700 dark:text-blue-400",
                collapsed && "mt-0"
              )}
              aria-hidden="true"
            />
            {!collapsed && (
              <>
                <span className="flex-1 break-words whitespace-normal leading-snug text-left">
                  {item.label}
                </span>
                {item.pill && (
                  <span
                    className={cn(
                      "text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0 leading-tight mt-0.5 opacity-80 group-hover/navitem:opacity-100 transition-opacity",
                      pillVariants[item.pill.variant]
                    )}
                  >
                    {item.pill.text}
                  </span>
                )}
              </>
            )}
          </Link>

          {!collapsed && hasChildren && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleItemExpanded(item.href);
              }}
              className="p-1.5 rounded-lg hover:bg-[var(--surface-3)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer shrink-0 ml-0.5"
              aria-label={expanded ? `Collapse ${item.label} subpages` : `Expand ${item.label} subpages`}
              aria-expanded={expanded}
              title={expanded ? "Collapse subpages" : "Expand subpages"}
            >
              <ChevronDown
                size={13}
                className={cn(
                  "transition-transform duration-200",
                  expanded ? "rotate-0 text-blue-600 dark:text-blue-400" : "-rotate-90 text-[var(--muted-foreground)]"
                )}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {expanded && !collapsed && hasChildren && item.subItems && (
          <ul className="ml-5 pl-2.5 border-l-2 border-blue-500/25 e-ink:border-[#111111]/40 my-1.5 space-y-1" role="list">
            {item.subItems.map((sub) => {
              const isSubActive = isSubHrefActive(pathname, searchParams, sub.href, currentHash);
              return (
                <li key={sub.href}>
                  <Link
                    prefetch={false}
                    href={sub.href}
                    scroll={false}
                    aria-current={isSubActive ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-[background-color,color] duration-150",
                      isSubActive
                        ? "bg-blue-700/12 text-blue-700 dark:text-blue-300 font-semibold e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border e-ink:border-[#111111]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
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
                      <span className="truncate">{sub.label}</span>
                    </div>
                    {sub.badge && (
                      <span
                        className={cn(
                          "text-[10px] font-mono px-1.5 py-0.2 rounded shrink-0",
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
      <div
        style={{ width: currentWidth }}
        className={cn(
          "hidden lg:block shrink-0",
          isDragging ? "transition-none" : "transition-[width] duration-200 ease-in-out"
        )}
        aria-hidden="true"
      />

      <aside
        style={{ width: currentWidth }}
        aria-label="Study workspace navigation"
        className={cn(
          "mineral-nav hidden lg:flex fixed top-0 bottom-0 left-0 z-30 flex-col h-dvh border-r shrink-0",
          "bg-[var(--mineral-glass-bg,var(--surface-1))] border-[var(--mineral-border,var(--border))]",
          isDragging ? "transition-none select-none" : "transition-[width] duration-200 ease-in-out"
        )}
      >
        {/* Brand & Resize Controls */}
        <div
          className={cn(
            "flex items-center h-14 sm:h-16 px-3 sm:px-4 border-b border-[var(--mineral-border,var(--border))] shrink-0",
            collapsed ? "flex-col justify-center gap-1 py-2 h-auto" : "justify-between"
          )}
        >
          <Link
            prefetch={false}
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 group"
            title="Modern Data Engineer - Home"
          >
            <BrandLogo
              size={collapsed ? 28 : 32}
              className="transition-transform duration-200 group-hover:scale-105 shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[var(--foreground)] tracking-tight break-words leading-tight group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  Modern Data Engineer
                </div>
                <span className="text-[11px] font-medium text-[var(--muted-foreground)] block -mt-0.5">
                  Study Workspace
                </span>
              </div>
            )}
          </Link>

          <div className={cn("flex items-center gap-1", collapsed && "flex-col")}>
            {!collapsed && (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setShowWidthMenu(!showWidthMenu)}
                  className={cn(
                    "p-1.5 rounded-lg hover:bg-[var(--surface-3)] transition-colors cursor-pointer text-xs flex items-center gap-1",
                    showWidthMenu
                      ? "bg-[var(--surface-3)] text-blue-700 dark:text-blue-400 font-semibold"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  )}
                  title="Adjust sidebar width"
                  aria-label="Adjust sidebar width"
                  aria-haspopup="dialog"
                  aria-expanded={showWidthMenu}
                >
                  <Columns2 size={14} aria-hidden="true" />
                </button>

                {showWidthMenu && (
                  <div
                    className="mineral-surface absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-[var(--surface-2)] border border-[var(--mineral-border,var(--border))] shadow-xl p-2 z-50"
                    role="dialog"
                    aria-label="Sidebar Width Presets"
                  >
                    <div className="px-2 py-1 text-xs font-semibold text-[var(--muted-foreground)] border-b border-[var(--border)] mb-1">
                      Sidebar width
                    </div>
                    {[
                      { label: "Compact", val: 240 },
                      { label: "Default", val: 295 },
                      { label: "Comfortable", val: 350 },
                      { label: "Wide View", val: 430 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => setPresetWidth(preset.val)}
                        className={cn(
                          "w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors cursor-pointer text-left",
                          width === preset.val
                            ? "bg-blue-500/12 text-blue-700 dark:text-blue-300 font-semibold"
                            : "text-[var(--foreground)] hover:bg-[var(--surface-3)]"
                        )}
                      >
                        <span>{preset.label}</span>
                        <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                          {preset.val}px
                        </span>
                      </button>
                    ))}
                    <div className="mt-1 pt-1 border-t border-[var(--border)] px-2 text-[11px] text-[var(--muted-foreground)]">
                      Drag right border to resize
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleCollapsed}
              className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronLeft
                size={16}
                className={cn("transition-transform duration-200", collapsed && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Search Tool & Global Subpage Toggle */}
        {!collapsed && (
          <div className="mineral-well p-2 sm:px-3 sm:py-2 border-b border-[var(--mineral-border,var(--border))] shrink-0 space-y-2">
            <button
              type="button"
              onClick={openSearch}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer group"
              aria-label="Search lessons and tools"
            >
              <span className="flex items-center gap-2 truncate">
                <Search size={13} className="text-blue-700 dark:text-blue-400 shrink-0 group-hover:scale-110 transition-transform" aria-hidden="true" />
                <span className="truncate">Search lessons &amp; tools</span>
              </span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-medium rounded bg-[var(--surface-2)] border border-[var(--border)] text-[var(--muted-foreground)]">
                ⌘K
              </kbd>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <Link
                prefetch={false}
                href="/whiteboards"
                aria-label="Open Whiteboards gallery"
                className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/25 text-xs font-semibold text-purple-700 dark:text-purple-300 e-ink:bg-white e-ink:text-[#111111] e-ink:border-[#111111] transition-colors"
              >
                <Sparkles size={12} aria-hidden="true" />
                <span>Boards</span>
              </Link>
              <Link
                prefetch={false}
                href="/concepts?view=mindmap"
                aria-label="Open Concept Map"
                className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-xs font-semibold text-emerald-700 dark:text-emerald-300 e-ink:bg-white e-ink:text-[#111111] e-ink:border-[#111111] transition-colors"
              >
                <GitBranch size={12} aria-hidden="true" />
                <span>Map</span>
              </Link>
            </div>

            <div className="flex items-center justify-between px-1 text-[11px] text-[var(--muted-foreground)]">
              <span className="font-semibold">Study navigation</span>
              <button
                type="button"
                onClick={toggleAllSubpages}
                aria-expanded={areAllExpanded}
                aria-label={areAllExpanded ? "Collapse all subpages" : "Expand all subpages"}
                className="text-blue-700 dark:text-blue-400 hover:underline font-semibold transition-colors cursor-pointer flex items-center gap-1"
                title="Toggle all subpages across all groups"
              >
                <span>{areAllExpanded ? "Collapse subpages" : "Expand all subpages"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Navigation Tree — Independently Scrollable */}
        <nav
          className="flex-1 overflow-y-auto py-2.5 sm:py-3 px-1 sm:px-2 scrollbar-thin min-h-0 overscroll-contain"
          aria-label="All sections and subpages"
        >
          {NAV_GROUPS.map((group, gi) => {
            const clusters = groupBySubGroup(group.items);
            return (
              <div key={group.id} className={cn(gi > 0 && "mt-3.5 sm:mt-4")}>
                {group.title && !collapsed && (
                  <div className="px-3 mb-1.5 text-xs font-semibold text-[var(--muted-foreground)] break-words whitespace-normal leading-tight">
                    {group.title}
                  </div>
                )}
                {group.title && collapsed && gi > 0 && (
                  <div className="mx-2 sm:mx-3 mb-2 border-t border-[var(--border)]" />
                )}

                {collapsed ? (
                  <ul className="space-y-0.5" role="list">
                    {group.items.map((item) => renderNavItem(item))}
                  </ul>
                ) : (
                  <div className="space-y-1.5">
                    {clusters.map((cluster, ci) => {
                      if (!cluster.subGroup) {
                        return (
                          <ul key={`${group.id}-flat-${ci}`} className="space-y-0.5" role="list">
                            {cluster.items.map((item) => renderNavItem(item))}
                          </ul>
                        );
                      }

                      const clusterExpanded = isSubClusterExpanded(
                        group.id,
                        cluster.subGroup,
                        cluster.items
                      );
                      const clusterActive = cluster.items.some((item) =>
                        isNavItemActive(pathname, searchParams, item, currentHash)
                      );

                      return (
                        <div key={`${group.id}-${cluster.subGroup}`} className="px-1">
                          <button
                            type="button"
                            onClick={() => toggleSubCluster(group.id, cluster.subGroup!)}
                            aria-expanded={clusterExpanded}
                            className={cn(
                              "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
                              clusterActive
                                ? "text-blue-700 dark:text-blue-300 bg-blue-500/8 e-ink:text-[#111111] e-ink:bg-[#eeebe3]"
                                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                            )}
                          >
                            <span className="truncate">{cluster.subGroup}</span>
                            <span className="inline-flex items-center gap-1.5 shrink-0">
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[var(--surface-3)] text-[var(--muted-foreground)]">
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
                            <ul className="mt-1 ml-1.5 pl-1.5 border-l border-[var(--mineral-border,var(--border))] space-y-0.5" role="list">
                              {cluster.items.map((item) => renderNavItem(item))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Direct Jump to Interviews & Studio */}
        {!collapsed && (
          <div className="mineral-well p-2.5 sm:px-3 text-xs text-[var(--muted-foreground)] border-t border-[var(--mineral-border,var(--border))] shrink-0 flex items-center justify-between gap-2">
            <Link
              prefetch={false}
              href="/qa-prep?mode=mock"
              className="text-amber-700 dark:text-amber-300 hover:underline font-semibold inline-flex items-center gap-1"
            >
              <span>Mock Interviews</span>
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
            <Link
              prefetch={false}
              href="/studio"
              className="text-blue-700 dark:text-blue-400 hover:underline font-semibold inline-flex items-center gap-0.5"
            >
              <span>My Studio</span>
            </Link>
          </div>
        )}

        {/* Footer — Text Size & Theme switchers */}
        <div className={cn("p-2 sm:p-3 border-t border-[var(--mineral-border,var(--border))] shrink-0", collapsed ? "space-y-1.5 sm:space-y-2" : "space-y-2.5")}>
          <TextSizeController collapsed={collapsed} direction="up" align="start" />
          <ThemeSwitcher collapsed={collapsed} direction="up" align="start" />
        </div>

        {/* Draggable Resizer Handle on Right Border */}
        {!collapsed && (
          <div
            onMouseDown={handleMouseDown}
            onDoubleClick={() => setWidth(DEFAULT_WIDTH)}
            className={cn(
              "absolute top-0 -right-1 w-2.5 h-full cursor-col-resize z-40 select-none hidden lg:flex items-center justify-center",
              "hover:bg-blue-500/25 active:bg-blue-500/40 transition-colors group",
              isDragging && "bg-blue-500/35"
            )}
            title="Drag to resize nav bar width (double-click to reset)"
            aria-label="Resize nav bar width"
            role="separator"
            aria-orientation="vertical"
          >
            <div
              className={cn(
                "w-0.5 h-8 rounded-full bg-[var(--border)] group-hover:bg-blue-400 transition-colors",
                isDragging && "bg-blue-500 h-12"
              )}
            />
          </div>
        )}
      </aside>
    </>
  );
}

export function Sidebar() {
  return (
    <Suspense
      fallback={
        <aside
          className="mineral-nav hidden lg:flex flex-col h-dvh fixed top-0 left-0 border-r shrink-0 z-30 w-[295px] bg-[var(--mineral-glass-bg,var(--surface-1))] border-[var(--mineral-border,var(--border))]"
          aria-hidden="true"
        />
      }
    >
      <SidebarInner />
    </Suspense>
  );
}
