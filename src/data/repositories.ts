export type RepositoryCategory =
  | "Platform"
  | "Handbooks"
  | "Azure & Blueprints"
  | "Experiments"
  | "Profile";

export interface ProjectRepository {
  slug: string;
  name: string;
  title: string;
  description: string;
  category: RepositoryCategory;
  tags: string[];
  githubUrl: string;
  portalHref?: string;
  portalLabel?: string;
  notebookDeepLink?: string;
  reproduceGoal?: string;
  featured?: boolean;
}

const OWNER = "santoshjammi29";
const github = (slug: string) => `https://github.com/${OWNER}/${slug}`;

export const REPOSITORIES: ProjectRepository[] = [
  {
    slug: "moderndataengineer",
    name: "moderndataengineer",
    title: "Modern Data Engineer",
    description:
      "The central knowledge platform for modern data engineering, lakehouse architecture, interactive learning, architecture references, and hands-on labs.",
    category: "Platform",
    tags: ["Next.js", "React", "Lakehouse", "Search", "Learning"],
    githubUrl: github("moderndataengineer"),
    portalHref: "/",
    portalLabel: "Open platform",
    featured: true,
  },
  {
    slug: "data-engineering-handbook",
    name: "data-engineering-handbook",
    title: "Data Engineering Handbook (Unified 6-Track Monorepo)",
    description:
      "Unified 6-track, 14-sub-track open-source monorepo housing 2,000+ tracked files, 510 Python/Spark modules, 138 SQL exercises, 661+ guides & 71+ runbooks, 90 Staff/Principal talking points, and 107 canonical WebP architecture whiteboards.",
    category: "Platform",
    tags: ["Monorepo", "6 Tracks", "8 Sub-Tracks", "107 Whiteboards", "2,000+ Files"],
    githubUrl: github("data-engineering-handbook"),
    portalHref: "/whiteboards",
    portalLabel: "Browse 107 whiteboards",
    notebookDeepLink: github("data-engineering-handbook/tree/main/pyspark"),
    reproduceGoal: "Run the CDC order deduplication & Spark skew/broadcast notebooks locally and confirm exact output [('A','10:03',3,'PAID')] with zero resurrected deletes.",
    featured: true,
  },
  {
    slug: "python-fullstack-engineering",
    name: "data-engineering-handbook/python-fullstack-engineering",
    title: "Python Full-Stack & Banking Data Platform (Track 6)",
    description:
      "10-level curriculum (46 modules, 558 runnable examples, 205 exercises/solutions, 20 projects) and 20-module Flagship Banking Platform using FastAPI, Polars, DuckDB, Decimal ledgers, and 32 banking controls.",
    category: "Handbooks",
    tags: ["Python 3.12+", "FastAPI", "Polars", "DuckDB", "Banking Controls"],
    githubUrl: github("data-engineering-handbook/tree/main/python-fullstack-engineering"),
    portalHref: "/code-practice?db=python",
    notebookDeepLink: github("data-engineering-handbook/tree/main/python-fullstack-engineering"),
    reproduceGoal: "Reproduce the Decimal ROUND_HALF_EVEN ledger reconciliation and O(K) heapq log merge exercises passing pytest.",
    portalLabel: "Explore code practice",
    featured: true,
  },
  {
    slug: "production-chronicles",
    name: "data-engineering-handbook/production-chronicles",
    title: "FinScale Production Lifecycle Chronicles",
    description:
      "7 end-to-end connected production narratives (ADF, SSMS/T-SQL, Databricks, Azure DevOps YAML, Power BI, Microsoft Fabric, Synapse) tracing Provisioning → Dev → Test → CI/CD → Security → Tuning → SEV-1 recovery.",
    category: "Azure & Blueprints",
    tags: ["FinScale", "SEV-1 RCA", "End-to-End", "Production Stories"],
    githubUrl: github("data-engineering-handbook/tree/main/production-chronicles"),
    portalHref: "/architecture",
    portalLabel: "Explore scenarios",
    featured: true,
  },
  {
    slug: "pyspark-knowledge-base",
    name: "data-engineering-handbook/pyspark/knowledge_base",
    title: "DataEngineerWiki Spark & Databricks Knowledge Base",
    description:
      "6 structured diagnostic guides synthesized from 78 Spark & Databricks lessons covering cluster wave math, skew & memory triage, Delta MERGE Deletion Vectors, Liquid Clustering, Auto Loader, and Photon FinOps.",
    category: "Handbooks",
    tags: ["Spark UI", "Delta MERGE", "Liquid Clustering", "Auto Loader", "Photon"],
    githubUrl: github("data-engineering-handbook/tree/main/pyspark/knowledge_base"),
    portalHref: "/spark-engine",
    portalLabel: "Open Spark engine lab",
    featured: true,
  },
  {
    slug: "heavy-spark-sizing-lab",
    name: "data-engineering-handbook/databricks/projects/heavy-spark",
    title: "Heavy Spark Cluster Sizing & Operations Lab",
    description:
      "Hands-on cluster provisioning, 800 GB stage wave-sizing math, Python sizing calculator, and production operations runbook diagnosing idle cores alongside shuffle disk spill.",
    category: "Experiments",
    tags: ["Cluster Sizing", "Wave Math", "Shuffle Spill", "Azure Databricks"],
    githubUrl: github("data-engineering-handbook/tree/main/databricks/projects/heavy-spark"),
    portalHref: "/spark-engine",
    portalLabel: "Explore Spark tuning",
  },
  {
    slug: "settlement-reconciliation-lab",
    name: "data-engineering-handbook/databricks/projects/settlement-lab",
    title: "Settlement Reconciliation & Delta Replay Lab",
    description:
      "Investigate a 90% payment settlement overstatement through grain verification, Spark join fan-out diagnosis, deterministic Delta replay SQL, and 78 timestamped video exercises.",
    category: "Experiments",
    tags: ["Join Fan-Out", "Delta Replay", "Idempotence", "Reconciliation"],
    githubUrl: github("data-engineering-handbook/tree/main/databricks/projects/settlement-lab"),
    portalHref: "/code-practice/databricks",
    portalLabel: "Explore Databricks labs",
  },
  {
    slug: "video-study-companion",
    name: "data-engineering-handbook/databricks/projects/video-study",
    title: "21 Long-Form Spark & Databricks Applied Study Cases",
    description:
      "21 structured long-form lesson companions mapped to 136 worked chapter questions, closing architecture reviews, and production applied cases.",
    category: "Handbooks",
    tags: ["136 Questions", "Applied Cases", "Databricks", "PySpark"],
    githubUrl: github("data-engineering-handbook/tree/main/databricks/projects/video-study"),
    portalHref: "/qa-prep",
    portalLabel: "Practice Q&A prep",
  },
  {
    slug: "banking-core-infrastructure",
    name: "data-engineering-handbook/dataops-cicd/banking-core-infrastructure",
    title: "Banking Core Infrastructure, Git Incidents & Zero-Day Recovery",
    description:
      "Lifecycle operations for a regulated banking statement service covering Azure setup, Nexus releases, Git conflict/bisect incident drills, cross-language scripting, and zero-day CVE response.",
    category: "Handbooks",
    tags: ["Git Incidents", "Nexus", "Zero-Day CVE", "Banking DevOps"],
    githubUrl: github("data-engineering-handbook/tree/main/dataops-cicd/banking-core-infrastructure"),
    portalHref: "/dataops",
    portalLabel: "Explore DataOps",
  },
  {
    slug: "pyspark-handbook",
    name: "pyspark-handbook",
    title: "The PySpark Handbook",
    description:
      "Production-oriented Spark and PySpark recipes, performance tuning, lakehouse patterns, and incident runbooks.",
    category: "Handbooks",
    tags: ["Apache Spark", "PySpark", "Performance", "Delta Lake"],
    githubUrl: github("data-engineering-handbook/tree/main/pyspark"),
    portalHref: "/code-practice?db=pyspark",
    portalLabel: "Practice PySpark",
    featured: true,
  },
  {
    slug: "sql-handbook",
    name: "sql-handbook",
    title: "The SQL Handbook",
    description:
      "SQL coding exercises, query optimization, MPP architecture, logical query processing, and production incident runbooks.",
    category: "Handbooks",
    tags: ["SQL", "PostgreSQL", "DuckDB", "Query tuning"],
    githubUrl: github("data-engineering-handbook/tree/main/sql"),
    portalHref: "/sql?tab=drills",
    portalLabel: "Practice SQL",
    featured: true,
  },
  {
    slug: "databricks-handbook",
    name: "databricks-handbook",
    title: "The Databricks Handbook",
    description:
      "Databricks platform recipes and architecture covering Unity Catalog, Delta Lake, Lakeflow, Photon, and operational runbooks.",
    category: "Handbooks",
    tags: ["Databricks", "Unity Catalog", "Delta Lake", "Photon"],
    githubUrl: github("data-engineering-handbook/tree/main/databricks"),
    portalHref: "/code-practice/databricks",
    portalLabel: "Explore Databricks labs",
    featured: true,
  },
  {
    slug: "dbt-handbook",
    name: "dbt-handbook",
    title: "The dbt & Analytics Engineering Handbook",
    description:
      "Production dbt Core and dbt Cloud modeling, Jinja macros, incremental strategies, data tests, contracts, and dbt Mesh governance.",
    category: "Handbooks",
    tags: ["dbt", "Analytics Engineering", "Jinja", "Data quality"],
    githubUrl: github("data-engineering-handbook/tree/main/sql/dbt"),
    portalHref: "/modern-stack",
    portalLabel: "Explore modern stack",
  },
  {
    slug: "streaming-handbook",
    name: "streaming-handbook",
    title: "The Streaming Handbook",
    description:
      "Event streaming and ingestion patterns with Kafka, Flink, Debezium CDC, exactly-once processing, and stream-to-lakehouse designs.",
    category: "Handbooks",
    tags: ["Kafka", "Flink", "Debezium", "CDC"],
    githubUrl: github("data-engineering-handbook/tree/main/data-system-design/streaming"),
    portalHref: "/architecture?tab=distributed",
    portalLabel: "Explore distributed systems",
  },
  {
    slug: "data-system-design-handbook",
    name: "data-system-design-handbook",
    title: "The Data System Design Handbook",
    description:
      "Enterprise data platform architectures, high-scale system design case studies, and trade-off matrices for senior engineers and architects.",
    category: "Handbooks",
    tags: ["System design", "Architecture", "Distributed systems"],
    githubUrl: github("data-engineering-handbook/tree/main/data-system-design"),
    portalHref: "/architecture",
    portalLabel: "Explore architecture",
  },
  {
    slug: "dataops-cicd-handbook",
    name: "dataops-cicd-handbook",
    title: "The DataOps & CI/CD Handbook",
    description:
      "Infrastructure as Code, automated data quality gates, platform engineering, and enterprise data CI/CD pipelines.",
    category: "Handbooks",
    tags: ["DataOps", "CI/CD", "IaC", "Platform engineering"],
    githubUrl: github("data-engineering-handbook/tree/main/dataops-cicd"),
    portalHref: "/dataops",
    portalLabel: "Explore DataOps",
  },
  {
    slug: "security-handbook",
    name: "security-handbook",
    title: "The Security Handbook",
    description:
      "Security engineering for cloud and data platforms, including Zero Trust, workload identity, DevSecOps, governance, and incident containment.",
    category: "Handbooks",
    tags: ["Zero Trust", "DevSecOps", "Identity", "Governance"],
    githubUrl: github("data-engineering-handbook/tree/main/dataops-cicd/security"),
    portalHref: "/security",
    portalLabel: "Explore security",
  },
  {
    slug: "data-engineering-interview-handbook",
    name: "data-engineering-interview-handbook",
    title: "The Data Engineering Interview Handbook",
    description:
      "A technical interview and architecture defense reference with SQL, PySpark, cloud, Databricks, whiteboards, and production troubleshooting scenarios.",
    category: "Handbooks",
    tags: ["Interview prep", "PySpark", "SQL", "Whiteboards"],
    githubUrl: github("data-engineering-handbook/tree/main/data-system-design/interview-preparation"),
    portalHref: "/qa-prep",
    portalLabel: "Practice interview questions",
    featured: true,
  },
  {
    slug: "azure-cheat-sheet",
    name: "azure-cheat-sheet",
    title: "The Azure Developer & Architect Cheat Sheet",
    description:
      "A practical reference for Azure and Microsoft Fabric services, including OneLake Shortcuts & CU smoothing lab, Power BI VertiPaq/DAX/TMDL labs, Bicep IaC, BCDR runbooks, and FinOps playbooks.",
    category: "Azure & Blueprints",
    tags: ["Azure", "Microsoft Fabric", "Power BI VertiPaq", "Bicep", "FinOps"],
    githubUrl: github("data-engineering-handbook/tree/main/databricks/azure-reference"),
    portalHref: "/cheat-sheet",
    portalLabel: "Open cheat sheets",
  },
  {
    slug: "azure-databricks-project-blueprints",
    name: "azure-databricks-project-blueprints",
    title: "Azure Databricks Project Blueprints",
    description:
      "End-to-end production project blueprints, implementation patterns, and operational playbooks for Azure Databricks lakehouse platforms.",
    category: "Azure & Blueprints",
    tags: ["Azure Databricks", "Lakehouse", "Project blueprints"],
    githubUrl: github("data-engineering-handbook/tree/main/databricks/projects/blueprints"),
    portalHref: "/whiteboards",
    portalLabel: "Open blueprints",
  },
  {
    slug: "spark-experiments",
    name: "spark-experiments",
    title: "Spark Performance Experiments",
    description:
      "Hands-on Spark performance tuning notebooks and experiments covering query plans, DAGs, memory, partitioning, caching, and skew.",
    category: "Experiments",
    tags: ["Spark", "Notebooks", "Performance tuning", "Experiments"],
    githubUrl: github("data-engineering-handbook/tree/main/pyspark/experiments"),
    portalHref: "/spark-engine",
    portalLabel: "Open Spark lab",
  },
  {
    slug: "SantoshJammiProfile",
    name: "SantoshJammiProfile",
    title: "Professional Profile & Resume",
    description:
      "4-theme interactive portfolio (https://santosh-jammi-portfolio.pages.dev/), 9 role-tailored 2-page FlowCV+ PDFs, 8 synthetic case studies, 30 incident runbooks, and verified coverage across Airflow, BCDR/Private Link, dbt, and Python Full-Stack.",
    category: "Profile",
    tags: ["Portfolio", "9 Role PDFs", "Airflow & dbt", "BCDR & Private Link", "Python Full-Stack"],
    githubUrl: github("SantoshJammiProfile"),
    portalHref: "https://santosh-jammi-portfolio.pages.dev/",
    portalLabel: "Open live portfolio",
  },
];

