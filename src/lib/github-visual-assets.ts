/**
 * Canonical GitHub repository URL resolver for Visual Atlas Assets
 * (Whiteboard Architecture Blueprints and Visual Cheatsheet Posters/Pages).
 *
 * All .webp Visual Atlas assets are hosted exclusively in GitHub repositories
 * (never published to public/, Cloudflare Static Assets, or R2).
 */

import type { DiagramTheme } from "./diagram-theme";

export const GITHUB_VISUAL_REPOS = {
  hub: {
    label: "moderndataengineer",
    repoUrl: "https://github.com/santoshjammi29/moderndataengineer",
    visualAtlasDirUrl: "https://github.com/santoshjammi29/moderndataengineer/tree/main/assets/visual-atlas",
    visualAtlasBlobBaseUrl: "https://github.com/santoshjammi29/moderndataengineer/blob/main/assets/visual-atlas",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/moderndataengineer/tree/main/assets/whiteboards",
    whiteboardsDarkDirUrl: "https://github.com/santoshjammi29/moderndataengineer/tree/main/assets/whiteboards/dark",
    whiteboardsCatalogUrl: "https://github.com/santoshjammi29/moderndataengineer/blob/main/docs/whiteboard_diagrams/README.md",
    cheatsheetsDirUrl: "https://github.com/santoshjammi29/moderndataengineer/tree/main/assets/cheatsheets",
    cheatsheetsDarkDirUrl: "https://github.com/santoshjammi29/moderndataengineer/tree/main/assets/cheatsheets/dark",
    cheatsheetsCatalogUrl: "https://github.com/santoshjammi29/moderndataengineer/blob/main/docs/cheatsheets/README.md",
  },
  databricks: {
    label: "databricks-handbook",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/databricks-handbook/tree/main/assets/whiteboards",
    cheatsheetsDirUrl: "https://github.com/santoshjammi29/databricks-handbook/tree/main/assets/cheatsheets",
  },
  pyspark: {
    label: "pyspark-handbook",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/pyspark-handbook/tree/main/assets/whiteboards",
    cheatsheetsDirUrl: "https://github.com/santoshjammi29/pyspark-handbook/tree/main/assets/cheatsheets",
  },
  sql: {
    label: "sql-handbook",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/sql-handbook/tree/main/assets/whiteboards",
  },
  systemDesign: {
    label: "data-system-design-handbook",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/data-system-design-handbook/tree/main/assets/whiteboards",
  },
  dataops: {
    label: "dataops-cicd-handbook",
    whiteboardsDirUrl: "https://github.com/santoshjammi29/dataops-cicd-handbook/tree/main/assets/whiteboards",
  },
} as const;

export const VISUAL_ATLAS_REPO_LINKS = [
  {
    name: "Visual Atlas Exports (32 Topics + Banking V00–V18)",
    repo: "santoshjammi29/moderndataengineer",
    path: "assets/visual-atlas",
    url: GITHUB_VISUAL_REPOS.hub.visualAtlasDirUrl,
  },
  {
    name: "Hub Visual Atlas (52 Whiteboards)",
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
    repo: "santoshjammi29/databricks-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.databricks.whiteboardsDirUrl,
  },
  {
    name: "PySpark & Spark Visuals",
    repo: "santoshjammi29/pyspark-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.pyspark.whiteboardsDirUrl,
  },
  {
    name: "SQL & dbt Diagrams",
    repo: "santoshjammi29/sql-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.sql.whiteboardsDirUrl,
  },
  {
    name: "System Design & Streaming",
    repo: "santoshjammi29/data-system-design-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.systemDesign.whiteboardsDirUrl,
  },
  {
    name: "DataOps & Security Diagrams",
    repo: "santoshjammi29/dataops-cicd-handbook",
    path: "assets/whiteboards",
    url: GITHUB_VISUAL_REPOS.dataops.whiteboardsDirUrl,
  },
] as const;

/**
 * Resolves a Visual Atlas asset stem (e.g. `01-python-master` or `V00` or
 * `/visual-atlas/ecosystem`) and extension into its GitHub blob URL under
 * `assets/visual-atlas/`.
 */
export function getVisualAtlasGitHubUrl(fileOrStem: string, ext = ""): string {
  const stem = fileOrStem.replace(/^\/?visual-atlas\//, "").replace(/^\/+/, "");
  return `${GITHUB_VISUAL_REPOS.hub.visualAtlasBlobBaseUrl}/${stem}${ext}`;
}

export interface ResolvedGitHubVisualAsset {
  kind: "whiteboard" | "cheatsheet";
  filename: string;
  repoPath: string;
  blobUrl: string;
  lightBlobUrl: string;
  darkBlobUrl: string;
  directoryUrl: string;
  catalogUrl: string;
  repoLabel: string;
}

const DIAGRAM_ALIASES: Record<string, string> = {
  "data_edge_client_architecture.webp": "enterprise_edge_architecture.webp",
  "enterprise_edge_client_architecture.webp": "enterprise_edge_architecture.webp",
  "open_file_formats_storage.webp": "open_file_formats_storage_architecture.webp",
  "open_table_formats_lakehouse.webp": "open_table_formats_lakehouse_architecture.webp",
};

/**
 * Resolves any legacy `/diagrams/*.webp` or `/cheatsheets/images/*.webp` path
 * into canonical GitHub repository links (light & dark variants + folder + catalog).
 */
export function resolveGitHubVisualAsset(
  src: string,
  theme: DiagramTheme = "dark"
): ResolvedGitHubVisualAsset {
  const cleanPath = (src || "").split("?")[0];
  const rawName = cleanPath.split("/").pop() || "fabric_onelake_architecture.webp";
  const normalizedName = rawName.replace(/-(?:dark|light)\.webp$/i, ".webp");
  const isCheatsheet = cleanPath.includes("/cheatsheets/") || cleanPath.includes("cheatsheets/");
  const filename = isCheatsheet
    ? normalizedName
    : DIAGRAM_ALIASES[normalizedName] || normalizedName;

  const baseDir = isCheatsheet ? "assets/cheatsheets" : "assets/whiteboards";
  const lightPath = `${baseDir}/${filename}`;
  const darkPath = `${baseDir}/dark/${filename}`;
  const blobBase = `${GITHUB_VISUAL_REPOS.hub.repoUrl}/blob/main`;

  const lightBlobUrl = `${blobBase}/${lightPath}`;
  const darkBlobUrl = `${blobBase}/${darkPath}`;

  return {
    kind: isCheatsheet ? "cheatsheet" : "whiteboard",
    filename,
    repoPath: theme === "dark" ? darkPath : lightPath,
    blobUrl: theme === "dark" ? darkBlobUrl : lightBlobUrl,
    lightBlobUrl,
    darkBlobUrl,
    directoryUrl: isCheatsheet
      ? GITHUB_VISUAL_REPOS.hub.cheatsheetsDirUrl
      : GITHUB_VISUAL_REPOS.hub.whiteboardsDirUrl,
    catalogUrl: isCheatsheet
      ? GITHUB_VISUAL_REPOS.hub.cheatsheetsCatalogUrl
      : GITHUB_VISUAL_REPOS.hub.whiteboardsCatalogUrl,
    repoLabel: "santoshjammi29/moderndataengineer",
  };
}
