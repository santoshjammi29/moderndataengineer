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
  Flame,
  Compass,
  Building2,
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
  /** When true, only exact pathname matches (prevents /code-practice from matching /code-practice/databricks) */
  exactMatch?: boolean;
  /** Query params that exclude this item from being active (e.g. when a sibling page owns ?tab=runbooks or ?mode=mock) */
  excludeQuery?: Record<string, string[]>;
  subItems?: SubNavItem[];
  categoryColor?: string;
  /** Optional sub-cluster heading within large pillars (e.g., Platforms & Engines) */
  subGroup?: string;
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

export interface DomainHubLink {
  id: string;
  label: string;
  shortLabel?: string;
  href: string;
  description: string;
  icon: React.ElementType;
  badge?: string;
}

export interface DomainHubGroup {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  accentColor: "blue" | "indigo" | "emerald" | "amber" | "teal" | "purple";
  items: DomainHubLink[];
}

// ============================================================================
// Single Source of Truth: Canonical 5-Pillar + Workspace IA Registry (43/43)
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
    label: "Security & Disclosure",
    shortLabel: "Security",
    href: "/security",
    icon: ShieldCheck,
    categoryColor: "blue",
  },
];

export const CURRICULUM_SECTIONS: NavGroup[] = [
  {
    id: "learn",
    title: "1 · Learn & Roadmaps",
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
            label: "Deep Dives",
            href: "/guided-learning?tab=tree",
            badge: `${CONTENT_COUNTS.deepDiveTopics}`,
            icon: GitBranch,
          },
        ],
      },
      {
        id: "concepts",
        label: "Core Concepts",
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
        id: "curriculum-1200",
        label: "DE 1200 Curriculum",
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
        id: "learning-stages",
        label: "Mastery & Stages",
        shortLabel: "Stages",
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
    id: "platforms",
    title: "2 · Platforms & Engines",
    shortTitle: "Platforms",
    order: 2,
    kind: "curriculum",
    badge: "15 Hubs",
    items: [
      {
        id: "databricks",
        label: "Databricks",
        shortLabel: "Databricks",
        href: "/databricks",
        icon: Flame,
        pill: { text: "Lakehouse", variant: "medium" },
        categoryColor: "indigo",
        subGroup: "Cloud Platforms",
      },
      {
        id: "fabric",
        label: "Microsoft Fabric",
        shortLabel: "Fabric",
        href: "/fabric",
        icon: Cloud,
        pill: { text: "OneLake", variant: "new" },
        categoryColor: "cyan",
        subGroup: "Cloud Platforms",
      },
      {
        id: "snowflake",
        label: "Snowflake",
        shortLabel: "Snowflake",
        href: "/snowflake",
        icon: Cloud,
        pill: { text: "Multi-Cloud", variant: "info" },
        categoryColor: "blue",
        subGroup: "Cloud Platforms",
      },
      {
        id: "azure",
        label: "Azure Data",
        shortLabel: "Azure",
        href: "/azure",
        icon: Cloud,
        pill: { text: "Cloud", variant: "info" },
        categoryColor: "blue",
        subGroup: "Cloud Platforms",
      },
      {
        id: "azure-sql-200",
        label: "Azure SQL 200",
        shortLabel: "Azure SQL",
        href: "/azure-sql",
        icon: Database,
        matches: ["/azure-sql"],
        pill: { text: "200", variant: "new" },
        categoryColor: "blue",
        subGroup: "Cloud Platforms",
        subItems: [
          { id: "azure-sql-tracks", label: "20 Tracks", href: "/azure-sql?view=tracks", isDefault: true, icon: Layers },
          { id: "azure-sql-all", label: "All 200 Concepts", href: "/azure-sql?view=all", icon: Database },
          { id: "azure-sql-whiteboards", label: "Whiteboards", href: "/azure-sql?view=whiteboards", icon: Network },
        ],
      },
      {
        id: "sql-guide",
        label: "SQL Mastery Guide",
        shortLabel: "SQL Guide",
        href: "/sql",
        icon: Database,
        matches: ["/sql", "/sql-study-guide"],
        pill: { text: "Guide", variant: "new" },
        categoryColor: "indigo",
        subGroup: "SQL, Python, Modeling & Formats",
        subItems: [
          { id: "sql-stepper", label: "Query Execution", href: "/sql?tab=stepper", isDefault: true, icon: Activity },
          { id: "sql-window", label: "Windows", href: "/sql?tab=window", icon: Database },
          { id: "sql-rosetta", label: "Dialect Differences", href: "/sql?tab=rosetta", icon: Code2 },
          { id: "sql-drills", label: "Try a Problem", href: "/sql?tab=drills", icon: Sparkles },
        ],
      },
      {
        id: "python-fullstack",
        label: "Python Full-Stack",
        shortLabel: "Python",
        href: "/python",
        icon: Code2,
        pill: { text: "Polars", variant: "easy" },
        categoryColor: "emerald",
        subGroup: "SQL, Python, Modeling & Formats",
      },
      {
        id: "table-formats",
        label: "Open Table Formats",
        shortLabel: "Table Formats",
        href: "/table-formats",
        icon: Layers,
        pill: { text: "Delta/Iceberg", variant: "medium" },
        categoryColor: "indigo",
        subGroup: "SQL, Python, Modeling & Formats",
      },
      {
        id: "data-modeling",
        label: "Data Modeling",
        shortLabel: "Modeling",
        href: "/data-modeling",
        icon: Network,
        pill: { text: "Schema", variant: "easy" },
        categoryColor: "indigo",
        subGroup: "SQL, Python, Modeling & Formats",
      },
      {
        id: "spark-lab",
        label: "Apache Spark Lab",
        shortLabel: "Spark Lab",
        href: "/spark-engine",
        icon: Cpu,
        matches: ["/spark-engine", "/spark-catalyst", "/visualizer", "/spark-visualizer"],
        pill: { text: "Spark", variant: "medium" },
        categoryColor: "purple",
        subGroup: "Compute, Streaming & Pipelines",
        subItems: [
          { id: "spark-basics", label: "Execution Basics", href: "/spark-engine", isDefault: true },
          { id: "spark-catalyst", label: "Catalyst", href: "/spark-engine?tab=catalyst", icon: Zap },
          { id: "spark-memory", label: "Shuffle & Memory", href: "/spark-engine?tab=memory", icon: Cpu },
          { id: "spark-simulator", label: "Simulator", href: "/spark-engine?tab=simulator", icon: Activity },
          { id: "spark-triage", label: "Diagnose a Slow Job", href: "/spark-engine?tab=curriculum" },
        ],
      },
      {
        id: "streaming",
        label: "Streaming & CDC",
        shortLabel: "Streaming",
        href: "/streaming",
        icon: Activity,
        pill: { text: "Kafka/Flink", variant: "hard" },
        categoryColor: "cyan",
        subGroup: "Compute, Streaming & Pipelines",
      },
      {
        id: "dbt",
        label: "dbt & Analytics Eng",
        shortLabel: "dbt",
        href: "/dbt",
        icon: GitBranch,
        pill: { text: "Transform", variant: "easy" },
        categoryColor: "emerald",
        subGroup: "Compute, Streaming & Pipelines",
      },
      {
        id: "airflow",
        label: "Apache Airflow",
        shortLabel: "Airflow",
        href: "/airflow",
        icon: Workflow,
        pill: { text: "Orchestrate", variant: "medium" },
        categoryColor: "cyan",
        subGroup: "Compute, Streaming & Pipelines",
      },
      {
        id: "powerbi",
        label: "Power BI & Semantic",
        shortLabel: "Power BI",
        href: "/powerbi",
        icon: Activity,
        pill: { text: "Direct Lake", variant: "info" },
        categoryColor: "blue",
        subGroup: "Analytics, BI & AI",
      },
      {
        id: "ai-rag",
        label: "AI & Governed RAG",
        shortLabel: "AI & RAG",
        href: "/ai-rag",
        icon: Sparkles,
        pill: { text: "LLM/Agent", variant: "architect" },
        categoryColor: "purple",
        subGroup: "Analytics, BI & AI",
      },
    ],
  },
  {
    id: "design",
    title: "3 · Design & Practice",
    shortTitle: "Design",
    order: 3,
    kind: "curriculum",
    badge: "Architecture",
    items: [
      {
        id: "system-design",
        label: "System Scenarios",
        shortLabel: "Scenarios",
        href: "/architecture",
        icon: Layers,
        pill: { text: `${formatContentCount(CONTENT_COUNTS.scenarios)}+`, variant: "architect" },
        categoryColor: "purple",
        subGroup: "Architecture & Domain Solutions",
        subItems: [
          { id: "arch-scenarios", label: "Scenarios", href: "/architecture?tab=scenarios", isDefault: true },
          { id: "arch-distributed", label: "Distributed Systems", href: "/architecture?tab=distributed", icon: Network },
        ],
      },
      {
        id: "distributed-system-design",
        label: "System Design Hub",
        shortLabel: "System Design",
        href: "/system-design",
        icon: Compass,
        pill: { text: "CAP/Mesh", variant: "architect" },
        categoryColor: "purple",
        subGroup: "Architecture & Domain Solutions",
      },
      {
        id: "whiteboards",
        label: "Whiteboard Gallery",
        shortLabel: "Whiteboards",
        href: "/whiteboards",
        icon: Sparkles,
        matches: ["/whiteboards", "/blueprints"],
        pill: { text: `${CONTENT_COUNTS.whiteboards}`, variant: "architect" },
        categoryColor: "purple",
        subGroup: "Architecture & Domain Solutions",
      },
      {
        id: "platform-choices",
        label: "Modern Stack Matrix",
        shortLabel: "Modern Stack",
        href: "/modern-stack",
        icon: Cloud,
        pill: { text: "Matrix", variant: "easy" },
        categoryColor: "purple",
        subGroup: "Architecture & Domain Solutions",
        subItems: [
          { id: "modern-compat", label: "Compatibility", href: "/modern-stack?tab=compatibility", isDefault: true, icon: Zap },
          { id: "modern-blueprints", label: "Blueprints", href: "/modern-stack?tab=blueprints", icon: Layers },
          { id: "modern-simulators", label: "Simulators", href: "/modern-stack?tab=simulators", icon: Cpu },
          { id: "modern-ai", label: "Specialised Serving", href: "/modern-stack?tab=ai", icon: Sparkles },
          { id: "modern-cost", label: "Cost & FinOps", href: "/modern-stack?tab=cost", icon: DollarSign },
        ],
      },
      {
        id: "banking",
        label: "Banking Risk & ALM",
        shortLabel: "Banking ALM",
        href: "/banking",
        icon: Building2,
        pill: { text: "BCBS 239", variant: "architect" },
        categoryColor: "purple",
        subGroup: "Architecture & Domain Solutions",
      },
      {
        id: "coding-problems",
        label: "Coding Practice",
        shortLabel: "Coding",
        href: "/code-practice",
        icon: Code2,
        exactMatch: true,
        matches: ["/code-practice", "/practice"],
        excludeQuery: { tab: ["runbooks"] },
        pill: { text: "Drills", variant: "medium" },
        categoryColor: "cyan",
        subGroup: "Hands-On Coding & Labs",
        subItems: [
          { id: "code-mssql", label: "SQL (T-SQL)", href: "/code-practice?db=mssql", badge: `${formatContentCount(CONTENT_COUNTS.mssqlDrills)}`, icon: Database },
          { id: "code-python", label: "Python", href: "/code-practice?db=python", badge: `${formatContentCount(CONTENT_COUNTS.pythonDrills)}`, icon: Code2 },
          { id: "code-pyspark", label: "PySpark", href: "/code-practice?db=pyspark", badge: `${formatContentCount(CONTENT_COUNTS.pysparkDrills)}`, isDefault: true, icon: Code2 },
          { id: "code-sparksql", label: "Spark SQL", href: "/code-practice?db=sparksql", badge: `${formatContentCount(CONTENT_COUNTS.sparkSqlDrills)}`, icon: Database },
          { id: "code-matrix", label: "Compare Matrix", href: "/code-practice?tab=matrix", badge: `${CONTENT_COUNTS.polyglotMatrix}`, icon: Scale },
        ],
      },
      {
        id: "databricks-coding",
        label: "Databricks Coding Hub",
        shortLabel: "Databricks Ops",
        href: "/code-practice/databricks",
        icon: Terminal,
        pill: { text: `${formatContentCount(CONTENT_COUNTS.databricksOps)}`, variant: "medium" },
        categoryColor: "cyan",
        subGroup: "Hands-On Coding & Labs",
      },
      {
        id: "labs",
        label: "Interactive Labs",
        shortLabel: "Labs",
        href: "/labs",
        icon: Wrench,
        pill: { text: "12 Tools", variant: "new" },
        categoryColor: "emerald",
        subGroup: "Hands-On Coding & Labs",
      },
    ],
  },
  {
    id: "operate",
    title: "4 · Operate & Govern",
    shortTitle: "Operate",
    order: 4,
    kind: "curriculum",
    badge: "Production",
    items: [
      {
        id: "troubleshooting",
        label: "Runbooks & Cheatsheets",
        shortLabel: "Runbooks",
        href: "/cheat-sheet",
        icon: Wrench,
        pill: { text: `${CONTENT_COUNTS.cheatSheetsTotal}`, variant: "medium" },
        categoryColor: "cyan",
        subGroup: "Runbooks, Quality & Delivery",
        subItems: [
          { id: "cheat-runbooks", label: "Incident Runbooks", href: "/cheat-sheet?tab=runbooks", badge: `${CONTENT_COUNTS.incidentRunbooks}`, isDefault: true, icon: Terminal },
          { id: "cheat-databricks", label: "Databricks References", href: "/cheat-sheet?tab=databricks", badge: `${CONTENT_COUNTS.databricksCheatCards}`, icon: FileCode2 },
          { id: "cheat-python-runbooks", label: "Python Runbooks", href: "/code-practice?tab=runbooks", badge: `${CONTENT_COUNTS.combinedPythonRunbooks}`, icon: Code2 },
        ],
      },
      {
        id: "dataops",
        label: "DataOps & SDLC",
        shortLabel: "DataOps",
        href: "/dataops",
        icon: Workflow,
        pill: { text: "E2E", variant: "info" },
        categoryColor: "purple",
        subGroup: "Runbooks, Quality & Delivery",
        subItems: [
          { id: "dataops-lifecycle", label: "Delivery Lifecycle", href: "/dataops?tab=lifecycle", isDefault: true },
          { id: "dataops-conn", label: "Connections & Secrets", href: "/dataops?tab=connectivity", icon: Network },
          { id: "dataops-cicd", label: "CI/CD", href: "/dataops?tab=cicd", icon: GitBranch },
          { id: "dataops-diagram", label: "Deployment Flow", href: "/dataops?tab=diagram", icon: Layers },
          { id: "dataops-recovery", label: "Recovery", href: "/dataops?tab=recovery", icon: ShieldCheck },
        ],
      },
      {
        id: "data-quality",
        label: "Data Quality & Contracts",
        shortLabel: "Data Quality",
        href: "/data-quality",
        icon: ShieldCheck,
        pill: { text: "WAP", variant: "easy" },
        categoryColor: "emerald",
        subGroup: "Runbooks, Quality & Delivery",
      },
      {
        id: "git-devops",
        label: "Git & DevOps Scripting",
        shortLabel: "Git & DevOps",
        href: "/git-devops",
        icon: GitBranch,
        pill: { text: "CI/CD", variant: "medium" },
        categoryColor: "cyan",
        subGroup: "Runbooks, Quality & Delivery",
      },
      {
        id: "iac",
        label: "Infrastructure as Code",
        shortLabel: "IaC",
        href: "/iac",
        icon: Terminal,
        pill: { text: "Terraform", variant: "medium" },
        categoryColor: "indigo",
        subGroup: "Runbooks, Quality & Delivery",
      },
      {
        id: "governance",
        label: "Governance & Lineage",
        shortLabel: "Governance",
        href: "/governance",
        icon: ShieldCheck,
        pill: { text: "UC/PII", variant: "info" },
        categoryColor: "blue",
        subGroup: "Governance, FinOps & Reliability",
      },
      {
        id: "finops",
        label: "FinOps & Cost",
        shortLabel: "FinOps",
        href: "/finops",
        icon: DollarSign,
        pill: { text: `${CONTENT_COUNTS.finopsPlaybooks}`, variant: "easy" },
        categoryColor: "emerald",
        subGroup: "Governance, FinOps & Reliability",
      },
      {
        id: "resilience",
        label: "Resilience & HADR",
        shortLabel: "Resilience",
        href: "/resilience",
        icon: Activity,
        pill: { text: "RPO/RTO", variant: "hard" },
        categoryColor: "amber",
        subGroup: "Governance, FinOps & Reliability",
      },
    ],
  },
  {
    id: "interviews",
    title: "5 · Interviews & Careers",
    shortTitle: "Interviews",
    order: 5,
    kind: "curriculum",
    badge: "Prep",
    items: [
      {
        id: "interview-questions",
        label: "Interview Q&A Bank",
        shortLabel: "Interview Questions",
        href: "/qa-prep",
        icon: MessageSquare,
        matches: ["/qa-prep", "/boost", "/prep"],
        excludeQuery: { mode: ["mock"] },
        pill: { text: `${formatContentCount(CONTENT_COUNTS.qa)}+`, variant: "hard" },
        categoryColor: "amber",
      },
      {
        id: "mock-interviews",
        label: "Timed Mock Interviews",
        shortLabel: "Mock Interviews",
        href: "/qa-prep?mode=mock",
        icon: Timer,
        pill: { text: "Timed", variant: "new" },
        categoryColor: "amber",
      },
      {
        id: "interview-defense",
        label: "Interview Defense & Portfolio",
        shortLabel: "Defense Playbook",
        href: "/interview",
        icon: GraduationCap,
        pill: { text: "Strategy", variant: "architect" },
        categoryColor: "amber",
      },
      {
        id: "company-research",
        label: "Company Research",
        shortLabel: "Companies",
        href: "/company-research",
        icon: Briefcase,
        pill: { text: `${formatContentCount(CONTENT_COUNTS.companyProfiles)}`, variant: "info" },
        categoryColor: "amber",
      },
    ],
  },
];

