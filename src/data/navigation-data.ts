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
} from "lucide-react";

export interface SubNavItem {
  label: string;
  href: string;
  badge?: string;
  icon?: React.ElementType;
}

export interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  pill?: { text: string; variant: "easy" | "medium" | "hard" | "architect" | "new" | "info" };
  matches?: string[];
  subItems?: SubNavItem[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export interface FlatNavPage {
  id: string;
  label: string;
  shortLabel: string;
  href: string;
  category: string;
  categoryColor: string;
  icon: React.ElementType;
  badge?: string;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Start",
    items: [
      { label: "Home", href: "/", icon: Home },
      {
        label: "Search All Content",
        href: "/search-topics",
        icon: Search,
        matches: ["/search-topics", "/browser"],
        pill: { text: "⌘K", variant: "info" },
      },
    ],
  },
  {
    title: "Learn",
    items: [
      {
        label: "Guided Learning",
        href: "/guided-learning",
        icon: Route,
        matches: ["/guided-learning", "/learning-paths", "/learn", "/plan"],
        pill: { text: "Tracks", variant: "info" },
        subItems: [
          { label: "Topic Tracks", href: "/guided-learning" },
          { label: "Career Curricula", href: "/guided-learning?tab=curricula", badge: `${CONTENT_COUNTS.learningPaths} Paths` },
          { label: "Topic Tree", href: "/guided-learning?tab=tree", badge: `${CONTENT_COUNTS.deepDiveTopics} Dives` },
        ],
      },
      {
        label: "Concepts",
        href: "/concepts",
        icon: BookOpen,
        matches: ["/concepts", "/mindmap"],
        pill: { text: `${formatContentCount(CONTENT_COUNTS.concepts)}`, variant: "easy" },
        subItems: [
          { label: "Glossary & Cards", href: "/concepts", badge: `${formatContentCount(CONTENT_COUNTS.concepts)}` },
          { label: "Mind Map", href: "/concepts?view=mindmap", badge: "Interactive" },
          { label: "Flashcards", href: "/concepts?view=study", badge: "Recall" },
        ],
      },
      {
        label: "SQL Study Guide",
        href: "/sql",
        icon: Database,
        matches: ["/sql", "/sql-study-guide"],
        pill: { text: "Guide", variant: "new" },
        subItems: [
          { label: "Execution Stepper", href: "/sql?tab=stepper", badge: "S-F-W-G-H-O" },
          { label: "Window Visualizer", href: "/sql?tab=window", badge: "Live" },
          { label: "Rosetta Stone", href: "/sql?tab=rosetta", badge: "5 Engines" },
          { label: "Practice Drills", href: "/sql?tab=drills", badge: "4 Tiers" },
        ],
      },
      {
        label: "Mastery Stages",
        href: "/stages",
        icon: Workflow,
        pill: { text: "Stages", variant: "info" },
        subItems: [
          { label: "Mastery Journey", href: "/stages?tab=mastery" },
          { label: "Lakehouse Flow", href: "/stages?tab=lakehouse" },
          { label: "Production Flows", href: "/stages?tab=flows", badge: "8 Flows" },
        ],
      },
    ],
  },
  {
    title: "Practise",
    items: [
      {
        label: "Code Practice",
        href: "/code-practice",
        icon: Code2,
        matches: ["/code-practice", "/code-practice/databricks"],
        pill: { text: "Drills", variant: "medium" },
        subItems: [
          { label: "PySpark Drills", href: "/code-practice?db=pyspark", badge: `${formatContentCount(CONTENT_COUNTS.pysparkDrills)}` },
          { label: "Spark SQL", href: "/code-practice?db=sparksql", badge: `${formatContentCount(CONTENT_COUNTS.sparkSqlDrills)}` },
          { label: "Python & Polars", href: "/code-practice?db=python", badge: `${formatContentCount(CONTENT_COUNTS.pythonDrills)}` },
          { label: "T-SQL", href: "/code-practice?db=mssql", badge: `${formatContentCount(CONTENT_COUNTS.mssqlDrills)}` },
          { label: "Databricks Hub", href: "/code-practice/databricks", badge: `${formatContentCount(CONTENT_COUNTS.databricksOps)}` },
          { label: "Language Matrix", href: "/code-practice?tab=matrix", badge: `${CONTENT_COUNTS.polyglotMatrix}` },
          { label: "Runbooks", href: "/code-practice?tab=runbooks", badge: `${CONTENT_COUNTS.combinedPythonRunbooks}` },
        ],
      },
      {
        label: "Spark Lab",
        href: "/spark-engine",
        icon: Cpu,
        matches: ["/spark-engine", "/spark-catalyst", "/visualizer", "/spark-visualizer"],
        pill: { text: "Spark", variant: "medium" },
        subItems: [
          { label: "Engine & Memory Lab", href: "/spark-engine" },
          { label: "Catalyst & Visualizer", href: "/spark-engine?tab=catalyst", badge: "Live" },
          { label: "Execution Simulator", href: "/spark-engine?tab=simulator", badge: "DAG" },
          { label: "Memory Architecture", href: "/spark-engine?tab=memory", badge: "GC" },
        ],
      },
    ],
  },
  {
    title: "Design & Operate",
    items: [
      {
        label: "Architecture",
        href: "/architecture",
        icon: Layers,
        pill: { text: `${formatContentCount(CONTENT_COUNTS.scenarios)}+`, variant: "architect" },
        subItems: [
          { label: "System Scenarios", href: "/architecture?tab=scenarios", badge: `${formatContentCount(CONTENT_COUNTS.scenarios)}` },
          { label: "Distributed Systems", href: "/architecture?tab=distributed", badge: "Systems" },
        ],
      },
      {
        label: "Whiteboards",
        href: "/whiteboards",
        icon: Sparkles,
        matches: ["/whiteboards", "/blueprints", "/explore/visual-atlas"],
        pill: { text: `${CONTENT_COUNTS.whiteboards}`, variant: "architect" },
        subItems: [
          { label: "Blueprint Gallery", href: "/whiteboards", badge: `${CONTENT_COUNTS.whiteboards}` },
          { label: "Visual Atlas", href: "/explore/visual-atlas", badge: "Atlas" },
        ],
      },
      {
        label: "Modern Stack",
        href: "/modern-stack",
        icon: Cloud,
        pill: { text: "Matrix", variant: "easy" },
        subItems: [
          { label: "Compatibility Matrix", href: "/modern-stack?tab=compatibility", badge: "10 Engines" },
          { label: "Cost & FinOps", href: "/modern-stack?tab=cost", badge: `${CONTENT_COUNTS.finopsPlaybooks}` },
          { label: "Engine Simulators", href: "/modern-stack?tab=simulators", badge: "6 Tools" },
          { label: "AI & Vector Serving", href: "/modern-stack?tab=ai", badge: "RAG" },
        ],
      },
      {
        label: "DataOps",
        href: "/dataops",
        icon: Workflow,
        pill: { text: "E2E", variant: "info" },
        subItems: [
          { label: "Connections & Secrets", href: "/dataops?tab=connectivity" },
          { label: "CI/CD Pipelines", href: "/dataops?tab=cicd", badge: "5 Paths" },
          { label: "SDLC Lifecycle", href: "/dataops?tab=lifecycle", badge: `${CONTENT_COUNTS.sdlcControls} Controls` },
          { label: "Architecture Flow", href: "/dataops?tab=diagram", badge: "Flow" },
        ],
      },
      {
        label: "Cheat Sheets",
        href: "/cheat-sheet",
        icon: FileCode2,
        pill: { text: "Sheets", variant: "medium" },
        subItems: [
          { label: "Incident Runbooks", href: "/cheat-sheet?tab=runbooks", badge: `${CONTENT_COUNTS.incidentRunbooks}` },
          { label: "Databricks References", href: "/cheat-sheet?tab=databricks", badge: `${CONTENT_COUNTS.databricksCheatCards}` },
        ],
      },
    ],
  },
  {
    title: "Career & Workspace",
    items: [
      {
        label: "Interview Practice",
        href: "/qa-prep",
        icon: MessageSquare,
        matches: ["/qa-prep", "/boost"],
        pill: { text: `${formatContentCount(CONTENT_COUNTS.qa)}+`, variant: "hard" },
      },
      {
        label: "Company Research",
        href: "/company-research",
        icon: Briefcase,
        pill: { text: `${formatContentCount(CONTENT_COUNTS.companyProfiles)}+`, variant: "new" },
      },
      {
        label: "My Studio",
        href: "/studio",
        icon: User,
        matches: ["/studio", "/goal", "/deployments"],
        pill: { text: "Personal", variant: "info" },
        subItems: [
          { label: "Learning Progress", href: "/studio" },
          { label: "Bookmarks", href: "/studio#bookmarks" },
        ],
      },
      {
        label: "Repositories",
        href: "/repositories",
        icon: FolderGit2,
        matches: ["/repositories", "/repos"],
        pill: { text: "14 projects", variant: "info" },
      },
      {
        label: "Security & Contact",
        href: "/security",
        icon: ShieldCheck,
      },
    ],
  },
];

