import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { dataOpsData } from "@/data";
import { getDataOpsDataDAL } from "@/lib/dal";
import { DataOpsClient } from "@/app/dataops/dataops-client";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: () => "/dataops",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

describe("DataOps Data Integrity & DAL", () => {
  it("dataOpsData dataset is complete and well-formed", () => {
    expect(dataOpsData).toBeDefined();
    expect(Array.isArray(dataOpsData.connectivity)).toBe(true);
    expect(dataOpsData.connectivity.length).toBeGreaterThanOrEqual(5);

    expect(Array.isArray(dataOpsData.cicdAlternatives)).toBe(true);
    expect(dataOpsData.cicdAlternatives.length).toBeGreaterThanOrEqual(4);

    expect(Array.isArray(dataOpsData.lifecycleStages)).toBe(true);
    expect(dataOpsData.lifecycleStages.length).toBe(6);
  });

  it("every connectivity item has required fields and unique id", () => {
    const ids = new Set<string>();
    dataOpsData.connectivity.forEach((item) => {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.sourceTool).toBeTruthy();
      expect(item.targetTool).toBeTruthy();
      expect(item.connectionProtocol).toBeTruthy();
      expect(item.authMethod).toBeTruthy();
      expect(item.configSnippet).toBeTruthy();
      expect(item.setupSteps.length).toBeGreaterThan(0);
      expect(item.securityPitfalls.length).toBeGreaterThan(0);
      expect(item.interviewDefenseTip).toBeTruthy();
      expect(item.tags.length).toBeGreaterThan(0);
    });
  });

  it("every CI/CD alternative has valid pros, cons, and workflow code", () => {
    const ids = new Set<string>();
    dataOpsData.cicdAlternatives.forEach((item) => {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.name).toBeTruthy();
      expect(item.category).toBeTruthy();
      expect(item.recommendedApproach).toBeTruthy();
      expect(item.legacyOrAlternative).toBeTruthy();
      expect(item.pros.length).toBeGreaterThan(0);
      expect(item.cons.length).toBeGreaterThan(0);
      expect(item.workflowYaml).toBeTruthy();
      expect(item.interviewSoundbite).toBeTruthy();
    });
  });

  it("lifecycle stages are sequential 1 through 6 with complete deliverables", () => {
    expect(dataOpsData.lifecycleStages.map((s) => s.stageNumber)).toEqual([1, 2, 3, 4, 5, 6]);
    dataOpsData.lifecycleStages.forEach((stage) => {
      expect(stage.stageName).toBeTruthy();
      expect(stage.objective).toBeTruthy();
      expect(stage.keyArchitecturalDecisions.length).toBeGreaterThan(0);
      expect(stage.primaryTools.length).toBeGreaterThan(0);
      expect(stage.concreteDeliverables.length).toBeGreaterThan(0);
      expect(stage.gatekeeperChecklist.length).toBeGreaterThan(0);
      expect(stage.interviewExplanationScript).toBeTruthy();
      expect(stage.commonFailureModes.length).toBeGreaterThan(0);
    });
  });

  it("getDataOpsDataDAL returns dataOpsData", async () => {
    const dalData = await getDataOpsDataDAL();
    expect(dalData).toBeDefined();
    expect(dalData.connectivity.length).toBe(dataOpsData.connectivity.length);
    expect(dalData.cicdAlternatives.length).toBe(dataOpsData.cicdAlternatives.length);
    expect(dalData.lifecycleStages.length).toBe(6);
  });
});

describe("DataOpsClient Component", () => {
  it("renders page header and ordered 5 DataOps tabs correctly", () => {
    render(<DataOpsClient initialData={dataOpsData} />);

    expect(screen.getByText(/1\. Delivery Lifecycle/i)).toBeDefined();
    expect(screen.getByText(/2\. Connections & Secrets/i)).toBeDefined();
    expect(screen.getByText(/3\. CI\/CD/i)).toBeDefined();
    expect(screen.getByText(/4\. Deployment Flow/i)).toBeDefined();
    expect(screen.getByText(/5\. Recovery/i)).toBeDefined();
  });

  it("renders Delivery Lifecycle by default and steps through stages", () => {
    render(<DataOpsClient initialData={dataOpsData} />);

    const stageMatches = screen.getAllByText(/Architecture Inception/i);
    expect(stageMatches.length).toBeGreaterThan(0);

    const nextButton = screen.getByText(/Next Stage →/i);
    fireEvent.click(nextButton);

    const nextStageMatches = screen.getAllByText(/Ingestion & Landing Zone/i);
    expect(nextStageMatches.length).toBeGreaterThan(0);
  });

  it("switches to Connections & Secrets tab and allows search filtering", () => {
    render(<DataOpsClient initialData={dataOpsData} />);

    fireEvent.click(screen.getByText(/2\. Connections & Secrets/i));
    const searchInput = screen.getByPlaceholderText(/Search connectivity/i);
    fireEvent.change(searchInput, { target: { value: "Airflow" } });

    const airflowMatches = screen.getAllByText(/Apache Airflow/i);
    expect(airflowMatches.length).toBeGreaterThan(0);
  });

  it("switches to CI/CD tab and displays blueprints", () => {
    render(<DataOpsClient initialData={dataOpsData} />);

    fireEvent.click(screen.getByText(/3\. CI\/CD/i));
    const matches = screen.getAllByText(/Declarative Automation Bundles|Databricks Asset Bundles/i);
    expect(matches.length).toBeGreaterThan(0);
  });

  it("switches to Deployment Flow tab and Recovery tab cleanly", () => {
    render(<DataOpsClient initialData={dataOpsData} />);

    fireEvent.click(screen.getByText(/4\. Deployment Flow/i));
    expect(screen.getAllByText(/Visual Hierarchy/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByText(/5\. Recovery/i));
    expect(screen.getByText(/Breaking Schema Change Walkthrough/i)).toBeDefined();
    expect(screen.getByText(/RESTORE TABLE gold\.orders/i)).toBeDefined();
  });
});
