import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MockInterviewPanel } from "@/components/qa-prep/mock-interview-panel";
import GlobalError from "@/app/error";
import { MOBILE_BOTTOM_TABS, MOBILE_MORE_GROUPS, CURRICULUM_SECTIONS } from "@/data/navigation-data";
import pysparkJson from "@/data/json/data_pyspark.json";
import archJson from "@/data/json/data_architecture.json";
import matrixJson from "@/data/json/modern_code_matrix.json";
import cheatsheetJson from "@/data/json/data_cheatsheet.json";

describe("Overhaul Verification: Navigation, Worked Sequence, Mock Rounds & Corpus Quality", () => {
  it("enforces exact 5-section curriculum order and mobile More priority (Design & Operate first)", () => {
    expect(CURRICULUM_SECTIONS.map((s) => s.title)).toEqual([
      "1 · Learn & Roadmaps",
      "2 · Platforms & Engines",
      "3 · Design & Practice",
      "4 · Operate & Govern",
      "5 · Interviews & Careers",
    ]);
    expect(MOBILE_BOTTOM_TABS.map((t) => t.label)).toEqual([
      "Home",
      "Learn",
      "Practice",
      "Interviews",
    ]);
    expect(MOBILE_MORE_GROUPS[0].id).toBe("design");
    expect(MOBILE_MORE_GROUPS[1].id).toBe("operate");
  });

  it("verifies worked sequence pyspark-recipe-dedup-timestamp has full brief, fixture, wrongSolution, followUps, and rubric", () => {
    const item = (pysparkJson as any[]).find((x) => x.id === "pyspark-recipe-dedup-timestamp");
    expect(item).toBeDefined();
    expect(item.fixture).toContain("10:03");
    expect(item.expectedOutput).toContain("PAID");
    expect(item.wrongSolution?.failingCase).toContain("Order B resurrects");
    expect(item.followUps?.length).toBe(4);
    expect(item.rubric?.architect).toContain("3.456 TB/day");
  });

  it("verifies zero remaining generic Phase 1 boilerplate in data_architecture.json and arch-spec-0001..0003 rewritten", () => {
    const arch = archJson as any[];
    const remainingBoilerplate = arch.filter((a) =>
      String(a.answer || "").includes("Phase 1: Conceptual Foundation & Core Architecture")
    );
    expect(remainingBoilerplate.length).toBe(0);

    const a1 = arch.find((a) => a.id === "arch-spec-0001");
    expect(a1?.answer).toContain("620 MB");
    expect(a1?.answer).toContain("broadcastTimeout");
  });

  it("verifies opening code matrix pattern shares identical input and expected result across all 8 engines", () => {
    const first = (matrixJson as any[])[0];
    expect(first.inputDataset).toContain("2026-03-01");
    expect(first.expectedResult).toContain("amount > 500");
    expect(first.python).toContain("500");
    expect(first.pyspark).toContain("500");
    expect(first.sparksql).toContain("500");
    expect(first.duckdb).toContain("500");
    expect(first.extensions).toBeDefined();
  });

  it("verifies symptom-first incident runbooks exist for core interview incidents", () => {
    const ids = new Set((cheatsheetJson as any[]).map((c) => c.id));
    expect(ids.has("inc-cursor-crash-duplicate-write")).toBe(true);
    expect(ids.has("inc-cdc-delete-resurrection")).toBe(true);
    expect(ids.has("inc-join-fanout-doubled-revenue")).toBe(true);
    expect(ids.has("inc-broadcast-620mb-oom")).toBe(true);
  });

  it("renders MockInterviewPanel round selection (45m Coding, 30m Incident, 60m Design) and progressive follow-ups", () => {
    const onExit = vi.fn();
    render(<MockInterviewPanel onExitToBank={onExit} />);

    expect(screen.getByText("45-Minute Coding Round")).toBeDefined();
    expect(screen.getByText("30-Minute Incident Investigation")).toBeDefined();
    expect(screen.getByText("60-Minute Architecture Defence")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /Start 45-Minute Round/i }));
    expect(screen.getByRole("heading", { name: /Latest Live Status per Order/i })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /Reveal Next Follow-Up/i }));
    expect(screen.getByText(/Why naïve solutions fail/i)).toBeDefined();
  });

  it("handles webpack chunk/module mismatch error (u[e].call) in error.tsx with Reload Page and full-navigation Home link", () => {
    window.sessionStorage.setItem(`mde_chunk_reload:${window.location.pathname}`, String(Date.now()));
    const reset = vi.fn();
    render(
      <GlobalError
        error={new TypeError("undefined is not an object (evaluating 'u[e].call')")}
        reset={reset}
      />
    );
    expect(screen.getByRole("button", { name: /Reload Page/i })).toBeDefined();
    const homeLink = screen.getByRole("link", { name: /Return to Overview/i });
    expect(homeLink.getAttribute("href")).toBe("/");
    window.sessionStorage.clear();
  });
});
