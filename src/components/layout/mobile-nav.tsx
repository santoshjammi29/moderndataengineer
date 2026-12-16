"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Home,
  LayoutGrid,
  Route,
  Code2,
  Layers,
  Wrench,
  MessageSquare,
  Search,
  User,
} from "lucide-react";
import {
  MOBILE_BOTTOM_TABS,
  CURRICULUM_SECTIONS,
  isNavItemActive,
} from "@/data/navigation-data";
import { useHasMounted } from "@/lib/url-tab-sync";

const tabletTabs = [
  { id: "home", label: "Home", href: "/", icon: Home },
  { id: "learn", label: "Learn", href: "/guided-learning", icon: Route, sectionId: "learn" },
  { id: "practise", label: "Practise", href: "/code-practice", icon: Code2, sectionId: "practise" },
  { id: "design", label: "Design", href: "/architecture", icon: Layers, sectionId: "design" },
  { id: "operate", label: "Operate", href: "/cheat-sheet", icon: Wrench, sectionId: "operate" },
  { id: "interviews", label: "Interviews", href: "/qa-prep", icon: MessageSquare, sectionId: "interviews" },
  { id: "search", label: "Search", href: "/search-topics", icon: Search },
  { id: "studio", label: "My Studio", href: "/studio", icon: User },
];

function MobileNavInner() {
  const pathname = usePathname();
  const rawSearchParams = useSearchParams();
  const mounted = useHasMounted();
  const searchParams = mounted ? rawSearchParams : null;

  const isSectionActive = (sectionId?: string, href?: string) => {
    if (!pathname) return false;
    if (href === "/") return pathname === "/";
    if (sectionId) {
      const section = CURRICULUM_SECTIONS.find((s) => s.id === sectionId);
      if (section) {
        return section.items.some((item) => isNavItemActive(pathname, searchParams, item));
      }
    }
    return Boolean(href && (pathname === href || pathname.startsWith(`${href}/`)));
  };

  const isMoreActive =
    !isSectionActive(undefined, "/") &&
    !isSectionActive("learn") &&
    !isSectionActive("practise") &&
    !isSectionActive("interviews");

  const openDrawer = () => {
    window.dispatchEvent(new CustomEvent("open-mobile-menu"));
  };

  return (
    <nav
      className={cn(
        "lg:hidden fixed bottom-0 inset-x-0 z-50",
        "bg-[var(--glass-bg)] backdrop-blur-2xl border-t border-[var(--glass-border)] shadow-2xl",
        "safe-area-pb"
      )}
      aria-label="Mobile Navigation"
      style={{ touchAction: "pan-x" }}
    >
      {/* Compact Mobile Layout (< 640px): Home, Learn, Practise, Interviews, More */}
      <div className="flex sm:hidden items-center justify-around px-1 py-1">
        {MOBILE_BOTTOM_TABS.map((tab) => {
          const active = isSectionActive(tab.sectionId, tab.href);
          const Icon = tab.icon;
          return (
            <Link prefetch={false}
              key={tab.id}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 min-h-[48px] rounded-xl transition-all relative touch-manipulation",
                active
                  ? "text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] active:scale-95"
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.8} aria-hidden="true" />
              <span className="text-[10px] font-medium leading-none mt-1 whitespace-nowrap">
                {tab.label}
              </span>
              {active && (
                <span className="absolute bottom-0.5 w-4 h-0.5 rounded-full bg-blue-600 dark:bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
              )}
            </Link>
          );
        })}

        {/* 5th Tab: More (opens drawer with Design & Operate first) */}
        <button
          type="button"
          onClick={openDrawer}
          className={cn(
            "flex-1 flex flex-col items-center justify-center py-1.5 px-0.5 min-h-[48px] rounded-xl transition-all relative touch-manipulation cursor-pointer",
            isMoreActive
              ? "text-blue-600 dark:text-blue-400 font-semibold"
              : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] active:scale-95"
          )}
          aria-label="More — Open More menu (Design, Operate, and all sections)"
        >
          <LayoutGrid size={20} strokeWidth={isMoreActive ? 2.5 : 1.8} aria-hidden="true" />
          <span className="text-[11px] font-medium leading-none mt-1 whitespace-nowrap">
            More
          </span>
          {isMoreActive && (
            <span className="absolute bottom-0.5 w-4 h-0.5 rounded-full bg-blue-600 dark:bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
          )}
        </button>
      </div>

      {/* Tablet Layout (640px to 1023px) */}
      <div className="hidden sm:flex items-center justify-between overflow-x-auto scrollbar-none px-2 py-1 max-w-5xl mx-auto">
        {tabletTabs.map((tab) => {
          const active = isSectionActive(tab.sectionId, tab.href);
          const Icon = tab.icon;
          return (
            <Link prefetch={false}
              key={tab.id}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-1.5 px-1 min-h-[48px] rounded-xl transition-all relative touch-manipulation shrink-0",
                active
                  ? "text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] active:scale-95"
              )}
            >
              <Icon size={19} strokeWidth={active ? 2.5 : 1.8} aria-hidden="true" />
              <span className="text-[10px] font-medium leading-none mt-1 whitespace-nowrap">
                {tab.label}
              </span>
              {active && (
                <span className="absolute bottom-0.5 w-4 h-0.5 rounded-full bg-blue-600 dark:bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
              )}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={openDrawer}
          className="flex flex-col items-center justify-center py-1.5 px-2 min-h-[48px] rounded-xl text-[var(--muted-foreground)] hover:text-[var(--foreground)] active:scale-95 transition-all shrink-0 cursor-pointer"
          aria-label="More — open all sections drawer"
        >
          <LayoutGrid size={19} strokeWidth={1.8} aria-hidden="true" />
          <span className="text-[11px] font-medium leading-none mt-1 whitespace-nowrap">
            More
          </span>
        </button>
      </div>
    </nav>
  );
}

export function MobileNav() {
  return (
    <Suspense fallback={null}>
      <MobileNavInner />
    </Suspense>
  );
}
