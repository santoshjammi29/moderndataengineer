import type { Metadata } from "next";
import {
  buildPageMetadata,
  generateCourseSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AI, GenAI & Governed Agentic RAG Hub — Enterprise Data Foundations",
  description:
    "Governed enterprise AI and RAG data foundations: tenant-isolated retrieval, deletion propagation, vector search pipelines, Mosaic AI, Human-in-the-Loop banking controls, and agentic workflows.",
  path: "/ai-rag",
  ogImage: "/icon-512.png",
  keywords: [
    "Agentic RAG",
    "Governed RAG",
    "Vector Search Pipeline",
    "Mosaic AI",
    "pgvector",
    "LLM Data Engineering",
    "Tenant Filtering RAG",
    "Banking AI HITL",
    "MCP Protocol",
    "RAG Evaluation",
    "AI Governance",
  ],
});

export default function AiRagLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const courseJsonLd = generateCourseSchema({
    name: "AI, GenAI & Governed Agentic RAG",
    description:
      "Data engineering foundations for reliable, governed enterprise AI: CDC-backed vector pipelines, pre-retrieval ACL filtering, HITL controls, and evaluation.",
    url: "/ai-rag",
  });

  const breadcrumbsJsonLd = generateBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Concepts", path: "/concepts" },
    { name: "AI & Agentic RAG", path: "/ai-rag" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      {children}
    </>
  );
}
