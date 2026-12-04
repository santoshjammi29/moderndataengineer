"use client";

import { academyAreas } from "@/academy/navigation";
import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import dataPathsJson from "@/data/json/data_paths.json";
const learningPathsDb = dataPathsJson as Array<{ id: string; slug?: string; title: string }>;
import { EXPERIENCE_TIERS, ExperienceTier } from "@/lib/user-progress";
import { useHasMounted } from "@/lib/url-tab-sync";

interface Crumb {
  label: string;
  href?: string;
}

const ROUTE_LABELS: Record<string, string> = {
  "/": "Home",
  "/learning-paths": "Learning Paths",
  "/repositories": "Repository Library",
  "/architecture": "Architecture Hub",
  "/whiteboards": "Whiteboard Architecture Hub",
  "/blueprints": "Whiteboards & Blueprints",
  "/spark-engine": "Spark Engine Hub",
  "/spark-catalyst": "Catalyst Optimizer & Visualizer",
  "/visualizer": "Spark Execution Visualizer",
  "/modern-stack": "Modern Data Stack",
  "/concepts": "Key Concepts",
  "/mindmap": "Concepts Mind Map",
  "/code-practice": "Code Practice",
  "/qa-prep": "Q&A Prep",
  "/company-research": "Company Research",
  "/studio": "My Learning Studio",
  "/guided-learning": "Guided Learning",
  "/cheat-sheet": "Production Cheat Sheet",
  "/dataops": "DataOps & CI/CD Lifecycle",
  "/code-practice/databricks": "Databricks Coding Hub",
  "/stages": "Mastery Stages Hub",
  "/search-topics": "Search All Content",
  "/security": "Security & Contact",
  "/sql": "SQL Study Guide",
};

const ARCHITECTURE_TABS: Record<string, string> = {
  scenarios: "System Scenarios",
  diagrams: "Whiteboard Blueprints",
  python: "Python Runbooks",
  polyglot: "Polyglot Translation Matrix",
  distributed: "Distributed Systems",
};

const CHEATSHEET_TABS: Record<string, string> = {
  runbooks: "Production Runbooks",
  databricks: "Databricks Cheat Sheets",
};

const CODE_PRACTICE_TABS: Record<string, string> = {
  drills: "Interactive Drills",
  databricks: "Databricks Coding Hub",
  matrix: "Polyglot Translation Matrix",
  runbooks: "Python Lakehouse Runbooks",
};

const STAGES_TABS: Record<string, string> = {
  mastery: "4-Stage Mastery Journey",
  lakehouse: "7-Stage Lakehouse Flow",
  sdlc: "6-Stage SDLC Playbook",
  catalyst: "5-Stage Catalyst Pipeline",
  flows: "8 Interactive Production Flows",
};

const DATAOPS_TABS: Record<string, string> = {
  connectivity: "Tool Connectivity & Secrets",
  cicd: "CI/CD Alternatives & Pipelines",
  lifecycle: "End-to-End Project Lifecycle",
  diagram: "Interactive Whiteboard Flow",
};

const SPARK_TABS: Record<string, string> = {
  architecture: "Unified Data Plane",
  simulator: "DAG & Shuffle Simulator",
  memory: "Tungsten Memory Mapper",
  curriculum: "32-Level PySpark Curriculum",
  lexicon: "Architect's Lexicon",
};

const MODERN_TABS: Record<string, string> = {
  overview: "Interactive Canvas",
  concepts: "Modern Concepts",
  matrix: "Code Translation Matrix",
  simulators: "Interactive Simulators",
  blueprints: "Architectural Blueprints",
  ai: "AI & LLM Data Engineering",
  cost: "FinOps Playbooks",
  compatibility: "Cross-Engine Compatibility",
  python: "Python Sheets",
};

