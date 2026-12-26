import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Data System Design & Distributed Architecture Hub",
  description:
    "Staff/Principal data system design: CAP/PACELC, Data Mesh, Outbox pattern, Lambda vs Kappa, backpressure, sharding, and idempotency.",
  path: "/system-design",
  ogImage: "/icon-512.png",
});

const PAT = /\b(system design|data mesh|lambda|kappa|cap theorem|pacelc|backpressure|idempotenc|sharding|replication|consistency|outbox|event-driven|distributed)\b/i;

export default function SystemDesignPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Data System Design Hub...</div>}>
      <TopicHubClient
        slug="system-design"
        badgeLabel="Staff / Principal Architecture"
        badgeClass="bg-cyan-700 text-white"
        stackLabel="CAP · PACELC · Data Mesh · Outbox · Backpressure"
        title="Data System Design & Distributed Architecture"
        subtitle="Trade-off reasoning backed by 304,307 words of system design depth, 3,352 architecture scenarios, and 125 Extreme Architect defense questions."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design"
        githubLabel="Open System Design Track"
        secondaryHref="/architecture"
        secondaryLabel="3,352 Scenarios"
        kpis={[
          { label: "System Design Concepts", value: String(items.length) },
          { label: "Handbook Words", value: "304K" },
          { label: "Scenarios", value: "3,352" },
          { label: "Runbooks", value: "12" },
        ]}
        pillarsHeading="Core Distributed Design Pillars"
        pillars={[
          { title: "1. CAP & PACELC Realism", detail: "Quantify consistency vs latency trade-offs explicitly for both partitions and normal operation." },
          { title: "2. Transactional Outbox", detail: "Write domain state and event payload atomically in one DB commit; relay asynchronously to Kafka." },
          { title: "3. Idempotent Consumers", detail: "Assume at-least-once delivery everywhere; deduplicate by deterministic (key, sequence)." },
          { title: "4. Backpressure Control", detail: "Protect downstream sinks with bounded queues, rate limits, and adaptive batch sizing." },
          { title: "5. Domain Data Mesh", detail: "Federate ownership with self-serve platform tooling and centralized governance guardrails." },
          { title: "6. Failure-Mode Design", detail: "Design every stage assuming slow networks, duplicate retries, poison pills, and partial crashes." },
        ]}
        snippets={[
          {
            title: "Back-of-the-Envelope Throughput Sizing",
            language: "python",
            note: "Size partitions and storage before choosing compute.",
            code: "events_per_day = 50_000_000\navg_bytes = 1_024\navg_eps = events_per_day / 86_400\npeak_eps = avg_eps * 5\ngb_per_day = (events_per_day * avg_bytes) / (1024 ** 3)\nprint(f\"avg={avg_eps:.0f}/s peak={peak_eps:.0f}/s daily={gb_per_day:.1f} GiB\")",
          },
          {
            title: "Transactional Outbox Table DDL",
            language: "sql",
            note: "Zero dual-write drift between OLTP DB and event bus.",
            code: "CREATE TABLE outbox_events (\n  event_id UUID PRIMARY KEY,\n  aggregate_id TEXT NOT NULL,\n  event_type TEXT NOT NULL,\n  payload JSONB NOT NULL,\n  created_at TIMESTAMPTZ DEFAULT now(),\n  published_at TIMESTAMPTZ\n);",
          },
        ]}
        whiteboards={[
          { id: "data_mesh_enterprise_architecture", title: "Enterprise Data Mesh Architecture", note: "Domain data products, federated governance, and platform." },
          { id: "cap_pacelc_sql_distributed_tradeoffs", title: "CAP & PACELC Distributed Trade-Offs", note: "Partition tolerance, consistency, and latency choices." },
          { id: "distributed_systems_resilience_architecture", title: "Distributed Systems Resilience", note: "Retries, DLQs, circuit breakers, and isolation." },
          { id: "oltp-vs-edw-lake-lakehouse-architecture", title: "OLTP vs. EDW vs. Data Lake vs. Lakehouse", note: "End-to-end platform evolution from OLTP CDC to open ACID Lakehouse." },
        ]}
        resources={[
          { kind: "Classic Book", label: "Designing Data-Intensive Applications", href: "https://dataintensive.net/" },
          { kind: "Guide", label: "Data Mesh Principles (Martin Fowler)", href: "https://martinfowler.com/articles/data-mesh-principles.html" },
          { kind: "Pattern", label: "Transactional Outbox Pattern", href: "https://microservices.io/patterns/data/transactional-outbox.html" },
          { kind: "Paper", label: "PACELC Theorem Overview", href: "https://en.wikipedia.org/wiki/PACELC_design_pattern" },
        ]}
        conceptsHeading="System Design Concepts"
        items={items}
      />
    </Suspense>
  );
}
