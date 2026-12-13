import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";
/**
 * Platform Configuration & Central Source of Truth
 * DataPlatform Architect
 *
 * Centralizes platform metadata, caching policies, CDN parameters,
 * standardized domains, and UI presets to streamline future enhancements.
 */

import { StandardizedDomain, Difficulty } from "@/types";

export const PLATFORM_CONFIG = {
  // Brand & Metadata
  name: "Lakehouse Architect",
  shortName: "Lakehouse",
  tagline: "Enterprise Data Platform & Lakehouse Systems Architecture",
  description:
    "Comprehensive preparation platform for Principal Data Architects and Lead Engineers covering Microsoft Fabric, Databricks, Apache Spark, Delta Lake, Airflow, and Real-Time Lakehouse Systems.",
  url: "https://moderndataengineer.uk",
  author: "Santosh Jammi",
  githubRepo: "https://github.com/santoshjammi29/moderndataengineer",
  sisterRepos: {
    platform: "https://github.com/santoshjammi29/moderndataengineer",
    databricksHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks",
    pysparkHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark",
    sqlHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql",
    azureCheatSheet: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference",
    dbtHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/sql/dbt",
    streamingHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/streaming",
    dataSystemDesignHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design",
    dataopsHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd",
    azureDatabricksBlueprints: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/blueprints",
    enterpriseBankingRiskLakehouse: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/banking-risk",
    sparkExperiments: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark/experiments",
    interviewHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/interview-preparation",
    securityHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/security",
    unifiedHandbook: "https://github.com/santoshjammi29/data-engineering-handbook",
    pythonFullstackHandbook: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/python-fullstack-engineering",
    productionChronicles: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/production-chronicles",
    pysparkKnowledgeBase: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark/knowledge_base",
    heavySparkLab: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/heavy-spark",
    settlementLab: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/settlement-lab",
    videoStudyCases: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/video-study",
    bankingCoreInfrastructure: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/banking-core-infrastructure",
  },

  // Edge & Multi-Region Caching Policies (seconds)
  caching: {
    // Incremental Static Regeneration (ISR) interval for static pages
    isrRevalidate: 3600, // 1 hour
    // S-MaxAge for Edge CDN proxy caches
    edgeMaxAge: 3600, // 1 hour
    // Stale-While-Revalidate window for instant edge delivery
    staleWhileRevalidate: 86400, // 24 hours
    // Browser cache for immutable hashed assets
    immutableAssetMaxAge: 31536000, // 1 year
    // Optimized image edge cache TTL
    imageMinCacheTTL: 31536000, // 1 year
  },

  // Pagination & Virtualization Defaults
  pagination: {
    defaultBatchSize: 25,
    pythonRunbookBatchSize: 15,
    qaVirtualizerOverscan: 10,
    conceptVirtualizerOverscan: 8,
  },

  // Hubs Architecture
  hubs: {
    qaPrep: {
      title: "Architecture Interview Q&A Hub",
      path: "/qa-prep",
      badge: `${formatContentCount(CONTENT_COUNTS.qa)} Questions`,
      description: "Interview questions with structured architectural answers, trade-off rubrics, and continuous reading.",
    },
    concepts: {
      title: "Core Concepts & Foundations",
      path: "/concepts",
      badge: `${formatContentCount(CONTENT_COUNTS.concepts)} Concepts`,
      description: `Interactive architecture lexicon, ${Object.keys(CONTENT_COUNTS.conceptsByCategory).length} topic pillars, engine mechanics, and spaced repetition flashcards.`,
    },
    architecture: {
      title: "System Scenarios & Whiteboards",
      path: "/architecture",
      badge: `${formatContentCount(CONTENT_COUNTS.scenarios)} Scenarios`,
      description: `Real-world data platform design challenges, trade-off matrices, failure modes, ${CONTENT_COUNTS.whiteboards} whiteboard blueprints, and distributed Python runbooks.`,
    },
    guidedLearning: {
      title: "Guided Learning Roadmaps",
      path: "/guided-learning",
      badge: `${CONTENT_COUNTS.guidedTracks} Tracks · ${CONTENT_COUNTS.learningPaths} Paths`,
      description: `Structured progressive learning paths, ${CONTENT_COUNTS.deepDiveTopics} production deep dives, and ${CONTENT_COUNTS.sdlcControls} SDLC controls from foundations to principal architect.`,
    },
    sparkEngine: {
      title: "Apache Spark Engine Lab",
      path: "/spark-engine",
      badge: "Engine Internals",
      description: "Catalyst optimizer, Tungsten execution, shuffle memory mechanics, and AQE debugging.",
    },
    cheatSheet: {
      title: "Data Engineering Cheatsheets",
      path: "/cheat-sheet",
      badge: `${CONTENT_COUNTS.cheatSheetsTotal} Reference Cards`,
      description: "Syntax, patterns, and best practices across PySpark, SQL, Delta Lake, and dbt with 250-DPI reference posters.",
    },
  },

  // Difficulty Badges & Visual Colors
  difficultySpecs: {
    EASY: {
      label: "Easy",
      bg: "bg-emerald-500/10",
      text: "text-emerald-400",
      border: "border-emerald-500/20",
      glow: "shadow-emerald-500/10",
      order: 1,
    },
    MEDIUM: {
      label: "Medium",
      bg: "bg-blue-500/10",
      text: "text-blue-400",
      border: "border-blue-500/20",
      glow: "shadow-blue-500/10",
      order: 2,
    },
    HARD: {
      label: "Hard",
      bg: "bg-orange-500/10",
      text: "text-orange-400",
      border: "border-orange-500/20",
      glow: "shadow-orange-500/10",
      order: 3,
    },
    ARCHITECT: {
      label: "Architect",
      bg: "bg-purple-500/10",
      text: "text-purple-400",
      border: "border-purple-500/20",
      glow: "shadow-purple-500/10",
      order: 4,
    },
  } as Record<Difficulty, { label: string; bg: string; text: string; border: string; glow: string; order: number }>,
} as const;