/**
 * Grouped Domain Hub Switcher (5 technical clusters; strictly excludes /security Responsible Disclosure Policy).
 */
export const DOMAIN_HUB_GROUPS: DomainHubGroup[] = [
  {
    id: "cloud-lakehouse-platforms",
    title: "Cloud & Lakehouse Platforms",
    shortTitle: "Cloud Platforms",
    description: "Core enterprise lakehouse, cloud data platform, and Azure SQL reference hubs.",
    accentColor: "blue",
    items: [
      {
        id: "hub-databricks",
        label: "Databricks",
        shortLabel: "Databricks",
        href: "/databricks",
        description: "Unity Catalog, Lakeflow, Photon, DABs, and Spark Waves.",
        icon: Flame,
        badge: "Lakehouse",
      },
      {
        id: "hub-fabric",
        label: "Microsoft Fabric",
        shortLabel: "Fabric",
        href: "/fabric",
        description: "OneLake, Direct Lake, DP-600/DP-700, and CU Estimator.",
        icon: Cloud,
        badge: "OneLake",
      },
      {
        id: "hub-snowflake",
        label: "Snowflake",
        shortLabel: "Snowflake",
        href: "/snowflake",
        description: "Virtual Warehouses, Snowpipe, Dynamic Tables, and FinOps.",
        icon: Cloud,
        badge: "Multi-Cloud",
      },
      {
        id: "hub-azure",
        label: "Azure Data",
        shortLabel: "Azure",
        href: "/azure",
        description: "ADLS Gen2, ADF, Private Link, and Azure architecture.",
        icon: Cloud,
        badge: "Cloud",
      },
      {
        id: "hub-azure-sql",
        label: "Azure SQL 200",
        shortLabel: "Azure SQL",
        href: "/azure-sql",
        description: "20 tracks, 200 Azure SQL concepts, query tuning, HADR, and whiteboards.",
        icon: Database,
        badge: "200",
      },
    ],
  },
  {
    id: "sql-python-modeling-formats",
    title: "SQL, Python, Modeling & Formats",
    shortTitle: "SQL, Code & Formats",
    description: "Query mastery, full-stack Python engineering, open table formats, and dimensional modeling.",
    accentColor: "indigo",
    items: [
      {
        id: "hub-sql",
        label: "SQL Mastery",
        shortLabel: "SQL",
        href: "/sql",
        description: "Execution stepper, window functions, dialect differences, and drills.",
        icon: Database,
        badge: "Query",
      },
      {
        id: "hub-python",
        label: "Python Full-Stack",
        shortLabel: "Python",
        href: "/python",
        description: "Arrow, Polars, FastAPI, concurrency, and runnable data drills.",
        icon: Code2,
        badge: "Code",
      },
      {
        id: "hub-table-formats",
        label: "Table Formats",
        shortLabel: "Table Formats",
        href: "/table-formats",
        description: "Delta Lake, Apache Iceberg, Liquid Clustering, and Deletion Vectors.",
        icon: Layers,
        badge: "Delta/Iceberg",
      },
      {
        id: "hub-data-modeling",
        label: "Data Modeling",
        shortLabel: "Modeling",
        href: "/data-modeling",
        description: "Kimball star schema, SCD2, Data Vault 2.0, and sargability.",
        icon: Network,
        badge: "Schema",
      },
    ],
  },
  {
    id: "compute-pipelines-bi-ai",
    title: "Compute, Pipelines, BI & AI",
    shortTitle: "Compute, BI & AI",
    description: "Distributed Spark compute, real-time streaming, dbt/Airflow pipelines, semantic BI, and governed AI.",
    accentColor: "teal",
    items: [
      {
        id: "hub-spark",
        label: "Apache Spark",
        shortLabel: "PySpark",
        href: "/spark-engine",
        description: "Catalyst optimizer, Tungsten memory, AQE, and shuffle mechanics.",
        icon: Cpu,
        badge: "Compute",
      },
      {
        id: "hub-streaming",
        label: "Streaming & CDC",
        shortLabel: "Streaming",
        href: "/streaming",
        description: "Kafka KRaft, Flink, Debezium CDC, and queue drain labs.",
        icon: Activity,
        badge: "Real-Time",
      },
      {
        id: "hub-dbt",
        label: "dbt & Analytics",
        shortLabel: "dbt",
        href: "/dbt",
        description: "Layered DAGs, microbatch, contracts, and dbt Slim CI.",
        icon: GitBranch,
        badge: "Transform",
      },
      {
        id: "hub-airflow",
        label: "Apache Airflow",
        shortLabel: "Airflow",
        href: "/airflow",
        description: "Thin DAGs, deferrable operators, and executor scaling.",
        icon: Workflow,
        badge: "Orchestrate",
      },
      {
        id: "hub-powerbi",
        label: "Power BI & DAX",
        shortLabel: "Power BI",
        href: "/powerbi",
        description: "Direct Lake, VertiPaq compression, DAX context, and RAM estimator.",
        icon: Activity,
        badge: "Semantic BI",
      },
      {
        id: "hub-ai-rag",
        label: "AI & Governed RAG",
        shortLabel: "AI & RAG",
        href: "/ai-rag",
        description: "Agentic RAG, hybrid RRF, LangGraph, and governed MLOps.",
        icon: Sparkles,
        badge: "LLM",
      },
    ],
  },
  {
    id: "architecture-domain-solutions",
    title: "Architecture, Domains & Strategy",
    shortTitle: "Architecture & Domains",
    description: "End-to-end system scenarios, distributed design, stack compatibility, banking ALM, and interview defense.",
    accentColor: "purple",
    items: [
      {
        id: "hub-architecture",
        label: "System Scenarios",
        shortLabel: "Scenarios",
        href: "/architecture",
        description: "Real-world architecture scenarios, trade-off matrices, and failure modes.",
        icon: Layers,
        badge: "Scenarios",
      },
      {
        id: "hub-system-design",
        label: "System Design",
        shortLabel: "System Design",
        href: "/system-design",
        description: "CAP/PACELC, outbox, data mesh, and backpressure patterns.",
        icon: Compass,
        badge: "Scale",
      },
      {
        id: "hub-modern-stack",
        label: "Modern Stack",
        shortLabel: "Modern Stack",
        href: "/modern-stack",
        description: "Cloud compatibility matrix, reference blueprints, serving, and FinOps.",
        icon: Cloud,
        badge: "Matrix",
      },
      {
        id: "hub-banking",
        label: "Banking ALM",
        shortLabel: "Banking ALM",
        href: "/banking",
        description: "Zero-float Decimal ledgers, BCBS 239, and IFRS 9 compliance.",
        icon: Building2,
        badge: "BCBS 239",
      },
      {
        id: "hub-interview",
        label: "Interview Defense",
        shortLabel: "Interview",
        href: "/interview",
        description: "Principal rubrics, 60s openers, STAR defense, and portfolio.",
        icon: GraduationCap,
        badge: "Strategy",
      },
    ],
  },
  {
    id: "governance-ops",
    title: "Operations, Quality & Governance",
    shortTitle: "Ops & Governance",
    description: "DataOps SDLC, data contracts, catalog governance, IaC, Git/DevOps, FinOps, and HADR resilience.",
    accentColor: "amber",
    items: [
      {
        id: "hub-dataops",
        label: "DataOps & SDLC",
        shortLabel: "DataOps",
        href: "/dataops",
        description: "CI/CD gates, secrets, deployment topology, and recovery.",
        icon: Workflow,
        badge: "SDLC",
      },
      {
        id: "hub-data-quality",
        label: "Data Quality",
        shortLabel: "Data Quality",
        href: "/data-quality",
        description: "Write-Audit-Publish, quarantine, reconciliation, and contracts.",
        icon: ShieldCheck,
        badge: "Contracts",
      },
      {
        id: "hub-governance",
        label: "Governance",
        shortLabel: "Governance",
        href: "/governance",
        description: "Unity Catalog, RBAC, RLS/CLS, PII tagging, and lineage.",
        icon: ShieldCheck,
        badge: "UC/PII",
      },
      {
        id: "hub-iac",
        label: "IaC & Terraform",
        shortLabel: "IaC",
        href: "/iac",
        description: "Terraform, Bicep, and reproducible infrastructure automation.",
        icon: Terminal,
        badge: "Infra",
      },
      {
        id: "hub-git-devops",
        label: "Git & Scripting",
        shortLabel: "Git & DevOps",
        href: "/git-devops",
        description: "Git internals, bisect, recovery simulator, and Docker lab.",
        icon: GitBranch,
        badge: "CI/CD",
      },
      {
        id: "hub-finops",
        label: "FinOps & Cost",
        shortLabel: "FinOps",
        href: "/finops",
        description: "Unit economics, Photon break-even, and cost governance.",
        icon: DollarSign,
        badge: "DBU/CU",
      },
      {
        id: "hub-resilience",
        label: "Resilience & HADR",
        shortLabel: "Resilience",
        href: "/resilience",
        description: "Private Link, backoff, circuit breakers, and RPO/RTO planner.",
        icon: Activity,
        badge: "RPO/RTO",
      },
    ],
  },
];

