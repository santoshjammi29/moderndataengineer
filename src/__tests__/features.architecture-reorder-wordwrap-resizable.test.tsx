import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { NAV_GROUPS } from "@/data/navigation-data";
import { Sidebar } from "@/components/layout/sidebar";
import { AllPagesFooter } from "@/components/layout/all-pages-footer";
import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: () => "/architecture",
  useSearchParams: () => new URLSearchParams("tab=scenarios"),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

describe("Architecture & Systems Reorder, Word Wrap & Resizable Sidebar Tests", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("places System Scenarios, System Design Hub, Whiteboards, Modern Stack Matrix, Banking Risk & ALM, Coding Practice, and Labs under 3 · Design & Practice and Spark Lab + Power BI under 2 · Platforms & Engines", () => {
    const designGroup = NAV_GROUPS.find((g) => g.id === "design");
    expect(designGroup).toBeDefined();

    const items = designGroup!.items;
    expect(items.map((i) => i.label)).toEqual([
      "System Scenarios",
      "System Design Hub",
      "Whiteboard Gallery",
      "Modern Stack Matrix",
      "Banking Risk & ALM",
      "Coding Practice",
      "Databricks Coding Hub",
      "Interactive Labs",
    ]);
    expect(items[0].href).toBe("/architecture");
    const modernStack = items.find((i) => i.href === "/modern-stack");
    expect(modernStack?.pill?.text).toBe("Matrix");

    const platformsGroup = NAV_GROUPS.find((g) => g.id === "platforms");
    expect(platformsGroup).toBeDefined();
    expect(platformsGroup!.items.map((i) => i.label)).toContain("Apache Spark Lab");
    expect(platformsGroup!.items.map((i) => i.label)).toContain("Power BI & Semantic");

    const operateGroup = NAV_GROUPS.find((g) => g.id === "operate");
    expect(operateGroup).toBeDefined();
    expect(operateGroup!.items.map((i) => i.label)).not.toContain("Banking Risk & ALM");
  });

  it("renders Sidebar with word-wrap enabled classes and resizer handle", () => {
    const { container } = render(<Sidebar />);
    const aside = container.querySelector("aside");
    expect(aside).not.toBeNull();

    const resizer = screen.getByRole("separator", { name: /resize nav bar width/i });
    expect(resizer).toBeDefined();
    expect(resizer.getAttribute("title")).toContain("Drag to resize nav bar width");

    const designLabel = screen.getByText("System Scenarios");
    expect(designLabel.className).toContain("break-words");
    expect(designLabel.className).toContain("whitespace-normal");
  });

  it("supports adjusting sidebar width via presets and local storage persistence", () => {
    render(<Sidebar />);

    // Open width preset menu
    const widthBtn = screen.getByRole("button", { name: /adjust sidebar width/i });
    expect(widthBtn).toBeDefined();
    fireEvent.click(widthBtn);

    // Click Wide View (430px) preset
    const widePreset = screen.getByText("Wide View");
    fireEvent.click(widePreset);

    // Verify localStorage was updated
    expect(localStorage.getItem("sidebar-width")).toBe("430");
  });

  it("verifies the bottom utility bar with Shortcuts and duplicate controls is completely removed from AllPagesFooter", () => {
    render(<AllPagesFooter />);

    // High signal content remains
    expect(screen.getByText("Modern Data Engineer")).toBeDefined();
    expect(screen.getByText("2026 Edition")).toBeDefined();
    expect(screen.getByText(new RegExp(formatContentCount(CONTENT_COUNTS.searchDocuments)))).toBeDefined();

    // Shortcuts row is removed
    expect(screen.queryByText(/shortcuts:/i)).toBeNull();
    expect(screen.queryByText("Shift+E")).toBeNull();
  });
});
