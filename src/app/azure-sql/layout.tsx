import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Azure SQL & SQL Server Architecture 200 | Modern Data Engineer",
  description:
    "Top 200 advanced SQL Server, Azure SQL, and distributed database architecture concepts across 20 tracks with definitions, internals, official Microsoft Learn references, and linked whiteboard blueprints.",
  alternates: {
    canonical: "/azure-sql",
  },
  openGraph: {
    title: "Top 200 Advanced SQL Server, Azure SQL & Database Architecture Concepts",
    description:
      "20 structured tracks covering internals, Azure SQL service tiers, indexing, execution plans, IQP, concurrency, TempDB, HA/DR, Zero-Trust security, CDC, distributed systems, and MAANG/banking system design.",
    url: "/azure-sql",
    type: "website",
  },
};

export default function AzureSqlLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
