import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";
import React from "react";
import {
  Home,
  BookOpen,
  FileCode2,
  Layers,
  MessageSquare,
  User,
  Workflow,
  Sparkles,
  Terminal,
  Database,
  Network,
  GitBranch,
  ShieldCheck,
  Cpu,
  Route,
  Activity,
  Code2,
  GraduationCap,
  Briefcase,
  Zap,
  Cloud,
  Search,
  FolderGit2,
  Timer,
  Wrench,
  DollarSign,
  Scale,
} from "lucide-react";

export interface SubNavItem {
  id?: string;
  label: string;
  shortLabel?: string;
  href: string;
  badge?: string;
  icon?: React.ElementType;
  /** Query key/value pairs that uniquely identify this leaf tab/view */
  activeQuery?: Record<string, string>;
  /** True when this sub-item is the default view for its parent path */
  isDefault?: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  href: string;
  icon: React.ElementType;
  pill?: { text: string; variant: "easy" | "medium" | "hard" | "architect" | "new" | "info" };
  /** Alias paths that also belong to this page */
  matches?: string[];
  /** Query params that exclude this item from being active (e.g. when a sibling page owns ?tab=matrix or ?mode=mock) */
  excludeQuery?: Record<string, string[]>;
  subItems?: SubNavItem[];
  categoryColor?: string;
}

export interface NavGroup {
  id: string;
  title: string;
  shortTitle?: string;
  order: number;
  kind: "home" | "curriculum" | "utility" | "resource";
  badge?: string;
  items: NavItem[];
}

export interface FlatNavPage {
  id: string;
  label: string;
  shortLabel: string;
  href: string;
  parentId?: string;
  category: string;
  categoryColor: string;
  icon: React.ElementType;
  badge?: string;
}

export interface SitemapSection {
  id: string;
  title: string;
  badge?: string;
  pages: {
    id: string;
    label: string;
    href: string;
    badge?: string;
    subpages?: { label: string; href: string; badge?: string }[];
  }[];
}

// ============================================================================
// Single Source of Truth: Ordered Learner-Intent Navigation Registry
// ============================================================================

export const HOME_NAV_ITEM: NavItem = {
  id: "home",
  label: "Home",
  shortLabel: "Home",
  href: "/",
  icon: Home,
  categoryColor: "blue",
};

export const UTILITY_NAV_ITEMS: NavItem[] = [
  {
    id: "search-topics",
    label: "Search",
    shortLabel: "Search",
    href: "/search-topics",
    icon: Search,
    matches: ["/search-topics", "/browser"],
    pill: { text: "⌘K", variant: "info" },
    categoryColor: "blue",
  },
  {
    id: "studio",
    label: "My Studio",
    shortLabel: "My Studio",
    href: "/studio",
    icon: User,
    matches: ["/studio", "/goal", "/deployments"],
    pill: { text: "Progress", variant: "info" },
    categoryColor: "indigo",
    subItems: [
      { id: "studio-resume", label: "Resume", href: "/studio", isDefault: true },
      { id: "studio-review", label: "Review Queue", href: "/studio#review" },
      { id: "studio-bookmarks", label: "Bookmarks", href: "/studio#bookmarks" },
      { id: "studio-notes", label: "Notes", href: "/studio#notes" },
      { id: "studio-progress", label: "Progress", href: "/studio#progress" },
    ],
  },
];

export const RESOURCE_FOOTER_ITEMS: NavItem[] = [
  {
    id: "labs",
    label: "Interactive Labs",
    shortLabel: "Labs",
    href: "/labs",
    icon: Wrench,
    pill: { text: "12", variant: "new" },
    categoryColor: "emerald",
  },
  {
    id: "repositories",
    label: "Repositories",
    shortLabel: "Repositories",
    href: "/repositories",
    icon: FolderGit2,
    matches: ["/repositories", "/repos"],
    pill: { text: "18", variant: "info" },
    categoryColor: "blue",
  },
  {
    id: "security",
    label: "Security & Contact",
    shortLabel: "Security",
    href: "/security",
    icon: ShieldCheck,
    categoryColor: "blue",
  },
];

