import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ConceptsMindmapView } from "@/components/concepts/concepts-mindmap-view";
import { Concept } from "@/types/data";

const sampleConcepts: Concept[] = [
  {
    id: "spark-aqe",
    term: "Adaptive Query Execution (AQE)",
    category: "SPARK & DATABRICKS",
    difficulty: "HARD",
    definition: "Runtime query re-optimization at shuffle boundaries.",
    explanation: "Dynamically switches joins and splits skew.",
    keyPoints: ["Dynamic BroadcastHashJoin"],
  },
  {
    id: "spark-broadcast-hash-join",
    term: "Spark Broadcast Hash Join (BHJ)",
    category: "SPARK & DATABRICKS",
    difficulty: "MEDIUM",
    definition: "Broadcasts small table to executors.",
    explanation: "Avoids shuffling fact table.",
    keyPoints: ["Watch deserialised BroadcastExchange memory"],
  },
  {
    id: "fabric-medallion",
    term: "Medallion Architecture",
    category: "FABRIC",
    difficulty: "EASY",
    definition: "Bronze, Silver, Gold lakehouse layers.",
    explanation: "Immutable raw Bronze enables replayable Silver and Gold.",
    keyPoints: ["Bronze -> Silver -> Gold"],
  },
];

describe("Concept Map Interactions, Cross-Links & Fullscreen", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/concepts?view=mindmap");
    window.localStorage.clear();
  });
  it("shows labelled cross-links only for the selected concept and navigates across them", () => {
    render(<ConceptsMindmapView concepts={sampleConcepts} />);

    fireEvent.click(screen.getByText("Pipelines & compute"));
    fireEvent.click(screen.getByText("Spark Internals"));
    fireEvent.click(screen.getByText("Query optimisation"));
    fireEvent.click(screen.getByText("Adaptive Query Execution (AQE)"));

    expect(screen.getByText("Connected concepts")).toBeDefined();
    expect(screen.getByText("used in")).toBeDefined();

    // Clicking connected concept in the side panel navigates directly to Spark Broadcast Hash Join
    fireEvent.click(screen.getByRole("button", { name: /used in.*Spark Broadcast Hash Join/i }));
    expect(screen.getByText(/Solve the 80 MB vs 620 MB broadcast decision/i)).toBeDefined();
  });

  it("renders Medallion lifecycle flow only inside Medallion concepts", () => {
    render(<ConceptsMindmapView concepts={sampleConcepts} />);
    expect(screen.queryByText(/Bronze/i)).toBeNull();

    fireEvent.click(screen.getByText("Analytics & BI"));
    fireEvent.click(screen.getByText("Microsoft Fabric"));
    fireEvent.click(screen.getByText("OneLake, shortcuts & Medallion"));
    fireEvent.click(screen.getByText("Medallion Architecture"));

    expect(screen.getByText(/Worked example/i)).toBeDefined();
  });

  it("toggles fullscreen mode and exits on Escape", () => {
    render(<ConceptsMindmapView concepts={sampleConcepts} />);
    const fsBtn = screen.getByRole("button", { name: /Full screen/i });
    fireEvent.click(fsBtn);
    expect(screen.getByRole("button", { name: /Exit full screen/i })).toBeDefined();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: /Full screen/i })).toBeDefined();
  });

  it("resets branch back to the 5 starting areas overview", () => {
    render(<ConceptsMindmapView concepts={sampleConcepts} />);
    fireEvent.click(screen.getByText("Pipelines & compute"));
    expect(screen.getByText("Spark Internals")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /Reset/i }));
    expect(screen.queryByText("Spark Internals")).toBeNull();
  });
});
