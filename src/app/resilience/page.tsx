import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { RpoRtoPlanner } from "@/components/calculators/rpo-rto-planner";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Cloud Networking, HADR & Resilience Engineering Hub",
  description:
    "VNet isolation, Private Link, mTLS, HADR geo-replication, RPO/RTO planning, circuit breakers, and BCDR failover architecture.",
  path: "/resilience",
  ogImage: "/icon-512.png",
});

const PAT = /\b(vnet|private link|firewall|nsg|waf|tls|mtls|retry|circuit breaker|rate limit|failover|hadr|geo-replication|rpo|rto|bcdr|disaster recovery)\b/i;

export default function ResiliencePage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Resilience Hub...</div>}>
      <TopicHubClient
        badgeLabel="Networking & BCDR"
        badgeClass="bg-sky-700 text-white"
        stackLabel="Private Link · HADR · RPO/RTO · Circuit Breakers · BCDR"
        title="Networking, HADR & Resilience"
        subtitle="Survive regional outages, transient network faults, and traffic spikes with Private Link isolation, explicit RPO/RTO targets, and rehearsed failover."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference"
        githubLabel="Open Azure Infra Track"
        secondaryHref="/security"
        secondaryLabel="Security Hub"
        kpis={[
          { label: "Resilience Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "5" },
          { label: "JSON Mentions", value: "1,653" },
          { label: "Focus", value: "RPO · RTO · HA" },
        ]}
        pillarsHeading="Core Resilience Pillars"
        pillars={[
          { title: "1. Private Network Isolation", detail: "Eliminate public IPs with Private Link endpoints, VNet injection, and strict egress firewalls." },
          { title: "2. Explicit RPO & RTO SLAs", detail: "Match backup frequency and cross-region replication cost strictly to business tolerance." },
          { title: "3. Exponential Backoff + Jitter", detail: "Avoid thundering-herd retry storms by adding bounded randomized jitter to transient retries." },
          { title: "4. Circuit Breakers", detail: "Fail fast when downstream sinks degrade to protect threads, queues, and upstream SLAs." },
          { title: "5. Active-Passive Drill Rhythm", detail: "An unrehearsed DR plan is not a DR plan — execute scheduled failover/failback game days." },
          { title: "6. Deep Copy & Checksum Sync", detail: "Use Delta Deep Clone or geo-redundant storage to keep disaster recovery catalogs consistent." },
        ]}
        snippets={[
          {
            title: "Bounded Exponential Backoff with Jitter",
            language: "python",
            note: "Prevents synchronized retry storms during transient outages.",
            code: "import random, time\n\ndef backoff_sleep(attempt: int, base: float = 0.5, cap: float = 30.0) -> None:\n    delay = min(cap, base * (2 ** attempt))\n    time.sleep(random.uniform(delay * 0.5, delay))",
          },
          {
            title: "Delta Deep Clone for DR Region Sync",
            language: "sql",
            note: "Incrementally mirror tables + transaction log to secondary storage.",
            code: "CREATE OR REPLACE TABLE dr_catalog.finance.ledger\nDEEP CLONE prod_catalog.finance.ledger\nLOCATION 'abfss://dr@stdrregion.dfs.core.windows.net/ledger';",
          },
        ]}
        whiteboards={[
          { id: "azure_sql_hadr_geo_replication_cap", title: "Azure SQL HADR & Geo-Replication", note: "CAP/PACELC trade-offs, failover groups, and SLA tiers." },
          { id: "distributed_systems_resilience_architecture", title: "Distributed Systems Resilience", note: "Retries, circuit breakers, rate limits, and bulkheads." },
          { id: "lakehouse_bcdr_failover_architecture", title: "Lakehouse BCDR Failover", note: "Cross-region catalog, storage, and compute recovery." },
          { id: "bcdr_active_passive_rpo_rto_tiers", title: "BCDR Active-Passive RPO/RTO Tiers", note: "Tiered recovery objectives, geo-failover, and split-brain fencing." },
          { id: "adls-gen2-throughput-throttling-security", title: "ADLS Gen2 Scale Limits & 503 Throttling Triage", note: "60 Gbps / 20k req/s bounds, hotspot mitigation, exponential backoff, and Private Link." },
        ]}
        resources={[
          { kind: "Runbook", label: "BCDR & Geo-Replication Failover Runbook", href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/databricks/azure-reference/runbooks/05_bcdr_and_cross_region_geo_replication_failover.md" },
          { kind: "Runbook", label: "VNet Peering & Private Endpoint DNS Triage", href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/databricks/azure-reference/runbooks/02_vnet_peering_and_private_endpoint_dns_failures.md" },
          { kind: "Official Docs", label: "Azure Well-Architected Reliability", href: "https://learn.microsoft.com/en-us/azure/well-architected/reliability/" },
          { kind: "Official Docs", label: "Azure Private Link Overview", href: "https://learn.microsoft.com/en-us/azure/private-link/private-link-overview" },
          { kind: "Official Docs", label: "Databricks Disaster Recovery", href: "https://docs.databricks.com/en/admin/backup-restore.html" },
          { kind: "Engineering", label: "AWS Builders Library: Timeouts & Jitter", href: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/" },
        ]}
        conceptsHeading="Resilience Concepts"
        items={items}
        interactiveSlot={<RpoRtoPlanner />}
      />
    </Suspense>
  );
}
