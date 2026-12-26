import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { QueueDrainCalculator } from "@/components/calculators/queue-drain-calculator";
import { CdcDedupePlayground } from "@/components/calculators/cdc-dedupe-playground";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Streaming, Kafka KRaft, Flink & Debezium CDC Hub",
  description:
    "Real-time event streaming architecture covering Apache Kafka 3.9 KRaft, Apache Flink RocksDB state, Debezium CDC, watermarks, and DLQ recovery.",
  path: "/streaming",
  ogImage: "/icon-512.png",
});

const PAT = /\b(kafka|kraft|flink|rocksdb|debezium|cdc|streaming|event hubs|watermark|checkpoint|exactly-once|dlq|dead letter)\b/i;

export default function StreamingPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Streaming Hub...</div>}>
      <TopicHubClient
        badgeLabel="Real-Time Streaming"
        badgeClass="bg-amber-700 text-white"
        stackLabel="Kafka 3.9 KRaft · Flink · Debezium CDC · Event Hubs"
        title="Streaming: Kafka, Flink & CDC"
        subtitle="Durable event logs, stateful stream processing with RocksDB checkpoints, watermarks, backpressure handling, and dead-letter recovery."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/streaming"
        githubLabel="Open Streaming Track"
        secondaryHref="/architecture"
        secondaryLabel="Architecture Hub"
        kpis={[
          { label: "Streaming Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "4" },
          { label: "Track Words", value: "58.5K" },
          { label: "Case Study", value: "docs/04.md" },
        ]}
        pillarsHeading="Core Streaming Pillars"
        pillars={[
          { title: "1. Kafka KRaft Durability", detail: "Zero-ZooKeeper metadata quorum, partition ordering, ISR, and consumer group rebalance tuning." },
          { title: "2. Flink Stateful Processing", detail: "Incremental RocksDB checkpoints, aligned/unaligned barriers, and keyed state TTL hygiene." },
          { title: "3. Debezium Log-Based CDC", detail: "Capture inserts, updates, and tombstones directly from DB WAL/binlog with zero polling load." },
          { title: "4. Watermarks & Late Events", detail: "Bound state growth with event-time watermarks and explicit allowed-lateness side outputs." },
          { title: "5. Backpressure & Queue Drain", detail: "Diagnose sink saturation before scaling readers; size headroom for catch-up after spikes." },
          { title: "6. Dead-Letter Queue Recovery", detail: "Quarantine poison pills with schema metadata and run idempotent replays after fixes." },
        ]}
        whiteboards={[
          { id: "kafka_event_streaming_pipeline", title: "Kafka Event Streaming Pipeline", note: "Partitions, producers, consumer groups, and retention." },
          { id: "flink_stateful_streaming_architecture", title: "Flink Stateful Streaming", note: "RocksDB state store, checkpoint barriers, and recovery." },
          { id: "cdc_debezium_lakehouse_pipeline", title: "CDC Debezium to Lakehouse", note: "Ordered change capture and Bronze-to-Silver MERGE." },
          { id: "snowflake-snowpipe-dynamic-tables-iceberg", title: "Snowflake Snowpipe Streaming & Dynamic Tables", note: "Sub-second row push API, TARGET_LAG incremental refresh, and Iceberg." },
        ]}
        conceptsHeading="Streaming Concepts"
        items={items}
        interactiveSlot={
          <div className="space-y-4">
            <QueueDrainCalculator />
            <CdcDedupePlayground />
          </div>
        }
      />
    </Suspense>
  );
}
