import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Sidebar } from "@/components/layout/sidebar";
import { AllPagesNav } from "@/components/layout/all-pages-nav";
import { AllPagesFooter } from "@/components/layout/all-pages-footer";
import { NAV_GROUPS, ALL_FLAT_PAGES_AND_SUBPAGES, isSubHrefActive } from "@/data/navigation-data";
import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

describe("Streamlined Navigation & Meaningful Bottom Page Notes", () => {
  it("defines all 21 pages and subpages in the centralized navigation catalog", () => {
    expect(ALL_FLAT_PAGES_AND_SUBPAGES.length).toBeGreaterThanOrEqual(20);
    const hrefs = ALL_FLAT_PAGES_AND_SUBPAGES.map((p) => p.href);

    // Verify key core subpages exist (consolidated canonical routes)
    expect(hrefs).toContain("/guided-learning");
    expect(hrefs).toContain("/guided-learning?tab=curricula");
    expect(hrefs).toContain("/concepts");
    expect(hrefs).toContain("/concepts?view=mindmap");
    expect(hrefs).toContain("/spark-engine");
    expect(hrefs).toContain("/spark-engine?tab=catalyst");
    expect(hrefs).toContain("/modern-stack");
    expect(hrefs).toContain("/architecture?tab=scenarios");
    expect(hrefs).toContain("/whiteboards");
    expect(hrefs).toContain("/cheat-sheet");
    expect(hrefs).toContain("/code-practice?db=pyspark");
    expect(hrefs).toContain("/dataops?tab=connectivity");
    expect(hrefs).toContain("/dataops?tab=cicd");
    expect(hrefs).toContain("/qa-prep");
    expect(hrefs).toContain("/company-research");
    expect(hrefs).toContain("/studio");
  });

  it("renders ALL ordered learner-intent hubs in the left Sidebar", () => {
    render(<Sidebar />);

    fireEvent.click(screen.getByRole("button", { name: /Expand all subpages/i }));

    expect(screen.getByText("Modern Stack Matrix")).toBeDefined();
    expect(screen.getByText("System Scenarios")).toBeDefined();
    expect(screen.getByText("Apache Spark Lab")).toBeDefined();
    expect(screen.getByText("DataOps & SDLC")).toBeDefined();
    expect(screen.getAllByText("Core Concepts")[0]).toBeDefined();
    expect(screen.getByText("Coding Practice")).toBeDefined();
    expect(screen.getByText("Runbooks & Cheatsheets")).toBeDefined();
    expect(screen.getByText("Interview Q&A Bank")).toBeDefined();
    expect(screen.getByText("Timed Mock Interviews")).toBeDefined();
    expect(screen.getByText("Learning Paths")).toBeDefined();
    expect(screen.getByText("Company Research")).toBeDefined();
    expect(screen.getAllByText("My Studio")[0]).toBeDefined();

    // Verify 5 · Interviews & Careers contains Interview Q&A Bank, Timed Mock Interviews, Interview Defense & Portfolio, and Company Research
    const interviewsGroup = NAV_GROUPS.find((g) => g.id === "interviews");
    const interviewItems = interviewsGroup!.items.map((i) => i.label);
    expect(interviewItems).toEqual([
      "Interview Q&A Bank",
      "Timed Mock Interviews",
      "Interview Defense & Portfolio",
      "Company Research",
    ]);

    // Verify Concept Map is under Core Concepts in 1 · Learn & Roadmaps
    const conceptsItem = NAV_GROUPS.find((g) => g.id === "learn")?.items.find((i) => i.label === "Core Concepts");
    expect(conceptsItem?.subItems?.map((s) => s.label)).toEqual(["Glossary", "Concept Map", "Flashcards"]);

    // Verify By Role is under Learning Paths in 1 · Learn & Roadmaps
    const guidedItem = NAV_GROUPS.find((g) => g.id === "learn")?.items.find((i) => i.label === "Learning Paths");
    expect(guidedItem?.subItems?.map((s) => s.label)).toEqual(["By Topic", "By Role", "Deep Dives"]);

    // Verify Apache Spark Lab has Simulator sub-item under 2 · Platforms & Engines
    const sparkItem = NAV_GROUPS.find((g) => g.id === "platforms")?.items.find((i) => i.label === "Apache Spark Lab");
    expect(sparkItem?.subItems?.map((s) => s.label)).toContain("Simulator");
  });

  it("renders AllPagesNav with the universal search bar and ordered learner-intent navigation", () => {
    render(<AllPagesNav />);

    expect(screen.getByRole("search")).toBeDefined();
    expect(screen.getByText(new RegExp(`Search ${formatContentCount(CONTENT_COUNTS.searchDocuments)} learning items`, "i"))).toBeDefined();
    expect(screen.getByText("⌘K")).toBeDefined();

    expect(screen.getByRole("navigation", { name: /Grouped Pillars Navigation/i })).toBeDefined();
    expect(screen.getByRole("link", { name: /Home/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /1 · Learn & Roadmaps/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /2 · Platforms & Engines/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /3 · Design & Practice/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /4 · Operate & Govern/i })).toBeDefined();
    expect(screen.getByRole("button", { name: /5 · Interviews & Careers/i })).toBeDefined();
    expect(screen.getByRole("link", { name: /My Studio/i })).toBeDefined();

    const platformsToggle = screen.getByRole("button", { name: /2 · Platforms & Engines/i });
    act(() => {
      fireEvent.click(platformsToggle);
    });
    expect(screen.getByRole("link", { name: /Databricks/i })).toBeDefined();
    expect(screen.getByRole("link", { name: /Apache Spark Lab/i })).toBeDefined();
  });

  it("renders AllPagesFooter with ordered 5-section directory and resource links", () => {
    render(<AllPagesFooter />);

    expect(screen.getByText("Modern Data Engineer")).toBeDefined();
    expect(screen.getByText("2026 Edition")).toBeDefined();
    expect(screen.getByText(formatContentCount(CONTENT_COUNTS.searchDocuments))).toBeDefined();
    expect(screen.getByText(`${CONTENT_COUNTS.whiteboards} whiteboards`)).toBeDefined();
    expect(screen.getByText(`${formatContentCount(CONTENT_COUNTS.companyProfiles)} companies`)).toBeDefined();
    expect(screen.getByText(`${formatContentCount(CONTENT_COUNTS.concepts)} concepts`)).toBeDefined();
    expect(screen.getByRole("link", { name: "Repositories" })).toBeDefined();
    expect(screen.getByRole("link", { name: "Security & Disclosure" })).toBeDefined();

    expect(screen.queryByText("Shortcuts:")).toBeNull();
  });

  it("correctly identifies active subpage hrefs including default parameters", () => {
    // Exact match
    expect(isSubHrefActive("/guided-learning", new URLSearchParams(), "/guided-learning")).toBe(true);

    // Query param match
    expect(isSubHrefActive("/architecture", new URLSearchParams("tab=diagrams"), "/architecture?tab=diagrams")).toBe(true);
    expect(isSubHrefActive("/architecture", new URLSearchParams("tab=scenarios"), "/architecture?tab=diagrams")).toBe(false);

    // Default fallback when tab is not set on /architecture
    expect(isSubHrefActive("/architecture", new URLSearchParams(), "/architecture?tab=scenarios")).toBe(true);
  });

  it("ensures left navigation stays until the end of the page on desktop displays while preserving clean mobile layout", () => {
    const { container } = render(<Sidebar />);
    const aside = container.querySelector("aside");
    expect(aside).not.toBeNull();

    // Verify aside uses fixed, top-0, bottom-0, left-0, and h-dvh to stay pinned until the bottom of dynamic pages
    expect(aside?.className).toContain("fixed");
    expect(aside?.className).toContain("top-0");
    expect(aside?.className).toContain("bottom-0");
    expect(aside?.className).toContain("left-0");
    expect(aside?.className).toContain("h-dvh");
    expect(aside?.className).toContain("border-r");

    // Verify aside uses hidden lg:flex for responsive mobile layout
    expect(aside?.className).toContain("hidden lg:flex");
  });

  it("verifies left navigation maintains responsive collapsed and expanded modes", () => {
    const { container } = render(<Sidebar />);
    const aside = container.querySelector("aside");
    expect(aside).not.toBeNull();

    // In desktop/default mode, width is 285px
    expect(aside?.style.width).toBe("285px");

    // Clicking collapse toggles to 72px rail mode
    const collapseBtn = screen.getByRole("button", { name: /collapse sidebar/i });
    fireEvent.click(collapseBtn);
    expect(aside?.style.width).toBe("72px");

    // Clicking expand toggles back to 285px
    const expandBtn = screen.getByRole("button", { name: /expand sidebar/i });
    fireEvent.click(expandBtn);
    expect(aside?.style.width).toBe("285px");
  });
});