export const CURRICULUM_SECTIONS: NavGroup[] = [
  {
    id: "learn",
    title: "1 · Learn",
    shortTitle: "Learn",
    order: 1,
    kind: "curriculum",
    badge: "Foundations",
    items: [
      {
        id: "learning-paths",
        label: "Learning Paths",
        shortLabel: "Learning Paths",
        href: "/guided-learning",
        icon: Route,
        matches: ["/guided-learning", "/learning-paths", "/learn", "/plan"],
        pill: { text: "Paths", variant: "info" },
        categoryColor: "indigo",
        subItems: [
          { id: "guided-topics", label: "By Topic", href: "/guided-learning", isDefault: true },
          {
            id: "guided-curricula",
            label: "By Role",
            href: "/guided-learning?tab=curricula",
            badge: `${CONTENT_COUNTS.learningPaths}`,
            icon: GraduationCap,
          },
          {
            id: "guided-labs",
            label: "Labs",
            href: "/guided-learning?tab=tree",
            badge: `${CONTENT_COUNTS.deepDiveTopics}`,
            icon: GitBranch,
          },
        ],
      },
      {
        id: "concepts",
        label: "Concepts",
        shortLabel: "Concepts",
        href: "/concepts",
        icon: BookOpen,
        matches: ["/concepts", "/mindmap"],
        pill: { text: `${formatContentCount(CONTENT_COUNTS.concepts)}`, variant: "easy" },
        categoryColor: "emerald",
        subItems: [
          { id: "concepts-glossary", label: "Glossary", href: "/concepts", isDefault: true },
          {
            id: "concepts-map",
            label: "Concept Map",
            href: "/concepts?view=mindmap",
            badge: "Map",
            icon: GitBranch,
          },
          {
            id: "concepts-flashcards",
            label: "Flashcards",
            href: "/concepts?view=study",
            badge: "Recall",
            icon: BookOpen,
          },
        ],
      },
      {
        id: "sql-guide",
        label: "SQL Guide",
        shortLabel: "SQL Guide",
        href: "/sql",
        icon: Database,
        matches: ["/sql", "/sql-study-guide"],
        pill: { text: "Guide", variant: "new" },
        categoryColor: "indigo",
        subItems: [
          { id: "sql-stepper", label: "Query Execution", href: "/sql?tab=stepper", isDefault: true, icon: Activity },
          { id: "sql-window", label: "Windows", href: "/sql?tab=window", icon: Database },
          { id: "sql-rosetta", label: "Dialect Differences", href: "/sql?tab=rosetta", icon: Code2 },
          { id: "sql-drills", label: "Try a Problem", href: "/sql?tab=drills", icon: Sparkles },
        ],
      },
      {
        id: "azure-sql-200",
        label: "Azure SQL 200",
        shortLabel: "Azure SQL 200",
        href: "/azure-sql",
        icon: Cloud,
        matches: ["/azure-sql"],
        pill: { text: "200", variant: "new" },
        categoryColor: "sky",
        subItems: [
          { id: "azure-sql-tracks", label: "20 Tracks", href: "/azure-sql?view=tracks", isDefault: true, icon: Layers },
          { id: "azure-sql-all", label: "All 200 Concepts", href: "/azure-sql?view=all", icon: Database },
          { id: "azure-sql-whiteboards", label: "Whiteboards", href: "/azure-sql?view=whiteboards", icon: Network },
        ],
      },
      {
        id: "curriculum-1200",
        label: "DE 1200 Hub",
        shortLabel: "DE 1200",
        href: "/curriculum-1200",
        icon: Layers,
        matches: ["/curriculum-1200"],
        pill: { text: "1200", variant: "new" },
        categoryColor: "emerald",
        subItems: [
          { id: "c1200-tracks", label: "6 Tracks (1,200)", href: "/curriculum-1200?view=tracks", isDefault: true, icon: Layers },
          { id: "c1200-projects", label: "12 Projects", href: "/curriculum-1200?view=projects", icon: Database },
          { id: "c1200-labs", label: "12 Verified Labs", href: "/curriculum-1200?view=labs", icon: Sparkles },
        ],
      },
      {
        id: "snowflake",
        label: "Snowflake & Cloud",
        shortLabel: "Snowflake",
        href: "/snowflake",
        icon: Cloud,
        matches: ["/snowflake"],
        pill: { text: "Multi-Cloud", variant: "new" },
        categoryColor: "sky",
      },
      {
        id: "learning-stages",
        label: "Learning Stages",
        shortLabel: "Learning Stages",
        href: "/stages",
        icon: Workflow,
        pill: { text: "4 Stages", variant: "info" },
        categoryColor: "purple",
        subItems: [
          { id: "stages-mastery", label: "Four-Stage Journey", href: "/stages?tab=mastery", isDefault: true },
          { id: "stages-lakehouse", label: "Lakehouse Flow", href: "/stages?tab=lakehouse" },
          { id: "stages-flows", label: "Production Flows", href: "/stages?tab=flows", badge: "8" },
        ],
      },
    ],
  },
  {
    id: "practise",
    title: "2 · Practise",
    shortTitle: "Practise",
    order: 2,
    kind: "curriculum",
    badge: "Hands-On",
    items: [
      {
        id: "coding-problems",
        label: "Coding Problems",
        shortLabel: "Coding Problems",
        href: "/code-practice",
        icon: Code2,
        matches: ["/code-practice", "/code-practice/databricks"],
        excludeQuery: { tab: ["matrix", "runbooks"] },
        pill: { text: "Drills", variant: "medium" },
        categoryColor: "cyan",
        subItems: [
          { id: "code-mssql", label: "SQL (T-SQL)", href: "/code-practice?db=mssql", badge: `${formatContentCount(CONTENT_COUNTS.mssqlDrills)}`, icon: Database },
          { id: "code-python", label: "Python", href: "/code-practice?db=python", badge: `${formatContentCount(CONTENT_COUNTS.pythonDrills)}`, icon: Code2 },
          { id: "code-pyspark", label: "PySpark", href: "/code-practice?db=pyspark", badge: `${formatContentCount(CONTENT_COUNTS.pysparkDrills)}`, isDefault: true, icon: Code2 },
          { id: "code-sparksql", label: "Spark SQL", href: "/code-practice?db=sparksql", badge: `${formatContentCount(CONTENT_COUNTS.sparkSqlDrills)}`, icon: Database },
          { id: "code-databricks", label: "Databricks", href: "/code-practice/databricks", badge: `${formatContentCount(CONTENT_COUNTS.databricksOps)}`, icon: Terminal },
        ],
      },
      {
        id: "spark-lab",
        label: "Spark Lab",
        shortLabel: "Spark Lab",
        href: "/spark-engine",
        icon: Cpu,
        matches: ["/spark-engine", "/spark-catalyst", "/visualizer", "/spark-visualizer"],
        pill: { text: "Spark", variant: "medium" },
        categoryColor: "purple",
        subItems: [
          { id: "spark-basics", label: "Execution Basics", href: "/spark-engine", isDefault: true },
          { id: "spark-catalyst", label: "Catalyst", href: "/spark-engine?tab=catalyst", icon: Zap },
          { id: "spark-memory", label: "Shuffle & Memory", href: "/spark-engine?tab=memory", icon: Cpu },
          { id: "spark-simulator", label: "Simulator", href: "/spark-engine?tab=simulator", icon: Activity },
          { id: "spark-triage", label: "Diagnose a Slow Job", href: "/spark-engine?tab=curriculum" },
        ],
      },
      {
        id: "compare-code",
        label: "Compare Code",
        shortLabel: "Compare Code",
        href: "/code-practice?tab=matrix",
        icon: Scale,
        pill: { text: `${CONTENT_COUNTS.polyglotMatrix}`, variant: "info" },
        categoryColor: "cyan",
      },
    ],
  },
  {
    id: "design",
    title: "3 · Design",
    shortTitle: "Design",
    order: 3,
    kind: "curriculum",
    badge: "Architecture",
    items: [
      {
        id: "system-design",
        label: "System Design",
        shortLabel: "System Design",
        href: "/architecture",
        icon: Layers,
        pill: { text: `${formatContentCount(CONTENT_COUNTS.scenarios)}+`, variant: "architect" },
        categoryColor: "purple",
        subItems: [
          { id: "arch-scenarios", label: "Scenarios", href: "/architecture?tab=scenarios", isDefault: true },
          { id: "arch-distributed", label: "Distributed Systems", href: "/architecture?tab=distributed", icon: Network },
        ],
      },
      {
        id: "whiteboards",
        label: "Whiteboards",
        shortLabel: "Whiteboards",
        href: "/whiteboards",
        icon: Sparkles,
        matches: ["/whiteboards", "/blueprints"],
        pill: { text: `${CONTENT_COUNTS.whiteboards}`, variant: "architect" },
        categoryColor: "purple",
      },
      {
        id: "platform-choices",
        label: "Platform Choices",
        shortLabel: "Platform Choices",
        href: "/modern-stack",
        icon: Cloud,
        excludeQuery: { tab: ["cost"] },
        pill: { text: "Matrix", variant: "easy" },
        categoryColor: "purple",
        subItems: [
          { id: "modern-compat", label: "Compatibility", href: "/modern-stack?tab=compatibility", isDefault: true, icon: Zap },
          { id: "modern-blueprints", label: "Blueprints", href: "/modern-stack?tab=blueprints", icon: Layers },
          { id: "modern-simulators", label: "Simulators", href: "/modern-stack?tab=simulators", icon: Cpu },
          { id: "modern-ai", label: "Specialised Serving", href: "/modern-stack?tab=ai", icon: Sparkles },
        ],
      },
    ],
  },
  {
    id: "operate",
    title: "4 · Operate",
    shortTitle: "Operate",
    order: 4,
    kind: "curriculum",
    badge: "Production",
    items: [
      {
        id: "troubleshooting",
        label: "Troubleshooting",
        shortLabel: "Troubleshooting",
        href: "/cheat-sheet",
        icon: Wrench,
        pill: { text: `${CONTENT_COUNTS.cheatSheetsTotal}`, variant: "medium" },
        categoryColor: "cyan",
        subItems: [
          { id: "cheat-runbooks", label: "Incident Runbooks", href: "/cheat-sheet?tab=runbooks", badge: `${CONTENT_COUNTS.incidentRunbooks}`, isDefault: true, icon: Terminal },
          { id: "cheat-databricks", label: "Databricks References", href: "/cheat-sheet?tab=databricks", badge: `${CONTENT_COUNTS.databricksCheatCards}`, icon: FileCode2 },
          { id: "cheat-python-runbooks", label: "Python Runbooks", href: "/code-practice?tab=runbooks", badge: `${CONTENT_COUNTS.combinedPythonRunbooks}`, icon: Code2 },
        ],
      },
      {
        id: "dataops",
        label: "DataOps",
        shortLabel: "DataOps",
        href: "/dataops",
        icon: Workflow,
        pill: { text: "E2E", variant: "info" },
        categoryColor: "purple",
        subItems: [
          { id: "dataops-lifecycle", label: "Delivery Lifecycle", href: "/dataops?tab=lifecycle", isDefault: true },
          { id: "dataops-conn", label: "Connections & Secrets", href: "/dataops?tab=connectivity", icon: Network },
          { id: "dataops-cicd", label: "CI/CD", href: "/dataops?tab=cicd", icon: GitBranch },
          { id: "dataops-diagram", label: "Deployment Flow", href: "/dataops?tab=diagram", icon: Layers },
          { id: "dataops-recovery", label: "Recovery", href: "/dataops?tab=recovery", icon: ShieldCheck },
        ],
      },
      {
        id: "cost-finops",
        label: "Cost & FinOps",
        shortLabel: "Cost & FinOps",
        href: "/modern-stack?tab=cost",
        icon: DollarSign,
        pill: { text: `${CONTENT_COUNTS.finopsPlaybooks}`, variant: "easy" },
        categoryColor: "purple",
      },
    ],
  },
  {
    id: "interviews",
    title: "5 · Interviews",
    shortTitle: "Interviews",
    order: 5,
    kind: "curriculum",
    badge: "Prep",
    items: [
      {
        id: "interview-questions",
        label: "Interview Questions",
        shortLabel: "Interview Questions",
        href: "/qa-prep",
        icon: MessageSquare,
        matches: ["/qa-prep", "/boost"],
        excludeQuery: { mode: ["mock"] },
        pill: { text: `${formatContentCount(CONTENT_COUNTS.qa)}+`, variant: "hard" },
        categoryColor: "amber",
      },
      {
        id: "mock-interviews",
        label: "Mock Interviews",
        shortLabel: "Mock Interviews",
        href: "/qa-prep?mode=mock",
        icon: Timer,
        pill: { text: "Timed", variant: "new" },
        categoryColor: "amber",
      },
      {
        id: "company-research",
        label: "Company Research",
        shortLabel: "Company Research",
        href: "/company-research",
        icon: Briefcase,
        pill: { text: `${formatContentCount(CONTENT_COUNTS.companyProfiles)}`, variant: "info" },
        categoryColor: "amber",
      },
    ],
  },
];

