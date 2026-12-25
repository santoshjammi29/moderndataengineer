import { describe, it, expect } from "vitest";
import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SnowflakeWarehouseCalculator } from "@/components/calculators/snowflake-warehouse-calculator";
import { SnowflakeLakeflowMatrix } from "@/components/snowflake/snowflake-lakeflow-matrix";
import { AgenticRagArchitectures } from "@/components/ai-rag/agentic-rag-architectures";
import { Dp700ExamMatrix } from "@/components/fabric/dp700-exam-matrix";
import { DockerDataLabCard } from "@/components/dataops/docker-data-lab-card";
import { PlatformAndTermsMatrix } from "@/components/comparisons/platform-and-terms-matrix";
import sitemap from "@/app/sitemap";
import { ALL_FLAT_PAGES_AND_SUBPAGES, CURRICULUM_SECTIONS } from "@/data/navigation-data";
import dataDeJson from "@/data/json/data_de.json";
import dataConceptsJson from "@/data/json/data_concepts.json";

describe("Ecosystem Gap Closure Acceptance Suite", () => {
  it("SnowflakeWarehouseCalculator renders defaults, updates credits/USD on size & AUTO_SUSPEND changes, and updates FinOps recommendation", () => {
    render(<SnowflakeWarehouseCalculator />);

    expect(
      screen.getByRole("heading", { name: /Interactive Snowflake Virtual Warehouse/i })
    ).toBeInTheDocument();
    expect(screen.getByText("1,920 cr")).toBeInTheDocument();
    expect(screen.getByText("$5,760")).toBeInTheDocument();
    expect(screen.getByText(/Set AUTO_SUSPEND = 60 and AUTO_RESUME = TRUE/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "L (8)" }));
    expect(screen.getByText("3,840 cr")).toBeInTheDocument();
    expect(screen.getByText("$11,520")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "60s (1m)" }));
    expect(screen.getByText("2,976 cr")).toBeInTheDocument();
    expect(screen.getByText("$8,928")).toBeInTheDocument();
    expect(screen.getByText(/60s AUTO_SUSPEND active/i)).toBeInTheDocument();

    const activeHoursSlider = screen.getByLabelText(/Active Query Hrs \/ Day/i);
    expect(activeHoursSlider).toHaveAttribute("min", "0");
    fireEvent.change(activeHoursSlider, { target: { value: "0" } });
    expect(screen.getByText("0h")).toBeInTheDocument();
    expect(screen.getByText("96 cr")).toBeInTheDocument();
    expect(screen.getByText("$288")).toBeInTheDocument();
  });

  it("SnowflakeLakeflowMatrix switches cleanly across all 3 parity tabs", () => {
    render(<SnowflakeLakeflowMatrix />);

    expect(screen.getByText(/Snowpipe \(SQS\/Event Grid auto-ingest\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Snowpark Python \+ dbt-Snowflake Lab/i }));
    expect(screen.getByText("1. Snowpark Python Dedupe")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open Runnable Snowpark Lab/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /AWS \(DEA-C01\) & GCP Parity Bridge/i }));
    expect(screen.getByText(/AWS Data Engineering \(DEA-C01\)/i)).toBeInTheDocument();
    expect(screen.getByText(/GCP Lakehouse & Streaming Parity/i)).toBeInTheDocument();
  });

  it("AgenticRagArchitectures renders and switches across all 5 tabs", () => {
    render(<AgenticRagArchitectures />);

    expect(screen.getByText("planner_node")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /4\. HITL Approval Gate/i }));
    expect(screen.getByText("interrupt_before(['execute_action'])")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Vectorless vs\. Hybrid RAG/i }));
    expect(screen.getByText(/Delta CDF Vector Sync Runbook/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Vector DB Cost & LangSmith/i }));
    expect(screen.getByText(/pgvector \(HNSW\)/i)).toBeInTheDocument();
    expect(screen.getByText(/LangSmith Observability Spans/i)).toBeInTheDocument();
    const quantSelect = screen.getByLabelText(/Quantization Mode/i);
    fireEvent.change(quantSelect, { target: { value: "fp32" } });
    expect(screen.getAllByText("85.8 GiB HNSW RAM").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("~$987/mo")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /LLM Gateways & Evals/i }));
    expect(screen.getByRole("button", { name: /Tier 1 · Small\/Fast Router/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /MLOps \(MLflow \+ DVC \+ Drift\)/i }));
    expect(screen.getByText(/1\. DVC Data Versioning/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. MLflow Registry Aliases/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. PSI & KS Drift Alerts/i)).toBeInTheDocument();
    expect(screen.getByText("Moderate Shift (Watch)")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Simulated Feature PSI Score/i), {
      target: { value: "0.20" },
    });
    expect(screen.getByText("Significant Drift (Retrain)")).toBeInTheDocument();
  });

  it("Dp700ExamMatrix renders and switches across all 4 tabs", () => {
    render(<Dp700ExamMatrix />);

    expect(screen.getByText("TumblingWindow")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Dataflow Gen2 vs Pipeline vs Notebook/i }));
    expect(screen.getByText("Dataflow Gen2")).toBeInTheDocument();
    expect(screen.getByText(/Data Pipeline \(Copy Activity\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Database Mirroring/i }));
    expect(screen.getByText(/Azure SQL Database \/ Managed Instance/i)).toBeInTheDocument();
    expect(screen.getByText("Azure Cosmos DB")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /OLS \/ RLS \/ CLS Checklist/i }));
    const olsBtn = screen.getByRole("button", { name: /OLS — Object-Level Security/i });
    expect(olsBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(olsBtn);
    expect(olsBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("DockerDataLabCard renders multi-stage non-root Dockerfile, Compose details, and handbook link", () => {
    render(<DockerDataLabCard />);

    expect(screen.getByText(/FROM python:3\.12\.8-slim AS builder/i)).toBeInTheDocument();
    expect(screen.getByText(/USER 10001:10001/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open Handbook Lab/i })).toHaveAttribute(
      "href",
      "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/labs/docker_for_data_engineers"
    );

    fireEvent.click(screen.getByRole("tab", { name: /Compose Network & Volumes/i }));
    expect(screen.getByText(/postgres:16\.4-alpine/i)).toBeInTheDocument();
    expect(screen.getByText(/internal: true/i)).toBeInTheDocument();
  });

  it("PlatformAndTermsMatrix switches across 3 tabs and filters all 40 Data Engineering Terms", () => {
    render(<PlatformAndTermsMatrix />);

    expect(screen.getByText(/Delta Lake 3\.2 \+ UniForm/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: /OBT \/ Star \/ Vault \+ ClickHouse \/ DuckDB \/ Trino/i })
    );
    expect(screen.getByText("OBT vs. Star Schema vs. Data Vault 2.0")).toBeInTheDocument();
    expect(screen.getByText("ClickHouse vs. DuckDB vs. Trino OLAP Internals")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /40 Data Engineering Terms/i }));
    expect(screen.getByText("Showing 40 of 40 terms")).toBeInTheDocument();

    const searchInput = screen.getByLabelText("Search 40 Data Engineering Terms");
    fireEvent.change(searchInput, { target: { value: "MergeTree" } });
    expect(screen.getByText("Showing 1 of 40 terms")).toBeInTheDocument();
    expect(screen.getByText(/#16 · ClickHouse MergeTree/i)).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Governance & AI" }));
    expect(screen.getByText("Showing 5 of 40 terms")).toBeInTheDocument();
    expect(screen.getByText(/#40 · Population Stability Index \(PSI\)/i)).toBeInTheDocument();
  });

  it("registers /snowflake in sitemap() and navigation-data.ts", async () => {
    const entries = await sitemap();
    const pathnames = new Set(entries.map((e) => new URL(e.url).pathname));
    expect(pathnames.has("/snowflake")).toBe(true);

    expect(ALL_FLAT_PAGES_AND_SUBPAGES.some((p) => p.href === "/snowflake")).toBe(true);
    expect(
      CURRICULUM_SECTIONS.some((section) => section.items.some((item) => item.href === "/snowflake"))
    ).toBe(true);
  });

  it("includes all 50 dea-c01-01..dea-c01-50 items in data_de.json and new concepts in data_concepts.json", () => {
    const deIds = new Set((dataDeJson as Array<{ id: string }>).map((item) => item.id));
    for (let i = 1; i <= 50; i++) {
      const id = `dea-c01-${String(i).padStart(2, "0")}`;
      expect(deIds.has(id), `Missing ${id} in data_de.json`).toBe(true);
    }

    const conceptIds = new Set((dataConceptsJson as Array<{ id: string }>).map((item) => item.id));
    const expectedConceptIds = [
      // Snowflake
      "mde-snowflake-virtual-warehouse-finops",
      "mde-snowflake-snowpipe-streaming",
      "mde-snowflake-dynamic-tables",
      "mde-snowflake-snowpark-dbt-contracts",
      // AWS / GCP
      "mde-aws-glue-catalog-crawlers",
      "mde-aws-kinesis-enhanced-fanout",
      "mde-gcp-dataflow-beam",
      "mde-gcp-bigquery-storage-write-slots",
      // LangGraph / Vectorless / MLOps
      "py-concept-ai-langgraph-deep-agents",
      "mde-ai-vectorless-rag",
      "mde-ai-mlops-mlflow-dvc-drift",
      // OBT / ClickHouse
      "mde-modeling-one-big-table",
      "mde-olap-clickhouse-mergetree",
      // DP-700
      "mde-fabric-eventstream-windowing",
      "mde-fabric-database-mirroring",
      "mde-fabric-ols-rls-cls",
      // Docker
      "mde-dataops-docker-multistage-nonroot",
    ];
    for (const id of expectedConceptIds) {
      expect(conceptIds.has(id), `Missing ${id} in data_concepts.json`).toBe(true);
    }
  });
});