export const ALL_FLAT_PAGES_AND_SUBPAGES: FlatNavPage[] = [
  { id: "home", label: "Home Dashboard", shortLabel: "Home", href: "/", category: "Start", categoryColor: "blue", icon: Home },
  { id: "search-topics", label: "Search All Content", shortLabel: "Search", href: "/search-topics", category: "Start", categoryColor: "blue", icon: Search },

  // Learn
  { id: "guided-learning", label: "Guided Learning Tracks", shortLabel: "Guided Tracks", href: "/guided-learning", category: "Learn", categoryColor: "indigo", icon: Route, badge: "Path" },
  { id: "guided-curricula", label: "Career Curricula", shortLabel: "Curricula", href: "/guided-learning?tab=curricula", category: "Learn", categoryColor: "indigo", icon: GraduationCap, badge: `${CONTENT_COUNTS.learningPaths} Paths` },
  { id: "learning-tree", label: "Master Lab & Topic Tree", shortLabel: "Lab Tree", href: "/guided-learning?tab=tree", category: "Learn", categoryColor: "indigo", icon: GitBranch, badge: `${CONTENT_COUNTS.deepDiveTopics} Dives` },
  { id: "concepts", label: "Concepts Glossary", shortLabel: "Glossary", href: "/concepts", category: "Learn", categoryColor: "emerald", icon: BookOpen, badge: `${formatContentCount(CONTENT_COUNTS.concepts)}` },
  { id: "mindmap", label: "Concepts Mind Map", shortLabel: "Mind Map", href: "/concepts?view=mindmap", category: "Learn", categoryColor: "emerald", icon: GitBranch, badge: "Interactive" },
  { id: "concepts-study", label: "Flashcards Study", shortLabel: "Flashcards", href: "/concepts?view=study", category: "Learn", categoryColor: "emerald", icon: BookOpen, badge: "Recall" },
  { id: "sql-guide", label: "SQL Mastery Study Guide", shortLabel: "SQL Guide", href: "/sql", category: "Learn", categoryColor: "indigo", icon: Database, badge: "Guide" },
  { id: "sql-stepper", label: "SQL Clause Execution Stepper", shortLabel: "SQL Stepper", href: "/sql?tab=stepper", category: "Learn", categoryColor: "indigo", icon: Activity, badge: "S-F-W-G-H-O" },
  { id: "sql-window", label: "Window Functions Visualizer", shortLabel: "Window Visualizer", href: "/sql?tab=window", category: "Learn", categoryColor: "indigo", icon: Database, badge: "Live" },
  { id: "sql-rosetta", label: "Multi-Engine SQL Rosetta Stone", shortLabel: "SQL Rosetta", href: "/sql?tab=rosetta", category: "Learn", categoryColor: "indigo", icon: Code2, badge: "5 Engines" },
  { id: "sql-drills", label: "4-Tier SQL Practice Drills", shortLabel: "SQL Drills", href: "/sql?tab=drills", category: "Learn", categoryColor: "indigo", icon: Sparkles, badge: "4 Tiers" },
  { id: "stages", label: "Mastery Stages Hub", shortLabel: "Stages Hub", href: "/stages", category: "Learn", categoryColor: "purple", icon: Workflow, badge: "Stages" },
  { id: "stages-mastery", label: "4-Stage Mastery Journey", shortLabel: "Mastery Journey", href: "/stages?tab=mastery", category: "Learn", categoryColor: "purple", icon: Workflow, badge: "4 Stages" },
  { id: "stages-lakehouse", label: "7-Stage Lakehouse Flow", shortLabel: "Lakehouse Flow", href: "/stages?tab=lakehouse", category: "Learn", categoryColor: "purple", icon: Workflow, badge: "7 Stages" },
  { id: "stages-flows", label: "8 Production Flows", shortLabel: "Production Flows", href: "/stages?tab=flows", category: "Learn", categoryColor: "purple", icon: Activity, badge: "8 Flows" },

  // Practise
  { id: "code-practice", label: "Code Practice Hub", shortLabel: "Code Practice", href: "/code-practice", category: "Practise", categoryColor: "cyan", icon: Code2, badge: "Drills" },
  { id: "code-pyspark", label: "PySpark Drills", shortLabel: "PySpark", href: "/code-practice?db=pyspark", category: "Practise", categoryColor: "cyan", icon: Code2, badge: `${formatContentCount(CONTENT_COUNTS.pysparkDrills)}` },
  { id: "code-sparksql", label: "Spark SQL Drills", shortLabel: "Spark SQL", href: "/code-practice?db=sparksql", category: "Practise", categoryColor: "cyan", icon: Database, badge: `${formatContentCount(CONTENT_COUNTS.sparkSqlDrills)}` },
  { id: "code-python", label: "Python & Polars Drills", shortLabel: "Python & Polars", href: "/code-practice?db=python", category: "Practise", categoryColor: "cyan", icon: Code2, badge: `${formatContentCount(CONTENT_COUNTS.pythonDrills)}` },
  { id: "code-mssql", label: "T-SQL Drills", shortLabel: "T-SQL", href: "/code-practice?db=mssql", category: "Practise", categoryColor: "cyan", icon: Database, badge: `${formatContentCount(CONTENT_COUNTS.mssqlDrills)}` },
  { id: "code-databricks", label: "Databricks Coding Hub", shortLabel: "Databricks", href: "/code-practice/databricks", category: "Practise", categoryColor: "cyan", icon: Terminal, badge: `${CONTENT_COUNTS.databricksOps}` },
  { id: "code-matrix", label: "Polyglot Code Matrix", shortLabel: "Code Matrix", href: "/code-practice?tab=matrix", category: "Practise", categoryColor: "cyan", icon: FileCode2, badge: `${CONTENT_COUNTS.polyglotMatrix}` },
  { id: "code-runbooks", label: "Python Lakehouse Runbooks", shortLabel: "Runbooks", href: "/code-practice?tab=runbooks", category: "Practise", categoryColor: "cyan", icon: Terminal, badge: `${CONTENT_COUNTS.combinedPythonRunbooks}` },
  { id: "spark-engine", label: "Spark Engine Lab", shortLabel: "Spark Lab", href: "/spark-engine", category: "Practise", categoryColor: "purple", icon: Cpu, badge: "Lab" },
  { id: "spark-catalyst", label: "Catalyst Optimizer & Visualizer", shortLabel: "Catalyst Lab", href: "/spark-engine?tab=catalyst", category: "Practise", categoryColor: "purple", icon: Zap, badge: "Live" },
  { id: "spark-simulator", label: "Spark Execution Simulator", shortLabel: "Simulator", href: "/spark-engine?tab=simulator", category: "Practise", categoryColor: "purple", icon: Activity, badge: "DAG" },
  { id: "spark-memory", label: "Spark Memory Architecture", shortLabel: "Memory Lab", href: "/spark-engine?tab=memory", category: "Practise", categoryColor: "purple", icon: Cpu, badge: "GC" },

  // Design & Operate
  { id: "architecture", label: "Architecture Hub", shortLabel: "Architecture", href: "/architecture", category: "Design & Operate", categoryColor: "purple", icon: Layers, badge: `${formatContentCount(CONTENT_COUNTS.scenarios)}+` },
  { id: "arch-scenarios", label: "System Blueprints & Scenarios", shortLabel: "Scenarios", href: "/architecture?tab=scenarios", category: "Design & Operate", categoryColor: "purple", icon: Layers, badge: `${formatContentCount(CONTENT_COUNTS.scenarios)}+` },
  { id: "arch-distributed", label: "Distributed Systems Scenarios", shortLabel: "Distributed", href: "/architecture?tab=distributed", category: "Design & Operate", categoryColor: "purple", icon: Network, badge: "Systems" },
  { id: "whiteboards", label: "Whiteboard Mastery Hub", shortLabel: "Whiteboards", href: "/whiteboards", category: "Design & Operate", categoryColor: "purple", icon: Sparkles, badge: `${CONTENT_COUNTS.whiteboards} Blueprints` },
  { id: "visual-atlas", label: "Data Engineering Visual Atlas", shortLabel: "Visual Atlas", href: "/explore/visual-atlas", category: "Design & Operate", categoryColor: "purple", icon: Sparkles, badge: "Atlas" },
  { id: "modern-stack", label: "Modern Stack Matrix & FinOps", shortLabel: "Modern Stack", href: "/modern-stack", category: "Design & Operate", categoryColor: "purple", icon: Cloud, badge: "Matrix" },
  { id: "modern-compat", label: "Cloud × Table Compatibility", shortLabel: "Compatibility", href: "/modern-stack?tab=compatibility", category: "Design & Operate", categoryColor: "purple", icon: Zap, badge: "10 Engines" },
  { id: "modern-cost", label: "FinOps Cost Playbooks", shortLabel: "FinOps", href: "/modern-stack?tab=cost", category: "Design & Operate", categoryColor: "purple", icon: Zap, badge: `${CONTENT_COUNTS.finopsPlaybooks}` },
  { id: "modern-simulators", label: "Engine Simulators", shortLabel: "Simulators", href: "/modern-stack?tab=simulators", category: "Design & Operate", categoryColor: "purple", icon: Cpu, badge: "6 Tools" },
  { id: "modern-ai", label: "AI & Vector Serving", shortLabel: "AI & Vectors", href: "/modern-stack?tab=ai", category: "Design & Operate", categoryColor: "purple", icon: Zap, badge: "RAG" },
  { id: "dataops", label: "DataOps & CI/CD Hub", shortLabel: "DataOps", href: "/dataops", category: "Design & Operate", categoryColor: "purple", icon: Workflow, badge: "E2E" },
  { id: "dataops-conn", label: "Tool Connectivity & Secrets", shortLabel: "Tool Secrets", href: "/dataops?tab=connectivity", category: "Design & Operate", categoryColor: "purple", icon: Network, badge: "Secrets" },
  { id: "dataops-cicd", label: "CI/CD Alternatives & Pipelines", shortLabel: "CI/CD Pipelines", href: "/dataops?tab=cicd", category: "Design & Operate", categoryColor: "purple", icon: GitBranch, badge: "CI/CD" },
  { id: "dataops-lifecycle", label: "360° SDLC Lifecycle Playbook", shortLabel: "SDLC Lifecycle", href: "/dataops?tab=lifecycle", category: "Design & Operate", categoryColor: "purple", icon: Workflow, badge: `${CONTENT_COUNTS.sdlcControls} Controls` },
  { id: "dataops-diagram", label: "Architecture Flow Canvas", shortLabel: "Architecture Flow", href: "/dataops?tab=diagram", category: "Design & Operate", categoryColor: "teal", icon: Layers, badge: "Flow" },
  { id: "cheat-sheet", label: "Production Cheat Sheets", shortLabel: "Cheat Sheet", href: "/cheat-sheet", category: "Design & Operate", categoryColor: "cyan", icon: FileCode2, badge: "Runbooks" },
  { id: "cheat-runbooks", label: "Severity-1 Incident Runbooks", shortLabel: "Runbooks", href: "/cheat-sheet?tab=runbooks", category: "Design & Operate", categoryColor: "cyan", icon: Terminal, badge: `${CONTENT_COUNTS.incidentRunbooks}` },
  { id: "dbx-cheat-sheet", label: "Databricks Cheat Sheets", shortLabel: "DBX Sheets", href: "/cheat-sheet?tab=databricks", category: "Design & Operate", categoryColor: "cyan", icon: Terminal, badge: `${CONTENT_COUNTS.databricksCheatCards}` },

  // Career & Workspace
  { id: "qa-prep", label: "Interview Practice Bank", shortLabel: "Interview Bank", href: "/qa-prep", category: "Career & Workspace", categoryColor: "amber", icon: MessageSquare, badge: `${formatContentCount(CONTENT_COUNTS.qa)}+` },
  { id: "company-research", label: "Target Company Intel", shortLabel: "Company Intel", href: "/company-research", category: "Career & Workspace", categoryColor: "amber", icon: Briefcase, badge: `${formatContentCount(CONTENT_COUNTS.companyProfiles)} GCCs` },
  { id: "studio", label: "My Learning Studio", shortLabel: "My Studio", href: "/studio", category: "Career & Workspace", categoryColor: "indigo", icon: User, badge: "Personal" },
  { id: "studio-bookmarks", label: "Saved Bookmarks", shortLabel: "Bookmarks", href: "/studio#bookmarks", category: "Career & Workspace", categoryColor: "indigo", icon: User, badge: "Saved" },
  { id: "repositories", label: "Public Repository Library", shortLabel: "Repositories", href: "/repositories", category: "Career & Workspace", categoryColor: "blue", icon: FolderGit2, badge: "14 projects" },
  { id: "security", label: "Security & Contact", shortLabel: "Security", href: "/security", category: "Career & Workspace", categoryColor: "blue", icon: ShieldCheck },
];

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

  const [urlWithoutHash, hash] = subHref.split("#");
  const [subPath, subQuery] = urlWithoutHash.split("?");

  if (pathname !== subPath) return false;

  // Handle hash if present (use caller-supplied hydrated hash to avoid SSR mismatch)
  if (hash) {
    return currentHash === `#${hash}`;
  }

  // If subHref has NO query string
  if (!subQuery) {
    if (!searchParams || Array.from(searchParams.entries()).length === 0) {
      if (pathname === "/studio" && currentHash === "#bookmarks") {
        return false;
      }
      return true;
    }
    const currentTab = searchParams.get("tab")?.toLowerCase();
    const currentDb = searchParams.get("db")?.toLowerCase();
    const currentView = searchParams.get("view")?.toLowerCase();
    const currentLocation = searchParams.get("location")?.toLowerCase();
    const currentDifficulty = searchParams.get("difficulty")?.toLowerCase();
    const currentDomain = searchParams.get("domain")?.toLowerCase();

    // Default views match when on base path without conflicting query params
    if (pathname === "/stages" && (!currentTab || currentTab === "mastery")) return true;
    if (pathname === "/architecture" && (!currentTab || currentTab === "scenarios")) return true;
    if (pathname === "/code-practice" && (!currentDb && !currentTab)) return true;
    if (pathname === "/spark-engine" && (!currentTab || currentTab === "architecture")) return true;
    if (pathname === "/modern-stack" && (!currentTab || currentTab === "overview" || currentTab === "compatibility")) return true;
    if (pathname === "/dataops" && (!currentTab || currentTab === "connectivity")) return true;
    if (pathname === "/cheat-sheet" && (!currentTab || currentTab === "runbooks")) return true;
    if (pathname === "/concepts" && (!currentView || currentView === "glossary")) return true;
    if (pathname === "/guided-learning" && (!currentTab || currentTab === "topics")) return true;
    if (pathname === "/qa-prep" && !currentDifficulty && (!currentDomain || currentDomain === "all")) return true;
    if (pathname === "/company-research" && !currentLocation && (!currentView || currentView === "cards")) return true;
    if (pathname === "/studio") {
      return currentHash !== "#bookmarks";
    }

    return false;
  }

  if (!searchParams) return false;
  const subParams = new URLSearchParams(subQuery);
  for (const [key, val] of subParams.entries()) {
    const currentVal = searchParams.get(key)?.toLowerCase();
    const targetVal = val.toLowerCase();

    // Handle defaults when currentVal is omitted from URL
    if (!currentVal) {
      if (pathname === "/stages" && key === "tab" && targetVal === "mastery") return true;
      if (pathname === "/architecture" && key === "tab" && targetVal === "scenarios") return true;
      if (pathname === "/code-practice" && key === "db" && targetVal === "pyspark") return true;
      if (pathname === "/spark-engine" && key === "tab" && targetVal === "architecture") return true;
      if (pathname === "/dataops" && key === "tab" && targetVal === "connectivity") return true;
      if (pathname === "/cheat-sheet" && key === "tab" && targetVal === "runbooks") return true;
      if (pathname === "/modern-stack" && key === "tab" && (targetVal === "compatibility" || targetVal === "overview")) return true;
      if (pathname === "/concepts" && key === "view" && targetVal === "glossary") return true;
      if (pathname === "/guided-learning" && key === "tab" && targetVal === "topics") return true;
      return false;
    }

    if (currentVal !== targetVal) return false;
  }
  return true;
}

