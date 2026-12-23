import type { Metadata } from "next";
import {
  buildPageMetadata,
  generateCourseSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Python Full-Stack Data Engineering Hub — 58 Production Drills & Architecture",
  description:
    "Master Python for modern data engineering: 58 production drills (CDC deduplication, Polars & Arrow, asyncio/GIL, FastAPI idempotent ledgers), 4 architecture whiteboards, and direct links to the 400-file Python Full-Stack Engineering handbook.",
  path: "/python",
  ogImage: "/icon-512.png",
  keywords: [
    "Python Data Engineering",
    "Python Full-Stack Engineering",
    "Polars Arrow",
    "FastAPI Data Platform",
    "Pydantic v2",
    "Python Concurrency GIL asyncio",
    "CDC Deduplication Python",
    "PySpark vs Polars",
    "Banking Data Engineering Python",
    "Python Interview Drills",
  ],
});

export default function PythonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const courseJsonLd = generateCourseSchema({
    name: "Python Full-Stack Data Engineering",
    description:
      "Production Python drills, Bad-vs-Good patterns, concurrency internals, Polars/Arrow memory architecture, and regulated banking engineering standards.",
    url: "/python",
  });

  const breadcrumbsJsonLd = generateBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Code Practice", path: "/code-practice" },
    { name: "Python Full-Stack", path: "/python" },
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
