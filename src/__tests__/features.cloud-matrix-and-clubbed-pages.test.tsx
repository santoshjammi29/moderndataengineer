import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ModernStackClient } from "@/app/modern-stack/modern-stack-client";
import {
  NAV_GROUPS,
  ALL_FLAT_PAGES_AND_SUBPAGES,
  isSubHrefActive,
} from "@/data/navigation-data";
import { Sidebar } from "@/components/layout/sidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/modern-stack",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe("Cloud × Table Matrix First & Consolidated Clubbed Pages Verification", () => {
  describe("1. Cloud Engine × Table Format Compatibility Matrix", () => {
    it("recognizes /modern-stack?tab=compatibility as the default active subpage on /modern-stack", () => {
      // Default parameter on /modern-stack resolves to compatibility
      expect(
        isSubHrefActive(
          "/modern-stack",
          new URLSearchParams(),
          "/modern-stack?tab=compatibility"
        )
      ).toBe(true);

      // Explicit parameter match
      expect(
        isSubHrefActive(
          "/modern-stack",
          new URLSearchParams("tab=compatibility"),
          "/modern-stack?tab=compatibility"
        )
      ).toBe(true);

      // Other subtabs do not match default compatibility
      expect(
        isSubHrefActive(
          "/modern-stack",
          new URLSearchParams("tab=concepts"),
          "/modern-stack?tab=compatibility"
        )
      ).toBe(false);
    });

    it("verifies Platform Choices · Compatibility is cataloged in ALL_FLAT_PAGES_AND_SUBPAGES", () => {
      const compatPage = ALL_FLAT_PAGES_AND_SUBPAGES.find(
        (p) => p.href === "/modern-stack?tab=compatibility"
      );
      expect(compatPage).toBeDefined();
      expect(compatPage?.label).toBe("Platform Choices · Compatibility");
      expect(compatPage?.category).toBe("3 · Design");
    });
  });

  describe("2. Coding Pages Cleanly Cataloged & Clubbed", () => {
    it("places Coding Problems under 2 · Practise and Troubleshooting under 4 · Operate", () => {
      const practiseGroup = NAV_GROUPS.find((g) => g.id === "practise");
      expect(practiseGroup).toBeDefined();
      expect(practiseGroup?.items.map((s) => s.label)).toContain("Coding Problems");

      const operateGroup = NAV_GROUPS.find((g) => g.id === "operate");
      expect(operateGroup).toBeDefined();
      expect(operateGroup?.items.map((s) => s.label)).toContain("Troubleshooting");
    });

    it("assigns Category '2 · Practise' to flat code drills in catalog", () => {
      const codePages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "2 · Practise"
      );
      expect(codePages.length).toBeGreaterThanOrEqual(7);

      const hrefs = codePages.map((p) => p.href);
      expect(hrefs).toContain("/code-practice?db=mssql");
      expect(hrefs).toContain("/code-practice?db=python");
      expect(hrefs).toContain("/code-practice?db=pyspark");
      expect(hrefs).toContain("/code-practice?db=sparksql");
      expect(hrefs).toContain("/code-practice/databricks");
    });
  });

  describe("3. Concepts Pages Cleanly Cataloged & Clubbed", () => {
    it("clubs Glossary, Concept Map, and Flashcards under Concepts in 1 · Learn", () => {
      const learnGroup = NAV_GROUPS.find((g) => g.id === "learn");
      expect(learnGroup).toBeDefined();

      const conceptsItem = learnGroup?.items.find((s) => s.label === "Concepts");
      expect(conceptsItem).toBeDefined();
      expect(conceptsItem?.subItems?.map((s) => s.label)).toEqual(["Glossary", "Concept Map", "Flashcards"]);
    });

    it("assigns Category '1 · Learn' to flat concepts subpages in catalog", () => {
      const conceptPages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "1 · Learn"
      );
      expect(conceptPages.length).toBeGreaterThanOrEqual(4);

      const hrefs = conceptPages.map((p) => p.href);
      expect(hrefs).toContain("/concepts");
      expect(hrefs).toContain("/concepts?view=mindmap");
    });
  });

  describe("4. Platform & Architecture Pages Cleanly Separated by Learner Intent", () => {
    it("places Coding/Spark/Compare under 2 · Practise, Design under 3 · Design, and Operate under 4 · Operate", () => {
      const practiseGroup = NAV_GROUPS.find((g) => g.id === "practise");
      expect(practiseGroup?.items.map((s) => s.href)).toEqual(["/code-practice", "/spark-engine", "/code-practice?tab=matrix"]);

      const designGroup = NAV_GROUPS.find((g) => g.id === "design");
      expect(designGroup?.items.map((s) => s.href)).toEqual(["/architecture", "/whiteboards", "/modern-stack"]);

      const operateGroup = NAV_GROUPS.find((g) => g.id === "operate");
      expect(operateGroup?.items.map((s) => s.href)).toEqual(["/cheat-sheet", "/dataops", "/modern-stack?tab=cost"]);
    });
  });

  describe("5. Visual Blueprints & Diagrams Cataloged in Flat Navigation Catalog", () => {
    it("assigns appropriate categories to visual blueprint pages in catalog", () => {
      const hrefs = ALL_FLAT_PAGES_AND_SUBPAGES.map((p) => p.href);
      expect(hrefs).toContain("/dataops?tab=diagram");
      expect(hrefs).toContain("/whiteboards");
    });
  });

  describe("6. Interviews Section Cleanly Ordered", () => {
    it("places Interview Questions, Mock Interviews, and Company Research under 5 · Interviews", () => {
      const interviewsGroup = NAV_GROUPS.find((g) => g.id === "interviews");
      expect(interviewsGroup).toBeDefined();
      expect(interviewsGroup?.items.map((s) => s.href)).toEqual(["/qa-prep", "/qa-prep?mode=mock", "/company-research"]);

      const learnGroup = NAV_GROUPS.find((g) => g.id === "learn");
      const guidedItem = learnGroup?.items.find((i) => i.href === "/guided-learning");
      expect(guidedItem?.subItems?.map((s) => s.label)).toContain("By Role");
    });

    it("assigns Category '5 · Interviews' to Interview Questions, Mock Interviews, and Company Research", () => {
      const qaPages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "5 · Interviews"
      );
      expect(qaPages.length).toBe(3);
      expect(qaPages.map((p) => p.href)).toEqual(["/qa-prep", "/qa-prep?mode=mock", "/company-research"]);
    });
  });

  describe("7. Left Side Nav Bar Rendering", () => {
    it("renders all 5 ordered curriculum sections plus Home and Utilities", () => {
      render(<Sidebar />);

      expect(screen.getAllByText("Home").length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("1 · Learn")).toBeDefined();
      expect(screen.getByText("2 · Practise")).toBeDefined();
      expect(screen.getByText("3 · Design")).toBeDefined();
      expect(screen.getByText("4 · Operate")).toBeDefined();
      expect(screen.getByText("5 · Interviews")).toBeDefined();
      expect(screen.getByText("Utilities")).toBeDefined();

      expect(screen.getByText("Platform Choices")).toBeDefined();
      expect(screen.getByText("System Design")).toBeDefined();
      expect(screen.getByText("Spark Lab")).toBeDefined();
      expect(screen.getByText("DataOps")).toBeDefined();
      expect(screen.getAllByText("Concepts")[0]).toBeDefined();
      expect(screen.getByText("Coding Problems")).toBeDefined();
      expect(screen.getByText("Troubleshooting")).toBeDefined();
      expect(screen.getByText("Interview Questions")).toBeDefined();
      expect(screen.getByText("Learning Paths")).toBeDefined();
      expect(screen.getByText("Company Research")).toBeDefined();
      expect(screen.getAllByText("My Studio")[0]).toBeDefined();
    });
  });

  describe("8. Subtab Navigation without unwanted scroll jumps", () => {
    it("switches subtabs without invoking window or element scroll", () => {
      const scrollIntoViewMock = vi.fn();
      window.HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;
      const pushStateSpy = vi.spyOn(window.history, "pushState");

      render(
        <ModernStackClient
          initialModernStack={{
            stack: [],
            blueprints: [],
            matrix: [],
            costPlaybooks: [],
            concepts: [],
            subdomains: [],
          }}
          initialPython={[]}
        />
      );

      const costBtn = screen.getByRole("button", { name: /FinOps Playbooks/i });
      fireEvent.click(costBtn);

      // Verify URL updated with ?tab=cost and no hash
      expect(pushStateSpy).toHaveBeenCalled();
      const lastCallUrl = pushStateSpy.mock.calls[pushStateSpy.mock.calls.length - 1][2] as string;
      expect(lastCallUrl).toContain("tab=cost");
      expect(lastCallUrl).not.toContain("#cost");

      // Verify scrollIntoView was NEVER called during tab click
      expect(scrollIntoViewMock).not.toHaveBeenCalled();
    });
  });
});