/**
 * Desktop sidebar navigation groups:
 * Home + 5 ordered curriculum sections + pinned utilities (Search & My Studio) outside the curriculum.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "home-group",
    title: "Home",
    shortTitle: "Home",
    order: 0,
    kind: "home",
    items: [HOME_NAV_ITEM],
  },
  ...CURRICULUM_SECTIONS,
  {
    id: "utilities",
    title: "Utilities",
    shortTitle: "Utilities",
    order: 6,
    kind: "utility",
    items: UTILITY_NAV_ITEMS,
  },
];

/**
 * Mobile "More" drawer order: Design and Operate first, then Learn, Practise, Interviews, Utilities, and Resources.
 */
export const MOBILE_MORE_GROUPS: NavGroup[] = [
  CURRICULUM_SECTIONS.find((s) => s.id === "design")!,
  CURRICULUM_SECTIONS.find((s) => s.id === "operate")!,
  CURRICULUM_SECTIONS.find((s) => s.id === "learn")!,
  CURRICULUM_SECTIONS.find((s) => s.id === "practise")!,
  CURRICULUM_SECTIONS.find((s) => s.id === "interviews")!,
  {
    id: "utilities",
    title: "Utilities",
    shortTitle: "Utilities",
    order: 6,
    kind: "utility",
    items: UTILITY_NAV_ITEMS,
  },
  {
    id: "resources",
    title: "Resources",
    shortTitle: "Resources",
    order: 7,
    kind: "resource",
    items: RESOURCE_FOOTER_ITEMS,
  },
];

