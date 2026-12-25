/**
 * Canonical GitHub repository URL resolver for repository-hosted visual assets
 * (107 hand-drawn Whiteboard Architecture Blueprints and 37 Visual Cheatsheet Posters/Pages).
 *
 * All .webp visual assets are hosted exclusively in GitHub repositories
 * (never published to public/, Cloudflare Static Assets, or R2).
 */

import type { DiagramTheme } from "./diagram-theme";

export const GITHUB_VISUAL_REPOS = {
  hub: {
    label: "moderndataengineer",
    repoUrl: "https://github.com/santoshjammi29/moderndataengineer",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/moderndataengineer/tree/main/assets/whiteboards",
    whiteboardsCatalogUrl: "https://github.com/santoshjammi29/moderndataengineer/blob/main/docs/whiteboard_diagrams/README.md",
    cheatsheetsDirUrl: "https://github.com/santoshjammi29/moderndataengineer/tree/main/assets/cheatsheets",
    cheatsheetsCatalogUrl: "https://github.com/santoshjammi29/moderndataengineer/blob/main/docs/cheatsheets/README.md",
  },
  databricks: {
    label: "data-engineering-handbook/databricks",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/assets/whiteboards",
    cheatsheetsDirUrl: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/assets/cheatsheets",
  },
  pyspark: {
    label: "data-engineering-handbook/pyspark",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/assets/whiteboards",
    cheatsheetsDirUrl: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/pyspark/assets/cheatsheets",
  },
  sql: {
    label: "data-engineering-handbook/sql",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/assets/whiteboards",
  },
  systemDesign: {
    label: "data-engineering-handbook/data-system-design",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/assets/whiteboards",
  },
  dataops: {
    label: "data-engineering-handbook/dataops-cicd",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/assets/whiteboards",
  },
  pythonFullstack: {
    label: "data-engineering-handbook/python-fullstack-engineering",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/assets/whiteboards",
  },
} as const;

export const VISUAL_ATLAS_REPO_LINKS = [
  {
    name: "Whiteboard Blueprints (107 WebP)",
    repo: "santoshjammi29/moderndataengineer",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.hub.whiteboardsDirUrl,
  },
  {
    name: "Visual Cheatsheets & Posters (37 WebP)",
    repo: "santoshjammi29/moderndataengineer",
    path: "assets/cheatsheets",
    url: GITHUB_VISUAL_REPOS.hub.cheatsheetsDirUrl,
  },
  {
    name: "Databricks Handbook Atlas",
    repo: "santoshjammi29/data-engineering-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.databricks.whiteboardsDirUrl,
  },
  {
    name: "PySpark & Spark Visuals",
    repo: "santoshjammi29/data-engineering-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.pyspark.whiteboardsDirUrl,
  },
  {
    name: "SQL & dbt Diagrams",
    repo: "santoshjammi29/data-engineering-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.sql.whiteboardsDirUrl,
  },
  {
    name: "System Design & Streaming",
    repo: "santoshjammi29/data-engineering-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.systemDesign.whiteboardsDirUrl,
  },
  {
    name: "DataOps & Security Diagrams",
    repo: "santoshjammi29/data-engineering-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.dataops.whiteboardsDirUrl,
  },
  {
    name: "Python Full-Stack & Banking Platform",
    repo: "santoshjammi29/data-engineering-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.pythonFullstack.whiteboardsDirUrl,
  },
] as const;

export interface ResolvedGitHubVisualAsset {
  kind: "whiteboard" | "cheatsheet";
  filename: string;
  repoPath: string;
  blobUrl: string;
  rawUrl: string;
  darkRawUrl: string;
  lightRawUrl: string;
  directoryUrl: string;
  catalogUrl: string;
  repoLabel: string;
}

const NATIVE_DARK_CHEATSHEET_PREFIXES = [
  "data_sdlc_contracts_",
  "lakehouse_table_formats_",
  "spark_catalyst_plan_",
];

const DIAGRAM_ALIASES: Record<string, string> = {
  "data_edge_client_architecture.webp": "enterprise_edge_architecture.webp",
  "enterprise_edge_client_architecture.webp": "enterprise_edge_architecture.webp",
  "open_file_formats_storage.webp": "open_file_formats_storage_architecture.webp",
  "open_table_formats_lakehouse.webp": "open_table_formats_lakehouse_architecture.webp",
};

/**
 * Resolves any `/diagrams/*.webp` or `/cheatsheets/images/*.webp` path into its
 * canonical GitHub repository URL under `assets/whiteboards/` or `assets/cheatsheets/`.
 */
export function resolveGitHubVisualAsset(
  src: string,
  theme: DiagramTheme = "light"
): ResolvedGitHubVisualAsset {
  const cleanPath = (src || "").split("?")[0];
  const rawName = cleanPath.split("/").pop() || "fabric_onelake_architecture.webp";
  const normalizedName = rawName.replace(/-(?:dark|light)\.webp$/i, ".webp");
  const isCheatsheet = cleanPath.includes("/cheatsheets/") || cleanPath.includes("cheatsheets/");
  const filename = isCheatsheet
    ? normalizedName
    : DIAGRAM_ALIASES[normalizedName] || normalizedName;

  const baseDir = isCheatsheet ? "assets/cheatsheets" : "assets/whiteboards";
  const repoPath = `${baseDir}/${filename}`;
  const blobUrl = `${GITHUB_VISUAL_REPOS.hub.repoUrl}/blob/main/${repoPath}`;
  const rawBase = "https://raw.githubusercontent.com/santoshjammi29/moderndataengineer/main";

  let lightRawUrl: string;
  let darkRawUrl: string;
  if (isCheatsheet) {
    const isNativeDark = NATIVE_DARK_CHEATSHEET_PREFIXES.some((prefix) =>
      filename.startsWith(prefix)
    );
    if (isNativeDark) {
      darkRawUrl = `${rawBase}/assets/cheatsheets/${filename}`;
      lightRawUrl = `${rawBase}/assets/cheatsheets/light/${filename}`;
    } else {
      lightRawUrl = `${rawBase}/assets/cheatsheets/${filename}`;
      darkRawUrl = `${rawBase}/assets/cheatsheets/dark/${filename}`;
    }
  } else {
    lightRawUrl = `${rawBase}/assets/whiteboards/${filename}`;
    darkRawUrl = `${rawBase}/assets/whiteboards/dark/${filename}`;
  }

  const rawUrl = theme === "dark" ? darkRawUrl : lightRawUrl;

  return {
    kind: isCheatsheet ? "cheatsheet" : "whiteboard",
    filename,
    repoPath,
    blobUrl,
    rawUrl,
    darkRawUrl,
    lightRawUrl,
    directoryUrl: isCheatsheet
      ? GITHUB_VISUAL_REPOS.hub.cheatsheetsDirUrl
      : GITHUB_VISUAL_REPOS.hub.whiteboardsDirUrl,
    catalogUrl: isCheatsheet
      ? GITHUB_VISUAL_REPOS.hub.cheatsheetsCatalogUrl
      : GITHUB_VISUAL_REPOS.hub.whiteboardsCatalogUrl,
    repoLabel: "santoshjammi29/moderndataengineer",
  };
}