export const REPOSITORY_FILTERS = [
  "All",
  "Handbooks",
  "Azure & Blueprints",
  "Experiments",
  "Platform",
  "Profile",
] as const;

export type RepositoryFilter = (typeof REPOSITORY_FILTERS)[number];

export const LEARNING_PATHS = [
  {
    number: "01",
    title: "Build strong foundations",
    description:
      "Start with relational thinking, SQL execution, query design, and data platform fundamentals.",
    focus: "SQL · Modeling · Data quality",
    href: "/sql?tab=drills",
    repository: "sql-handbook",
    repositoryLabel: "SQL Handbook",
  },
  {
    number: "02",
    title: "Master distributed compute",
    description:
      "Move into DataFrames, Spark execution, shuffle behavior, memory pressure, and performance tuning.",
    focus: "PySpark · Spark internals · Performance",
    href: "/code-practice?db=pyspark",
    repository: "pyspark-handbook",
    repositoryLabel: "PySpark Handbook",
  },
  {
    number: "03",
    title: "Engineer the Lakehouse",
    description:
      "Connect Delta Lake, Databricks, governance, orchestration, and production project patterns.",
    focus: "Databricks · Delta Lake · Lakehouse",
    href: "/code-practice/databricks",
    repository: "databricks-handbook",
    repositoryLabel: "Databricks Handbook",
  },
  {
    number: "04",
    title: "Stream, secure, and operate",
    description:
      "Design reliable ingestion, CDC, deployment pipelines, identity boundaries, and operational controls.",
    focus: "Kafka · DataOps · Security",
    href: "/dataops",
    repository: "dataops-cicd-handbook",
    repositoryLabel: "DataOps Handbook",
  },
  {
    number: "05",
    title: "Design and defend systems",
    description:
      "Bring the pieces together through architecture trade-offs, whiteboards, production scenarios, and interview practice.",
    focus: "System design · Architecture · Interviews",
    href: "/architecture",
    repository: "data-system-design-handbook",
    repositoryLabel: "System Design Handbook",
  },
] as const;
