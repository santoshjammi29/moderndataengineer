import { Suspense } from "react";
import { LabsClient } from "./labs-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Interactive Data Engineering Calculators & Simulators Lab",
  description:
    "12 client-side calculators and simulators: Photon break-even FinOps, Snowflake Warehouse FinOps, Spark wave sizing, SQL sargability, streaming queue drain, CDC replay dedupe, schema contracts, RPO/RTO BCDR, Fabric CUs, VertiPaq RAM, dbt Slim CI, and Git recovery.",
  path: "/labs",
  ogImage: "/icon-512.png",
});

export default function LabsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Interactive Labs...</div>}>
      <LabsClient />
    </Suspense>
  );
}
