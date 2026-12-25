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

    it("verifies Modern Stack Matrix — Compatibility is cataloged in ALL_FLAT_PAGES_AND_SUBPAGES", () => {
      const compatPage = ALL_FLAT_PAGES_AND_SUBPAGES.find(
        (p) => p.href === "/modern-stack?tab=compatibility"
      );
      expect(compatPage).toBeDefined();
      expect(compatPage?.label).toBe("Modern Stack Matrix — Compatibility");
      expect(compatPage?.category).toBe("3 · Design & Practice");
    });
  });

  describe("2. Coding Pages Cleanly Cataloged & Clubbed", () => {
    it("places Coding Practice under 3 · Design & Practice and Runbooks & Cheatsheets under 4 · Operate & Govern", () => {
      const designGroup = NAV_GROUPS.find((g) => g.id === "design");
      expect(designGroup).toBeDefined();
      expect(designGroup?.items.map((s) => s.label)).toContain("Coding Practice");

      const operateGroup = NAV_GROUPS.find((g) => g.id === "operate");
      expect(operateGroup).toBeDefined();
      expect(operateGroup?.items.map((s) => s.label)).toContain("Runbooks & Cheatsheets");
    });

    it("assigns Category '3 · Design & Practice' to flat code drills in catalog", () => {
      const designPages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "3 · Design & Practice"
      );
      expect(designPages.length).toBeGreaterThanOrEqual(7);

      const hrefs = designPages.map((p) => p.href);
      expect(hrefs).toContain("/code-practice?db=mssql");
      expect(hrefs).toContain("/code-practice?db=python");
      expect(hrefs).toContain("/code-practice?db=pyspark");
      expect(hrefs).toContain("/code-practice?db=sparksql");
      expect(hrefs).toContain("/code-practice/databricks");
    });
  });

  describe("3. Concepts Pages Cleanly Cataloged & Clubbed", () => {
    it("clubs Glossary, Concept Map, and Flashcards under Core Concepts in 1 · Learn & Roadmaps", () => {
      const learnGroup = NAV_GROUPS.find((g) => g.id === "learn");
      expect(learnGroup).toBeDefined();

      const conceptsItem = learnGroup?.items.find((s) => s.label === "Core Concepts");
      expect(conceptsItem).toBeDefined();
      expect(conceptsItem?.subItems?.map((s) => s.label)).toEqual(["Glossary", "Concept Map", "Flashcards"]);
    });

    it("assigns Category '1 · Learn & Roadmaps' to flat concepts subpages in catalog", () => {
      const conceptPages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "1 · Learn & Roadmaps"
      );
      expect(conceptPages.length).toBeGreaterThanOrEqual(4);

      const hrefs = conceptPages.map((p) => p.href);
      expect(hrefs).toContain("/concepts");
      expect(hrefs).toContain("/concepts?view=mindmap");
    });
  });

  describe("4. Platform & Architecture Pages Cleanly Separated by Learner Intent", () => {
    it("places Platforms/Spark/SQL/Power BI under 2 · Platforms & Engines, Design/Practice/Banking under 3 · Design & Practice, and Operate under 4 · Operate & Govern", () => {
      const platformsGroup = NAV_GROUPS.find((g) => g.id === "platforms");
      expect(platformsGroup?.items.map((s) => s.href)).toEqual(
        expect.arrayContaining(["/databricks", "/spark-engine", "/sql", "/python", "/powerbi"])
      );

      const designGroup = NAV_GROUPS.find((g) => g.id === "design");
      expect(designGroup?.items.map((s) => s.href)).toEqual([
        "/architecture",
        "/system-design",
        "/whiteboards",
        "/modern-stack",
        "/banking",
        "/code-practice",
        "/code-practice/databricks",
        "/labs",
      ]);
      expect(designGroup?.items.map((s) => s.href)).not.toContain("/powerbi");

      const operateGroup = NAV_GROUPS.find((g) => g.id === "operate");
      expect(operateGroup?.items.map((s) => s.href)).toEqual(
        expect.arrayContaining(["/cheat-sheet", "/dataops", "/finops", "/governance"])
      );
      expect(operateGroup?.items.map((s) => s.href)).not.toContain("/banking");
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
    it("places Interview Q&A Bank, Timed Mock Interviews, Interview Defense & Portfolio, and Company Research under 5 · Interviews & Careers", () => {
      const interviewsGroup = NAV_GROUPS.find((g) => g.id === "interviews");
      expect(interviewsGroup).toBeDefined();
      expect(interviewsGroup?.items.map((s) => s.href)).toEqual([
        "/qa-prep",
        "/qa-prep?mode=mock",
        "/interview",
        "/company-research",
      ]);

      const learnGroup = NAV_GROUPS.find((g) => g.id === "learn");
      const guidedItem = learnGroup?.items.find((i) => i.href === "/guided-learning");
      expect(guidedItem?.subItems?.map((s) => s.label)).toContain("By Role");
    });

    it("assigns Category '5 · Interviews & Careers' to Interview items", () => {
      const qaPages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "5 · Interviews & Careers"
      );
      expect(qaPages.length).toBe(4);
      expect(qaPages.map((p) => p.href)).toEqual([
        "/qa-prep",
        "/qa-prep?mode=mock",
        "/interview",
        "/company-research",
      ]);
    });
  });

  describe("7. Left Side Nav Bar Rendering", () => {
    it("renders all 5 ordered curriculum sections plus Home and Utilities", () => {
      render(<Sidebar />);

      fireEvent.click(screen.getByRole("button", { name: /Expand all subpages/i }));

      expect(screen.getAllByText("Home").length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("1 · Learn & Roadmaps")).toBeDefined();
      expect(screen.getByText("2 · Platforms & Engines")).toBeDefined();
      expect(screen.getByText("3 · Design & Practice")).toBeDefined();
      expect(screen.getByText("4 · Operate & Govern")).toBeDefined();
      expect(screen.getByText("5 · Interviews & Careers")).toBeDefined();
      expect(screen.getByText("Utilities")).toBeDefined();

      expect(screen.getByText("Modern Stack Matrix")).toBeDefined();
      expect(screen.getByText("System Scenarios")).toBeDefined();
      expect(screen.getByText("Apache Spark Lab")).toBeDefined();
      expect(screen.getByText("DataOps & SDLC")).toBeDefined();
      expect(screen.getAllByText("Core Concepts")[0]).toBeDefined();
      expect(screen.getByText("Coding Practice")).toBeDefined();
      expect(screen.getByText("Runbooks & Cheatsheets")).toBeDefined();
      expect(screen.getByText("Interview Q&A Bank")).toBeDefined();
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
