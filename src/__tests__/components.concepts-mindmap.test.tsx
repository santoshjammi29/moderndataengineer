import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ConceptsMindmapView } from "@/components/concepts/concepts-mindmap-view";
import {
  buildConceptsMultiLevelTree,
  buildConceptMapHierarchy,
  TOPIC_PILLARS_CONFIG,
  CONCEPT_MAP_AREAS,
} from "@/data/concepts-tree-data";
import { Concept } from "@/types/data";

const mockConcepts: Concept[] = [
  {
    id: "spark-aqe",
    term: "Adaptive Query Execution (AQE)",
    category: "SPARK & DATABRICKS",
    difficulty: "HARD",
    definition: "Runtime query re-optimization at shuffle boundaries.",
    explanation: "AQE adjusts join strategy, coalesces partitions, and splits skew at runtime.",
    keyPoints: ["Dynamic SortMergeJoin to BroadcastHashJoin switch"],
  },
  {
    id: "spark-broadcast-hash-join",
    term: "Spark Broadcast Hash Join (BHJ)",
    category: "SPARK & DATABRICKS",
    difficulty: "MEDIUM",
    definition: "Broadcasts a small table hash map to every executor.",
    explanation: "Eliminates shuffling the large fact table.",
    keyPoints: ["Inspect BroadcastExchange size vs disk Parquet bytes"],
  },
  {
    id: "sql-row-number-vs-rank-vs-dense-rank",
    term: "ROW_NUMBER() vs. RANK() vs. DENSE_RANK()",
    category: "SQL SERVER",
    difficulty: "MEDIUM",
    definition: "Window ranking functions with distinct tie semantics.",
    explanation: "Add a deterministic tie-breaker to ROW_NUMBER().",
    keyPoints: ["ROW_NUMBER requires tie-breaker on equal timestamps"],
  },
  {
    id: "fabric-onelake",
    term: "OneLake",
    category: "FABRIC",
    difficulty: "EASY",
    definition: "Unified SaaS data lake for Microsoft Fabric.",
    explanation: "Provides Shortcuts across ADLS Gen2 and S3.",
    keyPoints: ["Zero-copy shortcuts"],
  },
];

describe("Concept Map Hierarchy & Component Tests", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/concepts?view=mindmap");
    window.localStorage.clear();
  });
  it("groups all 14 preserved domains into 5 starting areas with consistent unique counts", () => {
    const hierarchy = buildConceptMapHierarchy([...mockConcepts, mockConcepts[0]]);
    expect(hierarchy.areas.length).toBe(CONCEPT_MAP_AREAS.length);
    expect(hierarchy.areas.length).toBe(5);
    expect(hierarchy.domains.length).toBe(TOPIC_PILLARS_CONFIG.length);
    expect(hierarchy.domains.length).toBe(14);
    expect(hierarchy.totalUniqueConcepts).toBe(4);
    const sumAreas = hierarchy.areas.reduce((acc, a) => acc + a.totalCount, 0);
    expect(sumAreas).toBe(hierarchy.totalUniqueConcepts);
  });

  it("maintains backward-compatible buildConceptsMultiLevelTree derived from unique hierarchy", () => {
    const tree = buildConceptsMultiLevelTree(mockConcepts);
    expect(tree.length).toBe(TOPIC_PILLARS_CONFIG.length);
  });

  it("renders single compact toolbar (Find a concept, Map/Outline, Reset, Full screen) and 5 starting areas", () => {
    render(<ConceptsMindmapView concepts={mockConcepts} />);

    expect(screen.getByLabelText("Find a concept")).toBeDefined();
    expect(screen.getByRole("button", { name: /^Map$/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /^Outline$/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /Reset/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /Full screen/i })).toBeDefined();

    expect(screen.getByText("Queries & code")).toBeDefined();
    expect(screen.getByText("Modelling & storage")).toBeDefined();
    expect(screen.getByText("Pipelines & compute")).toBeDefined();
    expect(screen.getByText("Analytics & BI")).toBeDefined();
    expect(screen.getByText("Architecture & scale")).toBeDefined();
  });

  it("supports Benchmark Journey 1: search AQE -> expand Spark Internals -> Query optimisation -> open broadcast decision", () => {
    render(<ConceptsMindmapView concepts={mockConcepts} />);
    const input = screen.getByLabelText("Find a concept");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "AQE" } });

    const option = screen.getByRole("option", { name: /Adaptive Query Execution/i });
    fireEvent.mouseDown(option);

    expect(screen.getByText(/Pipelines & compute → Spark Internals → Query optimisation/i)).toBeDefined();
    const problemLink = screen.getByRole("link", { name: /Attempt the broadcast decision/i });
    expect(problemLink.getAttribute("href")).toContain("/architecture?card=arch-spec-0001");
    expect(problemLink.getAttribute("href")).toContain("from=mindmap");
    expect(problemLink.getAttribute("href")).toContain("concept=spark-aqe");
  });

  it("supports Benchmark Journey 2: browse Queries & code -> SQL Server -> Window functions -> ROW_NUMBER -> tied timestamp problem", () => {
    render(<ConceptsMindmapView concepts={mockConcepts} />);

    fireEvent.click(screen.getByText("Queries & code"));
    fireEvent.click(screen.getByText("SQL Server"));
    fireEvent.click(screen.getByText("Window functions"));
    fireEvent.click(screen.getByText("ROW_NUMBER() vs. RANK() vs. DENSE_RANK()"));

    const solveLink = screen.getByRole("link", { name: /Solve the tied timestamp example/i });
    expect(solveLink.getAttribute("href")).toContain("/code-practice?db=mssql&id=mssql-latest-order-ties");
    expect(solveLink.getAttribute("href")).toContain("from=mindmap");
  });

  it("supports mobile drill-down Outline mode without drag or pinch gestures", () => {
    render(<ConceptsMindmapView concepts={mockConcepts} initialLayoutMode="outline" />);

    fireEvent.click(screen.getByText("Analytics & BI"));
    expect(screen.getByText(/Back to all 5 areas/i)).toBeDefined();
    fireEvent.click(screen.getByText("Microsoft Fabric"));
    expect(screen.getByText(/Back to Analytics & BI/i)).toBeDefined();
  });
});
