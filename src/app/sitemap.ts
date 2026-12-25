import { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://moderndataengineer.uk";
const LAST_CONTENT_REVISION = new Date("2026-12-16T00:00:00.000Z");

/**
 * Canonical Sitemap (MDE-46, MDE-51)
 * Emits only final 200 canonical hub destinations (no redirect aliases,
 * no duplicate query-param UI states with unescaped ampersands) and uses
 * a stable content revision timestamp.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "daily", priority: 1.0 },
    { path: "/qa-prep", changeFrequency: "daily", priority: 0.95 },
    { path: "/concepts", changeFrequency: "daily", priority: 0.95 },
    { path: "/architecture", changeFrequency: "daily", priority: 0.95 },
    { path: "/whiteboards", changeFrequency: "daily", priority: 0.95 },
    { path: "/guided-learning", changeFrequency: "weekly", priority: 0.9 },
    { path: "/dataops", changeFrequency: "weekly", priority: 0.9 },
    { path: "/data-quality", changeFrequency: "weekly", priority: 0.9 },
    { path: "/stages", changeFrequency: "weekly", priority: 0.9 },
    { path: "/repositories", changeFrequency: "weekly", priority: 0.85 },
    { path: "/cheat-sheet", changeFrequency: "weekly", priority: 0.85 },
    { path: "/spark-engine", changeFrequency: "weekly", priority: 0.85 },
    { path: "/modern-stack", changeFrequency: "weekly", priority: 0.85 },
    { path: "/search-topics", changeFrequency: "weekly", priority: 0.85 },
    { path: "/sql", changeFrequency: "weekly", priority: 0.85 },
    { path: "/azure-sql", changeFrequency: "weekly", priority: 0.9 },
    { path: "/python", changeFrequency: "weekly", priority: 0.9 },
    { path: "/ai-rag", changeFrequency: "weekly", priority: 0.85 },
    { path: "/data-modeling", changeFrequency: "weekly", priority: 0.85 },
    { path: "/table-formats", changeFrequency: "weekly", priority: 0.85 },
    { path: "/streaming", changeFrequency: "weekly", priority: 0.85 },
    { path: "/dbt", changeFrequency: "weekly", priority: 0.85 },
    { path: "/fabric", changeFrequency: "weekly", priority: 0.85 },
    { path: "/powerbi", changeFrequency: "weekly", priority: 0.85 },
    { path: "/airflow", changeFrequency: "weekly", priority: 0.85 },
    { path: "/iac", changeFrequency: "weekly", priority: 0.85 },
    { path: "/git-devops", changeFrequency: "weekly", priority: 0.85 },
    { path: "/governance", changeFrequency: "weekly", priority: 0.85 },
    { path: "/banking", changeFrequency: "weekly", priority: 0.85 },
    { path: "/finops", changeFrequency: "weekly", priority: 0.85 },
    { path: "/resilience", changeFrequency: "weekly", priority: 0.85 },
    { path: "/databricks", changeFrequency: "weekly", priority: 0.9 },
    { path: "/snowflake", changeFrequency: "weekly", priority: 0.9 },
    { path: "/azure", changeFrequency: "weekly", priority: 0.85 },
    { path: "/system-design", changeFrequency: "weekly", priority: 0.9 },
    { path: "/interview", changeFrequency: "weekly", priority: 0.9 },
    { path: "/labs", changeFrequency: "weekly", priority: 0.95 },
    { path: "/curriculum-1200", changeFrequency: "weekly", priority: 0.9 },
    { path: "/code-practice", changeFrequency: "weekly", priority: 0.85 },
    { path: "/code-practice/databricks", changeFrequency: "weekly", priority: 0.85 },
    { path: "/studio", changeFrequency: "weekly", priority: 0.8 },
    { path: "/company-research", changeFrequency: "monthly", priority: 0.75 },
    { path: "/security", changeFrequency: "monthly", priority: 0.5 },
  ];

  return routes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: LAST_CONTENT_REVISION,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
