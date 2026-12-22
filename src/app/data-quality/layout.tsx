import type { Metadata } from "next";
import {
  buildPageMetadata,
  generateCourseSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Data Quality, Contracts & Observability Hub — WAP, Quarantine & Reconciliation",
  description:
    "Explore data quality engineering across Write-Audit-Publish (WAP), quarantine tables, data contracts, schema evolution, reconciliation controls, and observability — bridged directly to automated test suites and DataOps CI/CD.",
  path: "/data-quality",
  ogImage: "/icon-512.png",
  keywords: [
    "Data Quality",
    "Write-Audit-Publish",
    "WAP Pattern",
    "Data Contracts",
    "Quarantine Table",
    "Schema Evolution",
    "Data Reconciliation",
    "Data Observability",
    "Great Expectations",
    "Soda Core",
    "DLQ Recovery",
    "DataOps Testing",
  ],
});

export default function DataQualityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const courseJsonLd = generateCourseSchema({
    name: "Data Quality, Contracts & Observability",
    description:
      "Production data quality patterns: Write-Audit-Publish, quarantine isolation, schema enforcement, banking reconciliation, and automated CI/CD gates.",
    url: "/data-quality",
  });

  const breadcrumbsJsonLd = generateBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "DataOps & SDLC", path: "/dataops" },
    { name: "Data Quality", path: "/data-quality" },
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