function BreadcrumbsInner() {
  const pathname = usePathname();
  const rawSearchParams = useSearchParams();
  const mounted = useHasMounted();
  const searchParams = mounted ? rawSearchParams : null;

  const crumbs: Crumb[] = useMemo(() => {
    const list: Crumb[] = [{ label: "Home", href: "/" }];

    if (pathname === "/") {
      const tier = searchParams?.get("tier");
      if (tier) {
        const tierKey = (
          tier === "1"
            ? "beginner"
            : tier === "2"
            ? "associate"
            : tier === "3"
            ? "senior"
            : tier === "4"
            ? "staff_architect"
            : tier
        ) as ExperienceTier;
        const config = EXPERIENCE_TIERS[tierKey];
        if (config) {
          list.push({ label: `${config.label} (Tier)` });
        }
      }
      return list;
    }

    // Academy descendants render server-generated breadcrumbs for their canonical hierarchy.
    if (academyAreas.some(({ slug }) => pathname === `/${slug}` || pathname.startsWith(`/${slug}/`))) return [];

    // Secondary routes
    const routeLabel = ROUTE_LABELS[pathname] || pathname.replace("/", "").replace(/-/g, " ");
    list.push({ label: routeLabel, href: pathname });

    // Inspect route-specific query params (only after hydration to match static HTML)
    if (!searchParams) {
      return list;
    }
    if (pathname === "/learning-paths") {
      const pathId = searchParams.get("card") || searchParams.get("id");
      if (pathId) {
        const match = learningPathsDb.find((p) => p.id === pathId || p.slug === pathId);
        list.push({
          label: match ? match.title : `Path: ${pathId}`,
        });
      }
    } else if (pathname === "/spark-engine") {
      const tab = searchParams.get("tab")?.toLowerCase();
      const flow = searchParams.get("flow")?.toLowerCase();
      if (tab && SPARK_TABS[tab]) {
        list.push({
          label: SPARK_TABS[tab],
          href: `/spark-engine?tab=${tab}`,
        });
      }
      if (flow) {
        list.push({
          label: `Flow: ${flow.charAt(0).toUpperCase() + flow.slice(1)}`,
        });
      }
    } else if (pathname === "/modern-stack") {
      const tab = searchParams.get("tab")?.toLowerCase();
      if (tab && MODERN_TABS[tab]) {
        list.push({
          label: MODERN_TABS[tab],
          href: `/modern-stack?tab=${tab}`,
        });
      }
    } else if (pathname === "/dataops") {
      const tab = searchParams.get("tab")?.toLowerCase();
      if (tab && DATAOPS_TABS[tab]) {
        list.push({
          label: DATAOPS_TABS[tab],
          href: `/dataops?tab=${tab}`,
        });
      }
    } else if (pathname === "/concepts") {
      const view = (searchParams.get("view") || searchParams.get("tab"))?.toLowerCase();
      if (view === "study" || view === "flashcards") {
        list.push({ label: "Flashcards Study", href: "/concepts?view=study" });
      } else if (view === "mindmap") {
        list.push({ label: "Concepts Mind Map", href: "/concepts?view=mindmap" });
      } else if (view === "glossary" || view === "concepts") {
        list.push({ label: "Glossary & Cards", href: "/concepts?view=glossary" });
      }
      const term = searchParams.get("term") || searchParams.get("q");
      const category = searchParams.get("category");
      if (category && category !== "ALL") {
        list.push({ label: category, href: `/concepts?category=${encodeURIComponent(category)}` });
      }
      if (term) {
        list.push({ label: term });
      }
    } else if (pathname === "/architecture") {
      const tab = searchParams.get("tab")?.toLowerCase();
      if (tab && ARCHITECTURE_TABS[tab]) {
        list.push({ label: ARCHITECTURE_TABS[tab], href: `/architecture?tab=${tab}` });
      }
      const category = searchParams.get("category");
      const difficulty = searchParams.get("difficulty");
      const card = searchParams.get("card") || searchParams.get("id");
      const q = searchParams.get("q");
      if (category && category !== "ALL") {
        list.push({ label: category, href: `/architecture?category=${encodeURIComponent(category)}` });
      }
      if (difficulty && difficulty !== "ALL") {
        list.push({ label: `${difficulty} Level`, href: `/architecture?difficulty=${difficulty}` });
      }
      if (q) {
        list.push({ label: `"${q.length > 25 ? q.slice(0, 25) + "..." : q}"` });
      } else if (card) {
        list.push({ label: `Scenario #${card}` });
      }
    } else if (pathname === "/cheat-sheet") {
      const tab = searchParams.get("tab")?.toLowerCase();
      if (tab && CHEATSHEET_TABS[tab]) {
        list.push({ label: CHEATSHEET_TABS[tab], href: `/cheat-sheet?tab=${tab}` });
      }
    } else if (pathname === "/guided-learning") {
      const topic = searchParams.get("topic");
      if (topic) {
        list.push({ label: `${topic.toUpperCase()} Track` });
      }
    } else if (pathname === "/stages") {
      const tab = searchParams.get("tab") || "mastery";
      if (STAGES_TABS[tab]) {
        list.push({ label: STAGES_TABS[tab], href: `/stages?tab=${tab}` });
      }
    } else if (pathname === "/code-practice") {
      const tab = searchParams.get("tab")?.toLowerCase();
      if (tab && CODE_PRACTICE_TABS[tab]) {
        list.push({ label: CODE_PRACTICE_TABS[tab], href: `/code-practice?tab=${tab}` });
      }
      const db = searchParams.get("db")?.toLowerCase();
      if (db) {
        const dbLabels: Record<string, string> = {
          pyspark: "PySpark Drills",
          sparksql: "Spark SQL Drills",
          mssql: "T-SQL Drills",
          python: "Python & Polars",
          databricks: "Databricks Coding Hub",
        };
        if (dbLabels[db]) {
          list.push({ label: dbLabels[db], href: `/code-practice?db=${db}` });
        }
      }
      const cat = searchParams.get("category");
      if (cat && cat !== "ALL") {
        list.push({ label: cat });
      }
    } else if (pathname === "/qa-prep") {
      const difficulty = searchParams.get("difficulty");
      const domain = searchParams.get("domain") || searchParams.get("category");
      const mode = searchParams.get("mode");
      const q = searchParams.get("q") || searchParams.get("search");
      if (difficulty && difficulty !== "ALL") {
        list.push({ label: `${difficulty} Level`, href: `/qa-prep?difficulty=${encodeURIComponent(difficulty)}` });
      }
      if (domain && domain !== "ALL") {
        list.push({ label: domain, href: `/qa-prep?domain=${encodeURIComponent(domain)}` });
      }
      if (mode === "spaced") {
        list.push({ label: "Active Recall", href: "/qa-prep?mode=spaced" });
      }
      if (q) {
        list.push({ label: `"${q.length > 25 ? q.slice(0, 25) + "..." : q}"` });
      }
    } else if (pathname === "/company-research") {
      const location = searchParams.get("location") || searchParams.get("hub");
      const view = searchParams.get("view");
      if (location && location !== "All Hubs") {
        const label = location.toLowerCase() === "bangalore" ? "Bengaluru" : location;
        list.push({ label, href: `/company-research?location=${encodeURIComponent(location)}` });
      }
      if (view === "table") {
        list.push({ label: "Table View", href: "/company-research?view=table" });
      }
    } else if (pathname === "/sql") {
      const sqlTabs: Record<string, string> = {
        stepper: "Execution Stepper",
        window: "Window Visualizer",
        rosetta: "Rosetta Stone",
        drills: "Practice Drills",
        runbooks: "Architecture Runbooks",
      };
      const tab = searchParams.get("tab")?.toLowerCase();
      if (tab && sqlTabs[tab]) {
        list.push({ label: sqlTabs[tab], href: `/sql?tab=${tab}` });
      }
    }

    return list;
  }, [pathname, searchParams]);

  // Don't render redundant single-item breadcrumbs on root page without query params
  if (crumbs.length <= 1) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="mb-5 px-1 animate-in fade-in duration-200">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
        {crumbs.map((crumb, idx) => {
          const isLast = idx === crumbs.length - 1;

          return (
            <li key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight size={13} className="text-[var(--border-hover)] shrink-0" aria-hidden="true" />
              )}
              {idx === 0 ? (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 hover:text-[var(--foreground)] transition-colors p-0.5 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  title="Return to Home"
                >
                  <Home size={13} className="shrink-0" />
                  <span className="sr-only">Home</span>
                </Link>
              ) : isLast ? (
                <span
                  aria-current="page"
                  title={crumb.label}
                  className="font-semibold text-[var(--foreground)] max-w-[280px] sm:max-w-md truncate"
                >
                  {crumb.label}
                </span>
              ) : crumb.href ? (
                <Link
                  href={crumb.href}
                  title={crumb.label}
                  className="hover:text-[var(--foreground)] transition-colors truncate max-w-[200px]"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span title={crumb.label} className="truncate max-w-[200px]">{crumb.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Breadcrumbs() {
  return (
    <React.Suspense fallback={null}>
      <BreadcrumbsInner />
    </React.Suspense>
  );
}
