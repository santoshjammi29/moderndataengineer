import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Engineering 1200 Curriculum | Modern Data Engineer",
  description:
    "1,200 core concepts across 6 tracks (Azure SQL, Databricks/Spark/PySpark, Synapse, ADF, Azure DevOps, AI Data Engineering), 120 modules, 240 interview drills, 120 advanced cases, 12 cross-track projects, and 12 verified Python 3 labs.",
  alternates: {
    canonical: "/curriculum-1200",
  },
  openGraph: {
    title: "Data Engineering & Platform Architecture — 1,200 Concepts",
    description:
      "6 tracks, 120 modules, 1,200 concepts, 240 interview drills, 120 advanced production cases, 12 projects, and 12 verified Python 3 labs.",
    url: "/curriculum-1200",
    type: "website",
  },
};

export default function Curriculum1200Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
