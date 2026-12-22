import { describe, it, expect } from "vitest";
import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FinOpsCalculator } from "@/components/calculators/finops-calculator";
import { QueueDrainCalculator } from "@/components/calculators/queue-drain-calculator";
import { RpoRtoPlanner } from "@/components/calculators/rpo-rto-planner";
import { CdcDedupePlayground } from "@/components/calculators/cdc-dedupe-playground";
import { SchemaContractDiff } from "@/components/calculators/schema-contract-diff";
import { PersonalMasteryRadar } from "@/components/studio/personal-mastery-radar";
import { TopicHubClient } from "@/components/topic-hub-client";
import sitemap from "@/app/sitemap";

describe("Topic Hubs Overhaul & Interactive Calculators", () => {
  it("registers all 20 new/core topic hub routes in canonical sitemap", async () => {
    const entries = await sitemap();
    const urls = new Set(entries.map((e) => new URL(e.url).pathname));
    const expected = [
      "/databricks",
      "/azure",
      "/system-design",
      "/interview",
      "/python",
      "/data-quality",
      "/ai-rag",
      "/data-modeling",
      "/table-formats",
      "/streaming",
      "/dbt",
      "/fabric",
      "/powerbi",
      "/airflow",
      "/iac",
      "/git-devops",
      "/governance",
      "/banking",
      "/finops",
      "/resilience",
    ];
    for (const p of expected) {
      expect(urls.has(p)).toBe(true);
    }
  });

  it("renders FinOpsCalculator with live cost recommendation", () => {
    render(<FinOpsCalculator />);
    expect(screen.getByText(/Interactive Photon Break-Even/i)).toBeInTheDocument();
    expect(screen.getByText(/Effective Unit Cost/i)).toBeInTheDocument();
    expect(screen.getByText(/Enable Photon|Stay on JVM/i)).toBeInTheDocument();
  });

  it("renders QueueDrainCalculator with accurate backlog math (1000-800)*300 = 60,000", () => {
    render(<QueueDrainCalculator />);
    expect(screen.getByText("60,000")).toBeInTheDocument();
    expect(screen.getByText("5.0 min")).toBeInTheDocument();
  });

  it("renders RpoRtoPlanner and switches BCDR tiers cleanly", () => {
    render(<RpoRtoPlanner />);
    expect(screen.getByText(/Tier 1/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "T0" }));
    expect(screen.getByText(/Tier 0/i)).toBeInTheDocument();
  });

  it("renders TopicHubClient with interactive mastery checklist and search", () => {
    render(
      <TopicHubClient
        slug="test-hub"
        badgeLabel="Test Badge"
        badgeClass="bg-emerald-700 text-white"
        stackLabel="Test Stack"
        title="Test Hub Title"
        subtitle="Test subtitle"
        githubUrl="https://github.com/santoshjammi29"
        githubLabel="Open Repo"
        secondaryHref="/sql"
        secondaryLabel="SQL"
        kpis={[{ label: "Items", value: "1" }]}
        pillarsHeading="Pillars"
        pillars={[{ title: "Pillar 1", detail: "Detail 1" }]}
        whiteboards={[{ id: "wb1", title: "WB 1", note: "Note 1" }]}
        snippets={[{ title: "Snippet 1", language: "sql", code: "SELECT 1;" }]}
        conceptsHeading="Concepts"
        items={[{ id: "c1", term: "Alpha Concept", category: "Core", definition: "Alpha def" }]}
      />
    );
    expect(screen.getByText("Test Hub Title")).toBeInTheDocument();
    expect(screen.getByText(/Mastery: 0\/1/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Pillar 1/i }));
    expect(screen.getByText(/Mastery: 1\/1 \(100%\)/)).toBeInTheDocument();
    expect(screen.getByText("SEV-1 Incident Triage & Runbook Matrix")).toBeInTheDocument();
  });

  it("renders CdcDedupePlayground and stays invariant under reverse replay", () => {
    render(<CdcDedupePlayground />);
    expect(screen.getByText(/Interactive CDC Replay/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Reverse Order/i }));
    expect(screen.getAllByText(/PAID/i).length).toBeGreaterThanOrEqual(2);
  });

  it("renders SchemaContractDiff and reports compatible default schema", () => {
    render(<SchemaContractDiff />);
    expect(screen.getByText(/PASS \(compatible\)/i)).toBeInTheDocument();
    expect(screen.getByText(/ADDITIVE/i)).toBeInTheDocument();
  });

  it("renders PersonalMasteryRadar with 16 topic hub links", () => {
    render(<PersonalMasteryRadar />);
    expect(screen.getByText(/Personal Topic Mastery Spider Web/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /DBX:/i })).toHaveAttribute("href", "/databricks");
  });
});
