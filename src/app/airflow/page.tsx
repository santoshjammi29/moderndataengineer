import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Apache Airflow & Data Orchestration Hub",
  description:
    "Production Airflow DAG design, Celery vs KubernetesExecutor, deferrable operators, idempotent backfills, sensors, and orchestration patterns.",
  path: "/airflow",
  ogImage: "/icon-512.png",
});

const PAT = /\b(airflow|dag|orchestrat|scheduler|celery|kubernetesexecutor|sensor|deferrable|triggerer|prefect|dagster|backfill|sla)\b/i;

export default function AirflowPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Airflow & Orchestration Hub...</div>}>
      <TopicHubClient
        badgeLabel="Orchestration & DAGs"
        badgeClass="bg-cyan-700 text-white"
        stackLabel="Airflow · Deferrable Operators · K8sExecutor · Backfills"
        title="Apache Airflow & Orchestration"
        subtitle="Reliable scheduling, thin parse-safe DAGs, async deferrable sensors, idempotent backfills, and orchestrator trade-offs (Airflow vs Dagster vs Workflows)."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd"
        githubLabel="Open DataOps & Airflow Track"
        secondaryHref="/dataops"
        secondaryLabel="DataOps Hub"
        kpis={[
          { label: "Orchestration Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "3" },
          { label: "JSON Mentions", value: "2,779" },
          { label: "Runbooks", value: "22" },
        ]}
        pillarsHeading="Core Orchestration Pillars"
        pillars={[
          { title: "1. Thin Top-Level DAGs", detail: "Never run DB queries or API calls at DAG parse time — keep scheduler CPU predictable." },
          { title: "2. Idempotent Backfills", detail: "Parameterize every task by logical data_interval_start/end so re-runs overwrite deterministically." },
          { title: "3. Deferrable Operators", detail: "Release worker slots while waiting on external jobs using asyncio-powered triggerers." },
          { title: "4. Executor Right-Sizing", detail: "Use CeleryExecutor for steady throughput, KubernetesExecutor for strict isolation and bursty RAM." },
          { title: "5. Zero-Zombie Retries", detail: "Set explicit execution_timeout, exponential retry delays, and dead-letter alert callbacks." },
          { title: "6. Asset-Aware Scheduling", detail: "Trigger downstream marts via Datasets/assets instead of brittle clock-time offsets." },
        ]}
        snippets={[
          {
            title: "Safe Idempotent Partition Backfill Pattern",
            language: "python",
            note: "Always template target dates from Airflow context.",
            code: "from airflow.decorators import dag, task\nfrom datetime import datetime\n\n@dag(schedule=\"@daily\", start_date=datetime(2026, 1, 1), catchup=False)\ndef payments_daily():\n    @task(retries=3, execution_timeout=...) \n    def load_partition(ds: str):\n        print(f\"Replacing partition date={ds} idempotently\")\n    load_partition()",
          },
          {
            title: "Trigger a Bounded CLI Backfill",
            language: "bash",
            note: "Test with --dry-run before executing production ranges.",
            code: "airflow dags backfill payments_daily \\\n  --start-date 2026-12-01 --end-date 2026-12-07 \\\n  --reset-dagruns --dry-run",
          },
        ]}
        whiteboards={[
          { id: "apache_airflow_architecture", title: "Apache Airflow Architecture", note: "Scheduler, triggerer, metadata DB, and worker executors." },
          { id: "orchestration_backfill_lifecycle_architecture", title: "Orchestration & Backfill Lifecycle", note: "Catch-up windows, idempotency, and safe reprocessing." },
          { id: "data_ingestion_strategy_matrix_architecture", title: "Ingestion Strategy Matrix", note: "Batch vs micro-batch vs streaming orchestration choices." },
        ]}
        resources={[
          { kind: "Handbook Pillar", label: "Apache Airflow Interview Pillar (05_apache_airflow.md)", href: "https://github.com/santoshjammi29/data-engineering-handbook/blob/main/data-system-design/interview-preparation/pillars/05_apache_airflow.md" },
          { kind: "Handbook Module", label: "Kafka, Debezium, Airflow, Dagster & dlt", href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/python-fullstack-engineering/curriculum/07_cloud_platform_engineering/03_kafka_debezium_airflow_dagster_dlt" },
          { kind: "Official Docs", label: "Apache Airflow Documentation", href: "https://airflow.apache.org/docs/" },
          { kind: "Best Practice", label: "Airflow DAG Best Practices", href: "https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html" },
          { kind: "Official Docs", label: "Deferrable Operators & Triggers", href: "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/deferring.html" },
          { kind: "Comparison", label: "Databricks Lakeflow Jobs", href: "https://docs.databricks.com/en/jobs/index.html" },
        ]}
        conceptsHeading="Orchestration Concepts"
        items={items}
      />
    </Suspense>
  );
}
