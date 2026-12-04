import type { MetadataRoute } from "next";
import { academyPages } from "@/academy/graph";
import { architectureDiagrams } from "@/data/diagrams";
import { GUIDED_TOPICS } from "@/data/guided-learning-topics";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://moderndataengineer.uk";

/**
 * Dynamic Self-Updating Sitemap Engine
 * Automatically expands as new questions, concepts, whiteboards,
 * and guided learning tracks are published.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // 1. Primary Hub Routes
  const primaryRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/repositories`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/qa-prep`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/concepts`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/architecture`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/whiteboards`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/guided-learning`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/cheat-sheet`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/dataops`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/spark-engine`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/modern-stack`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/learning-paths`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/code-practice`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/code-practice/databricks`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/company-research`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/stages`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/spark-catalyst`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/visualizer`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/studio`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/search-topics`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/sql`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/mindmap`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/security`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // 2. Guided Learning Subtracks
  const topicRoutes: MetadataRoute.Sitemap = GUIDED_TOPICS.map((topic) => ({
    url: `${BASE_URL}/guided-learning?topic=${topic.key}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // 3. High-Resolution Architecture Diagrams
  const diagramRoutes: MetadataRoute.Sitemap = architectureDiagrams.map((diag) => ({
    url: `${BASE_URL}/architecture?tab=diagrams&diagram=${diag.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  // 4. Complete Core Concepts Knowledge Graph (Lazy imported)
  const conceptsMod = await import("@/data/json/data_concepts.json");
  const conceptsDb = (conceptsMod.default || conceptsMod) as Array<{ term: string }>;

  const coreConceptRoutes: MetadataRoute.Sitemap = conceptsDb.map((concept) => ({
    url: `${BASE_URL}/concepts?view=glossary&term=${encodeURIComponent(concept.term)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const academyRoutes = academyPages().map(({ path }) => ({
    url: `${BASE_URL}${path}`,
  }));

  return [...primaryRoutes, ...academyRoutes, ...topicRoutes, ...diagramRoutes, ...coreConceptRoutes];
}
