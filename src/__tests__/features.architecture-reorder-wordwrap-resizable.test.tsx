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

  it("places System Design, Whiteboards, and Platform Choices under 3 · Design and Coding Problems + Spark Lab + Compare Code under 2 · Practise", () => {
    const designGroup = NAV_GROUPS.find((g) => g.id === "design");
    expect(designGroup).toBeDefined();

    const items = designGroup!.items;
    expect(items.map((i) => i.label)).toEqual(["System Design", "Whiteboards", "Platform Choices"]);
    expect(items[0].href).toBe("/architecture");
    expect(items[2].href).toBe("/modern-stack");
    expect(items[2].pill?.text).toBe("Matrix");

    const practiseGroup = NAV_GROUPS.find((g) => g.id === "practise");
    expect(practiseGroup).toBeDefined();
    expect(practiseGroup!.items.map((i) => i.label)).toEqual(["Coding Problems", "Spark Lab", "Compare Code"]);
  });

  it("renders Sidebar with word-wrap enabled classes and resizer handle", () => {
    const { container } = render(<Sidebar />);
    const aside = container.querySelector("aside");
    expect(aside).not.toBeNull();

    const resizer = screen.getByRole("separator", { name: /resize nav bar width/i });
    expect(resizer).toBeDefined();
    expect(resizer.getAttribute("title")).toContain("Drag to resize nav bar width");

    const designLabel = screen.getByText("System Design");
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