/**
 * Desktop sidebar navigation groups:
 * Home + 5 ordered curriculum pillars + pinned utilities (Search & My Studio).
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
 * Mobile "More" drawer order: Design and Operate first, then Platforms, Learn, Interviews, Utilities, and Resources.
 */
export const MOBILE_MORE_GROUPS: NavGroup[] = [
  CURRICULUM_SECTIONS.find((s) => s.id === "design")!,
  CURRICULUM_SECTIONS.find((s) => s.id === "operate")!,
  CURRICULUM_SECTIONS.find((s) => s.id === "platforms")!,
  CURRICULUM_SECTIONS.find((s) => s.id === "learn")!,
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
 * Primary mobile bottom tabs: Home, Learn, Practice, Interviews (+ More button in MobileNav).
 */
export const MOBILE_BOTTOM_TABS: MobileTabSpec[] = [
  { id: "home", label: "Home", href: "/", icon: Home },
  { id: "learn", label: "Learn", href: "/guided-learning", icon: Route, sectionId: "learn" },
  { id: "practice", label: "Practice", href: "/code-practice", icon: Code2 },
  { id: "interviews", label: "Interviews", href: "/qa-prep", icon: MessageSquare, sectionId: "interviews" },
];

/**
 * Checks whether a mobile bottom tab is active for the current URL.
 * Guarantees zero overlap across the 4 bottom tabs so More is always their exact logical complement.
 */
export function isMobileTabActive(
  tabId: string,
  pathname: string | null,
  searchParams: URLSearchParams | null,
  currentHash = ""
): boolean {
  if (!pathname) return false;
  if (tabId === "home") return pathname === "/";
  if (tabId === "practice") {
    return (
      pathname === "/code-practice" ||
      pathname.startsWith("/code-practice/") ||
      pathname === "/labs" ||
      pathname === "/spark-engine" ||
      pathname === "/sql"
    );
  }
  const section = CURRICULUM_SECTIONS.find((s) => s.id === tabId);
  if (section) {
    return section.items.some((item) =>
      isNavItemActive(pathname, searchParams, item, currentHash)
    );
  }
  return false;
}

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
          label: `${item.label} — ${sub.label}`,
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
 * Determines whether a top-level NavItem matches the current URL (accounting for query strings, exactMatch, and exclusions).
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

  // Check if excluded by a sibling page owning a specific query param (e.g. ?tab=runbooks, ?mode=mock)
  if (item.excludeQuery && searchParams) {
    for (const [key, excludedValues] of Object.entries(item.excludeQuery)) {
      const val = searchParams.get(key)?.toLowerCase();
      if (val && excludedValues.includes(val)) {
        return false;
      }
    }
  }

  // If the item itself has a query string (e.g. /qa-prep?mode=mock)
  if (item.href.includes("?")) {
    return isSubHrefActive(pathname, searchParams, item.href, currentHash);
  }

  // Special case: /code-practice?tab=runbooks belongs to Runbooks & Cheatsheets under 4 · Operate & Govern
  if (item.id === "troubleshooting" && pathname === "/code-practice" && searchParams?.get("tab")?.toLowerCase() === "runbooks") {
    return true;
  }

  if (item.exactMatch) {
    if (item.matches && item.matches.some((m) => pathname === m)) {
      return true;
    }
    return pathname === item.href;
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

  // First pass: check query-specific items (e.g. Mock Interviews)
  for (const group of allGroups) {
    for (const item of group.items) {
      if (item.href.includes("?") && isNavItemActive(pathname, searchParams, item, currentHash)) {
        return { section: group, page: item };
      }
    }
  }

  // Second pass: exact pathname matches take precedence over prefix matches
  for (const group of allGroups) {
    for (const item of group.items) {
      if (!item.href.includes("?") && pathname === item.href && isNavItemActive(pathname, searchParams, item, currentHash)) {
        const subItem = item.subItems?.find((sub) =>
          isSubHrefActive(pathname, searchParams, sub.href, currentHash)
        );
        return { section: group, page: item, subItem };
      }
    }
  }

  // Third pass: alias/prefix matches & subitems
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