export interface SitemapSection {
  title: string;
  badge?: string;
  pages: {
    label: string;
    href: string;
    badge?: string;
    subpages?: { label: string; href: string; badge?: string }[];
  }[];
}

export const SITEMAP_SECTIONS: SitemapSection[] = [
  {
    title: "Start & Learn",
    badge: "Foundations",
    pages: [
      { label: "Home Dashboard", href: "/" },
      { label: "Search All Content", href: "/search-topics", badge: "⌘K" },
      { label: "Guided Learning", href: "/guided-learning", badge: `${CONTENT_COUNTS.guidedTracks} Tracks` },
      { label: "Concepts & Mind Map", href: "/concepts", badge: `${formatContentCount(CONTENT_COUNTS.concepts)}` },
      { label: "SQL Study Guide", href: "/sql", badge: "Guide" },
      { label: "Mastery Stages", href: "/stages", badge: "Stages" },
    ],
  },
  {
    title: "Practise & Labs",
    badge: "Hands-On",
    pages: [
      { label: "Code Practice Hub", href: "/code-practice", badge: "Drills" },
      { label: "Databricks Coding Hub", href: "/code-practice/databricks", badge: `${CONTENT_COUNTS.databricksOps}` },
      { label: "Spark Lab & Catalyst", href: "/spark-engine", badge: "Live" },
    ],
  },
  {
    title: "Design & Operate",
    badge: "Production",
    pages: [
      { label: "Architecture Scenarios", href: "/architecture", badge: `${formatContentCount(CONTENT_COUNTS.scenarios)}+` },
      { label: "Whiteboards & Atlas", href: "/whiteboards", badge: `${CONTENT_COUNTS.whiteboards}` },
      { label: "Modern Stack & FinOps", href: "/modern-stack", badge: "Matrix" },
      { label: "DataOps & CI/CD", href: "/dataops", badge: "E2E" },
      { label: "Cheat Sheets & PDFs", href: "/cheat-sheet", badge: `${CONTENT_COUNTS.cheatSheetsTotal}` },
    ],
  },
  {
    title: "Career & Workspace",
    badge: "Personal",
    pages: [
      { label: "Interview Practice", href: "/qa-prep", badge: `${formatContentCount(CONTENT_COUNTS.qa)}+` },
      { label: "Company Research", href: "/company-research", badge: `${formatContentCount(CONTENT_COUNTS.companyProfiles)} GCCs` },
      { label: "My Studio", href: "/studio", badge: "Workspace" },
      { label: "Repositories", href: "/repositories", badge: "14 Projects" },
      { label: "Security & Contact", href: "/security" },
    ],
  },
];
