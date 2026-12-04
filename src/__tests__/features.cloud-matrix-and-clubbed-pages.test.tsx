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

    it("verifies Cloud × Table Compatibility is cataloged in ALL_FLAT_PAGES_AND_SUBPAGES", () => {
      const compatPage = ALL_FLAT_PAGES_AND_SUBPAGES.find(
        (p) => p.href === "/modern-stack?tab=compatibility"
      );
      expect(compatPage).toBeDefined();
      expect(compatPage?.label).toBe("Cloud × Table Compatibility");
      expect(compatPage?.category).toBe("Build & Operate");
    });
  });

  describe("2. Coding Pages Cleanly Cataloged & Clubbed", () => {
    it("clubs code practice drills under Practise and cheat sheets under Build and operate", () => {
      const practiseGroup = NAV_GROUPS.find((g) => g.title === "Practise");
      expect(practiseGroup).toBeDefined();

      const practiseLabels = practiseGroup?.items.map((s) => s.label) || [];
      expect(practiseLabels).toContain("Code Practice");

      const buildGroup = NAV_GROUPS.find((g) => g.title === "Build and operate");
      expect(buildGroup).toBeDefined();

      const buildLabels = buildGroup?.items.map((s) => s.label) || [];
      expect(buildLabels).toContain("Cheat Sheets");
    });

    it("assigns Category 'Practise' to flat code drills in catalog", () => {
      const codePages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "Practise"
      );
      expect(codePages.length).toBeGreaterThanOrEqual(7);

      const hrefs = codePages.map((p) => p.href);
      expect(hrefs).toContain("/code-practice?db=pyspark");
      expect(hrefs).toContain("/code-practice?db=sparksql");
      expect(hrefs).toContain("/code-practice?db=mssql");
      expect(hrefs).toContain("/code-practice?db=python");
      expect(hrefs).toContain("/code-practice/databricks");
    });
  });

  describe("3. Concepts Pages Cleanly Cataloged & Clubbed", () => {
    it("clubs glossary and mind map under Concepts in Learn", () => {
      const learnGroup = NAV_GROUPS.find((g) => g.title === "Learn");
      expect(learnGroup).toBeDefined();

      const conceptsItem = learnGroup?.items.find((s) => s.label === "Concepts");
      expect(conceptsItem).toBeDefined();
      expect(conceptsItem?.subItems?.map((s) => s.label)).toContain("Mind Map");
    });

    it("assigns Category 'Learn' to flat concepts subpages in catalog", () => {
      const conceptPages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "Learn"
      );
      expect(conceptPages.length).toBeGreaterThanOrEqual(3);

      const hrefs = conceptPages.map((p) => p.href);
      expect(hrefs).toContain("/concepts");
      expect(hrefs).toContain("/concepts?view=mindmap");
    });
  });

  describe("4. Platform & Architecture Pages Cleanly Clubbed Together", () => {
    it("clubs Architecture scenarios and Spark lab under Practise, and Modern Stack and DataOps under Build and operate", () => {
      const practiseGroup = NAV_GROUPS.find((g) => g.title === "Practise");
      expect(practiseGroup).toBeDefined();

      const practiseHrefs = practiseGroup?.items.map((s) => s.href) || [];
      expect(practiseHrefs).toContain("/architecture");
      expect(practiseHrefs).toContain("/spark-engine");

      const buildGroup = NAV_GROUPS.find((g) => g.title === "Build and operate");
      expect(buildGroup).toBeDefined();

      const buildHrefs = buildGroup?.items.map((s) => s.href) || [];
      expect(buildHrefs).toContain("/modern-stack");
      expect(buildHrefs).toContain("/dataops");
    });
  });

  describe("5. Visual Blueprints & Diagrams Cataloged in Flat Navigation Catalog", () => {
    it("assigns appropriate categories to visual blueprint pages in catalog", () => {
      const hrefs = ALL_FLAT_PAGES_AND_SUBPAGES.map((p) => p.href);
      expect(hrefs).toContain("/architecture?tab=diagrams");
      expect(hrefs).toContain("/dataops?tab=diagram");
      expect(hrefs).toContain("/modern-stack?tab=blueprints");
      expect(hrefs).toContain("/whiteboards");
    });
  });

  describe("6. Q&A & Interview Prep Cleanly Clubbed Together", () => {
    it("clubs Interview Practice and Company Research under Assess and explore careers", () => {
      const careerGroup = NAV_GROUPS.find((g) => g.title === "Assess and explore careers");
      expect(careerGroup).toBeDefined();

      const hrefs = careerGroup?.items.map((s) => s.href) || [];
      expect(hrefs).toContain("/qa-prep");
      expect(hrefs).toContain("/company-research");

      // Verify Career Curricula is unified under Guided Learning in Learn
      const learnGroup = NAV_GROUPS.find((g) => g.title === "Learn");
      const guidedItem = learnGroup?.items.find((i) => i.href === "/guided-learning");
      expect(guidedItem?.subItems?.map((s) => s.label)).toContain("Career Curricula");
    });

    it("assigns Category 'Careers' to Question Drill Bank and Target Company Intel", () => {
      const qaPages = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
        (p) => p.category === "Careers"
      );
      expect(qaPages.length).toBeGreaterThanOrEqual(2);

      const hrefs = qaPages.map((p) => p.href);
      expect(hrefs).toContain("/qa-prep");
      expect(hrefs).toContain("/company-research");
    });
  });

  describe("7. Simple Left Side Nav Bar Rendering (Un-nested)", () => {
    it("renders all simplified navigation groups and flat direct links without nested sub-trees", () => {
      render(<Sidebar />);

      // Groups
      expect(screen.getByText("Start")).toBeDefined();
      expect(screen.getByRole("link", { name: /^Learn$/ })).toBeDefined();
      expect(screen.getByText("Practise")).toBeDefined();
      expect(screen.getByText("Build and operate")).toBeDefined();
      expect(screen.getByText("Assess and explore careers")).toBeDefined();
      expect(screen.getByText("Your workspace")).toBeDefined();

      // Flat direct navigation pages
      expect(screen.getByText("Modern Stack")).toBeDefined();
      expect(screen.getByText("Architecture")).toBeDefined();
      expect(screen.getByText("Spark Lab")).toBeDefined();
      expect(screen.getByText("DataOps")).toBeDefined();
      expect(screen.getAllByText("Concepts")[0]).toBeDefined();
      expect(screen.getByText("Code Practice")).toBeDefined();
      expect(screen.getByText("Cheat Sheets")).toBeDefined();
      expect(screen.getByText("Interview Practice")).toBeDefined();
      expect(screen.getByText("Guided Learning")).toBeDefined();
      expect(screen.getByText("Company Research")).toBeDefined();
      expect(screen.getByText("My Studio")).toBeDefined();

      // Verify Concepts Mind Map is unified under Concepts
      const conceptsItem = NAV_GROUPS.find((g) => g.title === "Learn")?.items.find((i) => i.label === "Concepts");
      expect(conceptsItem?.subItems?.map((s) => s.label)).toContain("Mind Map");

      // Verify Career Curricula is unified under Guided Learning
      const guidedItem = NAV_GROUPS.find((g) => g.title === "Learn")?.items.find((i) => i.label === "Guided Learning");
      expect(guidedItem?.subItems?.map((s) => s.label)).toContain("Career Curricula");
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

      const overviewBtn = screen.getByRole("button", { name: /Hub Overview/i });
      fireEvent.click(overviewBtn);

      // Verify URL updated with ?tab=overview and no hash
      expect(pushStateSpy).toHaveBeenCalled();
      const lastCallUrl = pushStateSpy.mock.calls[pushStateSpy.mock.calls.length - 1][2] as string;
      expect(lastCallUrl).toContain("tab=overview");
      expect(lastCallUrl).not.toContain("#overview");

      // Verify scrollIntoView was NEVER called during tab click
      expect(scrollIntoViewMock).not.toHaveBeenCalled();
    });
  });
});
