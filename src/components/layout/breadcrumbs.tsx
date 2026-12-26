"use client";

import React, { useMemo, useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronRight, Home, ArrowLeft } from "lucide-react";
import dataPathsJson from "@/data/json/data_paths.json";
import { resolveBreadcrumbContext } from "@/data/navigation-data";
import { useHasMounted } from "@/lib/url-tab-sync";

const learningPathsDb = dataPathsJson as Array<{ id: string; slug?: string; title: string }>;

interface Crumb {
  label: string;
  href?: string;
}

function BreadcrumbsInner() {
  const pathname = usePathname();
  const rawSearchParams = useSearchParams();
  const mounted = useHasMounted();
  const searchParams = mounted ? rawSearchParams : null;
  const [currentHash, setCurrentHash] = useState("");

  useEffect(() => {
    const sync = () => setCurrentHash(window.location.hash || "");
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [pathname, searchParams]);

  const fromMap = searchParams?.get("from") === "mindmap";
  const mapConcept = searchParams?.get("concept") || searchParams?.get("returnConcept");
  const backToMapHref = mapConcept
    ? `/concepts?view=mindmap&concept=${encodeURIComponent(mapConcept)}`
    : "/concepts?view=mindmap";

  const crumbs: Crumb[] = useMemo(() => {
    const list: Crumb[] = [{ label: "Home", href: "/" }];
    if (!pathname || pathname === "/") return list;

    const ctx = resolveBreadcrumbContext(pathname, searchParams, currentHash);

    if (ctx.section && ctx.section.kind === "curriculum") {
      list.push({
        label: ctx.section.shortTitle || ctx.section.title,
        href: ctx.section.items[0]?.href,
      });
    }

    if (ctx.page) {
      list.push({ label: ctx.page.label, href: ctx.page.href });
    } else {
      const fallback = pathname.replace(/^\//, "").replace(/-/g, " ");
      list.push({ label: fallback.charAt(0).toUpperCase() + fallback.slice(1), href: pathname });
    }

    if (ctx.subItem) {
      list.push({ label: ctx.subItem.label, href: ctx.subItem.href });
    }

    if (!searchParams) return list;

    if (pathname === "/learning-paths" || pathname === "/guided-learning") {
      const pathId = searchParams.get("card") || searchParams.get("id");
      const topic = searchParams.get("topic");
      if (pathId) {
        const match = learningPathsDb.find((p) => p.id === pathId || p.slug === pathId);
        list.push({ label: match ? match.title : pathId });
      } else if (topic) {
        list.push({ label: topic.replace(/-/g, " ") });
      }
    } else if (pathname === "/concepts") {
      const term = searchParams.get("term") || searchParams.get("concept");
      if (term) list.push({ label: term });
    } else if (pathname === "/architecture") {
      const card = searchParams.get("card") || searchParams.get("id");
      if (card) list.push({ label: card });
    } else if (pathname === "/qa-prep") {
      const card = searchParams.get("card") || searchParams.get("id");
      if (card) list.push({ label: card });
    } else if (pathname === "/code-practice" || pathname === "/code-practice/databricks") {
      const id = searchParams.get("id");
      if (id) list.push({ label: id });
    }

    return list;
  }, [pathname, searchParams, currentHash]);

  if (crumbs.length <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex flex-wrap items-center gap-1 text-xs text-[var(--muted-foreground)]">
          {crumbs.map((crumb, idx) => {
            const isLast = idx === crumbs.length - 1;
            return (
              <li key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1 min-w-0">
                {idx > 0 && <ChevronRight size={12} className="shrink-0 opacity-60" aria-hidden="true" />}
                {isLast || !crumb.href ? (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className="font-semibold text-[var(--foreground)] break-words"
                  >
                    {idx === 0 ? <Home size={12} className="inline mr-1" aria-hidden="true" /> : null}
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    prefetch={false}
                    href={crumb.href}
                    className="hover:text-[var(--foreground)] transition-colors inline-flex items-center gap-1 break-words"
                  >
                    {idx === 0 ? <Home size={12} aria-hidden="true" /> : null}
                    <span>{crumb.label}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {fromMap && (
        <Link
          prefetch={false}
          href={backToMapHref}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border e-ink:border-[#111111] transition-colors shrink-0"
        >
          <ArrowLeft size={12} aria-hidden="true" />
          <span>Back to map</span>
        </Link>
      )}
    </div>
  );
}

export function Breadcrumbs() {
  return (
    <Suspense fallback={null}>
      <BreadcrumbsInner />
    </Suspense>
  );
}