export interface MobileTabSpec {
  id: string;
  label: string;
  href: string;
  icon: React.ElementType;
  sectionId?: string;
  badge?: string;
}

/**
 * Primary mobile bottom tabs: Home, Learn, Practise, Interviews (+ More button in MobileNav).
 */
export const MOBILE_BOTTOM_TABS: MobileTabSpec[] = [
  { id: "home", label: "Home", href: "/", icon: Home },
  { id: "learn", label: "Learn", href: "/guided-learning", icon: Route, sectionId: "learn" },
  { id: "practise", label: "Practise", href: "/code-practice", icon: Code2, sectionId: "practise" },
  { id: "interviews", label: "Interviews", href: "/qa-prep", icon: MessageSquare, sectionId: "interviews" },
];

/**
 * Derived flat list of all canonical pages and subpages from the shared registry.
 */
export const ALL_FLAT_PAGES_AND_SUBPAGES: FlatNavPage[] = (() => {
  const flat: FlatNavPage[] = [];
  const pushItem = (item: NavItem, category: string) => {
    flat.push({
      id: item.id,
      label: item.label,
      shortLabel: item.shortLabel || item.label,
      href: item.href,
      category,
      categoryColor: item.categoryColor || "blue",
      icon: item.icon,
      badge: item.pill?.text,
    });
    if (item.subItems) {
      for (const sub of item.subItems) {
        flat.push({
          id: sub.id || `${item.id}-${sub.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          label: `${item.label} · ${sub.label}`,
          shortLabel: sub.shortLabel || sub.label,
          href: sub.href,
          parentId: item.id,
          category,
          categoryColor: item.categoryColor || "blue",
          icon: sub.icon || item.icon,
          badge: sub.badge,
        });
      }
    }
  };

  pushItem(HOME_NAV_ITEM, "Home");
  for (const section of CURRICULUM_SECTIONS) {
    for (const item of section.items) {
      pushItem(item, section.title);
    }
  }
  for (const item of UTILITY_NAV_ITEMS) {
    pushItem(item, "Utilities");
  }
  for (const item of RESOURCE_FOOTER_ITEMS) {
    pushItem(item, "Resources");
  }
  return flat;
})();

/**
 * Derived sitemap sections for the footer and site directory.
 */
export const SITEMAP_SECTIONS: SitemapSection[] = CURRICULUM_SECTIONS.map((section) => ({
  id: section.id,
  title: section.title,
  badge: section.badge,
  pages: section.items.map((item) => ({
    id: item.id,
    label: item.label,
    href: item.href,
    badge: item.pill?.text,
    subpages: item.subItems?.map((sub) => ({
      label: sub.label,
      href: sub.href,
      badge: sub.badge,
    })),
  })),
}));

// ============================================================================
// Active Route & Leaf Resolution (Query- & Hash-Aware)
// ============================================================================

function parseHref(href: string): { path: string; params: URLSearchParams; hash: string } {
  const [withoutHash, hashPart = ""] = href.split("#");
  const [pathPart, queryPart = ""] = withoutHash.split("?");
  return {
    path: pathPart || "/",
    params: new URLSearchParams(queryPart),
    hash: hashPart ? `#${hashPart}` : "",
  };
}

/**
 * Checks if a specific sub-navigation URL or view is currently active.
 */
export function isSubHrefActive(
  pathname: string | null,
  searchParams: URLSearchParams | null,
  subHref: string,
  currentHash = ""
): boolean {
  if (!pathname) return false;

  const { path: subPath, params: subParams, hash } = parseHref(subHref);

  if (pathname !== subPath) return false;

  if (hash) {
    return currentHash === hash;
  }

  const subEntries = Array.from(subParams.entries());
  if (subEntries.length === 0) {
    if (!searchParams || Array.from(searchParams.entries()).length === 0) {
      if (pathname === "/studio" && currentHash && currentHash !== "#resume") {
        return false;
      }
      return true;
    }

    const currentTab = searchParams.get("tab")?.toLowerCase();
    const currentDb = searchParams.get("db")?.toLowerCase();
    const currentView = searchParams.get("view")?.toLowerCase();
    const currentMode = searchParams.get("mode")?.toLowerCase();

    if (pathname === "/stages" && (!currentTab || currentTab === "mastery")) return true;
    if (pathname === "/architecture" && (!currentTab || currentTab === "scenarios")) return true;
    if (pathname === "/code-practice" && !currentDb && !currentTab) return true;
    if (pathname === "/spark-engine" && (!currentTab || currentTab === "architecture")) return true;
    if (pathname === "/modern-stack" && (!currentTab || currentTab === "overview" || currentTab === "compatibility")) return true;
    if (pathname === "/dataops" && (!currentTab || currentTab === "lifecycle")) return true;
    if (pathname === "/cheat-sheet" && (!currentTab || currentTab === "runbooks")) return true;
    if (pathname === "/concepts" && (!currentView || currentView === "glossary") && searchParams.get("tab")?.toLowerCase() !== "mindmap") return true;
    if (pathname === "/guided-learning" && (!currentTab || currentTab === "topics")) return true;
    if (pathname === "/qa-prep" && currentMode !== "mock") return true;
    if (pathname === "/studio") return !currentHash || currentHash === "#resume";
    if (pathname === "/sql" && (!currentTab || currentTab === "stepper")) return true;
    if (pathname === "/azure-sql" && (!currentView || currentView === "tracks")) return true;
    if (pathname === "/curriculum-1200" && (!currentView || currentView === "tracks")) return true;

    return false;
  }

  // Handle legacy /concepts?tab=mindmap resolving to /concepts?view=mindmap
  if (pathname === "/concepts" && subParams.get("view") === "mindmap") {
    const curView = (searchParams?.get("view") || searchParams?.get("tab"))?.toLowerCase();
    return curView === "mindmap";
  }

  for (const [key, val] of subEntries) {
    const currentVal = searchParams?.get(key)?.toLowerCase();
    const targetVal = val.toLowerCase();

    if (!currentVal) {
      if (pathname === "/stages" && key === "tab" && targetVal === "mastery") return true;
      if (pathname === "/architecture" && key === "tab" && targetVal === "scenarios") return true;
      if (pathname === "/code-practice" && key === "db" && targetVal === "pyspark" && !searchParams?.get("tab")) return true;
      if (pathname === "/spark-engine" && key === "tab" && targetVal === "architecture") return true;
      if (pathname === "/dataops" && key === "tab" && targetVal === "lifecycle") return true;
      if (pathname === "/cheat-sheet" && key === "tab" && targetVal === "runbooks") return true;
      if (pathname === "/modern-stack" && key === "tab" && targetVal === "compatibility") return true;
      if (pathname === "/concepts" && key === "view" && targetVal === "glossary" && searchParams?.get("tab")?.toLowerCase() !== "mindmap") return true;
      if (pathname === "/guided-learning" && key === "tab" && targetVal === "topics") return true;
      if (pathname === "/sql" && key === "tab" && targetVal === "stepper") return true;
      if (pathname === "/azure-sql" && key === "view" && targetVal === "tracks") return true;
      if (pathname === "/curriculum-1200" && key === "view" && targetVal === "tracks") return true;
      return false;
    }

    if (currentVal !== targetVal) return false;
  }
  return true;
}

/**
 * Determines whether a top-level NavItem matches the current URL (accounting for query strings and exclusions).
 * Returns true for the exact page owning the current route+query.
 */
export function isNavItemActive(
  pathname: string | null,
  searchParams: URLSearchParams | null,
  item: NavItem,
  currentHash = ""
): boolean {
  if (!pathname) return false;
  if (item.href === "/") return pathname === "/";

  // Check if excluded by a sibling page owning a specific query param (e.g. ?tab=matrix, ?tab=cost, ?mode=mock)
  if (item.excludeQuery && searchParams) {
    for (const [key, excludedValues] of Object.entries(item.excludeQuery)) {
      const val = searchParams.get(key)?.toLowerCase();
      if (val && excludedValues.includes(val)) {
        return false;
      }
    }
  }

  // If the item itself has a query string (e.g. /code-practice?tab=matrix, /modern-stack?tab=cost, /qa-prep?mode=mock)
  if (item.href.includes("?")) {
    return isSubHrefActive(pathname, searchParams, item.href, currentHash);
  }

  // Special case: /code-practice?tab=runbooks belongs to Troubleshooting under 4 · Operate
  if (item.id === "troubleshooting" && pathname === "/code-practice" && searchParams?.get("tab")?.toLowerCase() === "runbooks") {
    return true;
  }

  if (item.matches && item.matches.some((m) => pathname === m || pathname.startsWith(`${m}/`))) {
    return true;
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Checks if any child subItem of a NavItem is currently active.
 * Used so only the active leaf gets the primary active marker when a subItem is expanded.
 */
export function hasActiveSubItem(
  pathname: string | null,
  searchParams: URLSearchParams | null,
  item: NavItem,
  currentHash = ""
): boolean {
  if (!item.subItems || item.subItems.length === 0) return false;
  return item.subItems.some((sub) => isSubHrefActive(pathname, searchParams, sub.href, currentHash));
}

/**
 * Finds the section and page metadata for a given pathname + searchParams (used by Breadcrumbs).
 */
export function resolveBreadcrumbContext(
  pathname: string | null,
  searchParams: URLSearchParams | null,
  currentHash = ""
): {
  section?: NavGroup;
  page?: NavItem;
  subItem?: SubNavItem;
} {
  if (!pathname || pathname === "/") return {};

  const allGroups: NavGroup[] = [
    ...CURRICULUM_SECTIONS,
    { id: "utilities", title: "Utilities", order: 6, kind: "utility", items: UTILITY_NAV_ITEMS },
    { id: "resources", title: "Resources", order: 7, kind: "resource", items: RESOURCE_FOOTER_ITEMS },
  ];

  // First pass: check query-specific items (Compare Code, Cost & FinOps, Mock Interviews)
  for (const group of allGroups) {
    for (const item of group.items) {
      if (item.href.includes("?") && isNavItemActive(pathname, searchParams, item, currentHash)) {
        return { section: group, page: item };
      }
    }
  }

  // Second pass: check standard items & subitems
  for (const group of allGroups) {
    for (const item of group.items) {
      if (isNavItemActive(pathname, searchParams, item, currentHash)) {
        const subItem = item.subItems?.find((sub) =>
          isSubHrefActive(pathname, searchParams, sub.href, currentHash)
        );
        return { section: group, page: item, subItem };
      }
    }
  }

  return {};
}
