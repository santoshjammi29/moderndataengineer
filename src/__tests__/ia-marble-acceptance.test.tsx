import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";

let mockPathname = "/";
let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

import sitemap from "@/app/sitemap";
import nextConfig from "../../next.config";
import { PLATFORM_CONFIG } from "@/config/platform.config";
import {
  HOME_NAV_ITEM,
  UTILITY_NAV_ITEMS,
  RESOURCE_FOOTER_ITEMS,
  CURRICULUM_SECTIONS,
  NAV_GROUPS,
  MOBILE_MORE_GROUPS,
  MOBILE_BOTTOM_TABS,
  ALL_FLAT_PAGES_AND_SUBPAGES,
  SITEMAP_SECTIONS,
  DOMAIN_HUB_GROUPS,
  isMobileTabActive,
  resolveBreadcrumbContext,
} from "@/data/navigation-data";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { MobileHeader } from "@/components/layout/mobile-header";
import { AllPagesFooter } from "@/components/layout/all-pages-footer";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { HubSubnav } from "@/components/layout/hub-subnav";
import { TopicHubClient } from "@/components/topic-hub-client";
import { TopicHubsGrid } from "@/components/dashboard/topic-hubs-grid";
import { HomeDirectoryMatrix } from "@/components/dashboard/home-directory-matrix";
import { DashboardClient } from "@/app/dashboard-client";
import { CommandPalette } from "@/components/command-palette";
import { ThemedWebpImage } from "@/components/ui/themed-webp-image";
import { AiRagClient } from "@/app/ai-rag/ai-rag-client";
import { DataQualityClient } from "@/app/data-quality/data-quality-client";
import { PythonClient } from "@/app/python/python-client";

const REPO_ROOT = path.resolve(__dirname, "../..");

function normalizeRoutePath(href: string): string {
  const withoutHash = href.split("#")[0] || "/";
  const withoutQuery = withoutHash.split("?")[0] || "/";
  return withoutQuery || "/";
}

function hexToLuminance(hex: string): number {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function hexContrastRatio(hexA: string, hexB: string): number {
  const la = hexToLuminance(hexA);
  const lb = hexToLuminance(hexB);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), "utf-8");
}

describe("Black-Box Acceptance: Canonical 43-Route IA, Redirects & Registry", () => {
  it("covers all 43 sitemap.ts routes in ALL_FLAT_PAGES_AND_SUBPAGES with zero duplicate /labs", async () => {
    const entries = await sitemap();
    const sitemapPaths = entries.map((entry) => new URL(entry.url).pathname);

    expect(sitemapPaths).toHaveLength(43);

    const registeredPaths = new Set(
      ALL_FLAT_PAGES_AND_SUBPAGES.map((item) => normalizeRoutePath(item.href))
    );

    const missing = sitemapPaths.filter((p) => !registeredPaths.has(p));
    expect(missing).toEqual([]);

    const labsEntries = ALL_FLAT_PAGES_AND_SUBPAGES.filter(
      (item) => item.id === "labs" || normalizeRoutePath(item.href) === "/labs"
    );
    expect(labsEntries).toHaveLength(1);
    expect(labsEntries[0].category).toContain("Design");
    expect(RESOURCE_FOOTER_ITEMS.some((r) => r.href === "/labs" || r.id === "labs")).toBe(false);
  });

  it("enforces the 5 ordered curriculum pillars, clean utility/resource buckets, and zero 'practise' references", () => {
    expect(CURRICULUM_SECTIONS.map((s) => s.id)).toEqual([
      "learn",
      "platforms",
      "design",
      "operate",
      "interviews",
    ]);
    expect(CURRICULUM_SECTIONS.map((s) => s.order)).toEqual([1, 2, 3, 4, 5]);

    expect(UTILITY_NAV_ITEMS.map((i) => i.href).sort()).toEqual(["/search-topics", "/studio"]);
    expect(RESOURCE_FOOTER_ITEMS.map((i) => i.href).sort()).toEqual(["/repositories", "/security"]);
    expect(HOME_NAV_ITEM.href).toBe("/");

    expect(NAV_GROUPS.length).toBeGreaterThanOrEqual(7);
    expect(SITEMAP_SECTIONS.map((s) => s.id)).toEqual([
      "learn",
      "platforms",
      "design",
      "operate",
      "interviews",
    ]);

    const navSource = readRepoFile("src/data/navigation-data.ts");
    const mobileNavSource = readRepoFile("src/components/layout/mobile-nav.tsx");
    expect(navSource).not.toMatch(/["']practise["']/);
    expect(mobileNavSource).not.toMatch(/["']practise["']/);
    expect(MOBILE_MORE_GROUPS.every(Boolean)).toBe(true);
    expect(MOBILE_BOTTOM_TABS.map((t) => t.id)).toEqual(["home", "learn", "practice", "interviews"]);
  });

  it("defines 5 clean DOMAIN_HUB_GROUPS clusters totaling 27 hubs and strictly excludes /security", () => {
    expect(DOMAIN_HUB_GROUPS).toHaveLength(5);
    expect(DOMAIN_HUB_GROUPS.map((g) => g.id)).toEqual([
      "cloud-lakehouse-platforms",
      "sql-python-modeling-formats",
      "compute-pipelines-bi-ai",
      "architecture-domain-solutions",
      "governance-ops",
    ]);

    const allDomainHrefs = DOMAIN_HUB_GROUPS.flatMap((g) => g.items.map((item) => item.href));
    expect(allDomainHrefs).toHaveLength(27);
    expect(allDomainHrefs).not.toContain("/security");
    expect(allDomainHrefs).toEqual(
      expect.arrayContaining([
        "/azure-sql",
        "/architecture",
        "/modern-stack",
        "/governance",
        "/system-design",
        "/ai-rag",
        "/data-quality",
        "/powerbi",
        "/banking",
        "/spark-engine",
      ])
    );

    const byId = Object.fromEntries(DOMAIN_HUB_GROUPS.map((g) => [g.id, g.items.map((i) => i.href)]));
    // Cloud platforms separated from SQL/Python/modeling/table formats
    expect(byId["cloud-lakehouse-platforms"]).toEqual([
      "/databricks",
      "/fabric",
      "/snowflake",
      "/azure",
      "/azure-sql",
    ]);
    expect(byId["sql-python-modeling-formats"]).toEqual([
      "/sql",
      "/python",
      "/table-formats",
      "/data-modeling",
    ]);
    // Power BI & Spark sit in compute-pipelines-bi-ai (NOT design/architecture)
    expect(byId["compute-pipelines-bi-ai"]).toEqual([
      "/spark-engine",
      "/streaming",
      "/dbt",
      "/airflow",
      "/powerbi",
      "/ai-rag",
    ]);
    // Banking Risk & ALM sits in architecture-domain-solutions (NOT governance-ops)
    expect(byId["architecture-domain-solutions"]).toEqual([
      "/architecture",
      "/system-design",
      "/modern-stack",
      "/banking",
      "/interview",
    ]);
    expect(byId["governance-ops"]).not.toContain("/banking");

    // Verify CURRICULUM_SECTIONS matches R2 regrouping
    const platformsSection = CURRICULUM_SECTIONS.find((s) => s.id === "platforms")!;
    const designSection = CURRICULUM_SECTIONS.find((s) => s.id === "design")!;
    const operateSection = CURRICULUM_SECTIONS.find((s) => s.id === "operate")!;

    const powerbiItem = platformsSection.items.find((i) => i.id === "powerbi");
    expect(powerbiItem?.subGroup).toBe("Analytics, BI & AI");
    expect(designSection.items.some((i) => i.id === "powerbi" || i.href === "/powerbi")).toBe(false);

    const bankingItem = designSection.items.find((i) => i.id === "banking");
    expect(bankingItem?.subGroup).toBe("Architecture & Domain Solutions");
    expect(operateSection.items.some((i) => i.id === "banking" || i.href === "/banking")).toBe(false);

    const sparkItem = platformsSection.items.find((i) => i.id === "spark-lab");
    expect(sparkItem?.subGroup).toBe("Compute, Streaming & Pipelines");

    const cloudPlatformItems = platformsSection.items
      .filter((i) => i.subGroup === "Cloud Platforms")
      .map((i) => i.href);
    expect(cloudPlatformItems).toEqual(["/databricks", "/fabric", "/snowflake", "/azure", "/azure-sql"]);

    const langFormatItems = platformsSection.items
      .filter((i) => i.subGroup === "SQL, Python, Modeling & Formats")
      .map((i) => i.href);
    expect(langFormatItems).toEqual(["/sql", "/python", "/table-formats", "/data-modeling"]);
  });

  it("resolves every canonical non-home route in resolveBreadcrumbContext and keeps mobile bottom tabs mutually exclusive", async () => {
    const entries = await sitemap();
    const sitemapPaths = entries.map((entry) => new URL(entry.url).pathname);

    for (const route of sitemapPaths) {
      if (route === "/") {
        expect(resolveBreadcrumbContext("/", new URLSearchParams())).toEqual({});
      } else {
        const ctx = resolveBreadcrumbContext(route, new URLSearchParams());
        expect(ctx.page, `Missing breadcrumb page resolution for ${route}`).toBeDefined();
        expect(ctx.section, `Missing breadcrumb section resolution for ${route}`).toBeDefined();
      }

      const activeTabs = MOBILE_BOTTOM_TABS.filter((tab) =>
        isMobileTabActive(tab.id, route, new URLSearchParams())
      );
      expect(
        activeTabs.length,
        `Route ${route} matched ${activeTabs.length} mobile bottom tabs`
      ).toBeLessThanOrEqual(1);
    }

    expect(isMobileTabActive("practice", "/code-practice/databricks", new URLSearchParams())).toBe(true);
    expect(isMobileTabActive("practice", "/labs", new URLSearchParams())).toBe(true);
    expect(isMobileTabActive("interviews", "/qa-prep", new URLSearchParams())).toBe(true);
  });

  it("preserves PLATFORM_CONFIG legacy exports and adds 5-pillar + workspace metadata", () => {
    expect(PLATFORM_CONFIG.hubs.qaPrep.path).toBe("/qa-prep");
    expect(PLATFORM_CONFIG.hubs.concepts.path).toBe("/concepts");
    expect(PLATFORM_CONFIG.hubs.architecture.path).toBe("/architecture");
    expect(PLATFORM_CONFIG.hubs.guidedLearning.path).toBe("/guided-learning");
    expect(PLATFORM_CONFIG.hubs.sparkEngine.path).toBe("/spark-engine");
    expect(PLATFORM_CONFIG.hubs.cheatSheet.path).toBe("/cheat-sheet");
    expect(PLATFORM_CONFIG.difficultySpecs.ARCHITECT.label).toBe("Architect");
    expect(PLATFORM_CONFIG.pillars.map((p) => p.id)).toEqual([
      "learn",
      "platforms",
      "design",
      "operate",
      "interviews",
      "workspace",
    ]);
  });

  it("does not redirect /system-design and resolves spark-engine/catalyst & spark-visualizer in 1 hop", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];

    const systemDesignRedirect = redirects.find((r) => r.source === "/system-design");
    expect(systemDesignRedirect).toBeUndefined();

    for (const source of ["/spark-engine/catalyst", "/spark-visualizer", "/spark-catalyst", "/visualizer"]) {
      const rule = redirects.find((r) => r.source === source);
      expect(rule, `Missing redirect rule for ${source}`).toBeDefined();
      expect(rule?.destination).toBe("/spark-engine?tab=catalyst");
    }

    const catalystPage = readRepoFile("src/app/spark-engine/catalyst/page.tsx");
    const visualizerPage = readRepoFile("src/app/spark-visualizer/page.tsx");
    expect(catalystPage).toContain('redirect("/spark-engine?tab=catalyst")');
    expect(visualizerPage).toContain('redirect("/spark-engine?tab=catalyst")');
  });
});

describe("Black-Box Acceptance: Grouped Navigation Chrome & Accessibility", () => {
  beforeEach(() => {
    mockPathname = "/";
    mockSearchParams = new URLSearchParams();
  });

  afterEach(() => {
    cleanup();
  });

  it("Sidebar renders all 5 pillars, sub-group clusters, and aria-current='page' on active route", () => {
    mockPathname = "/databricks";
    render(<Sidebar />);

    for (const section of CURRICULUM_SECTIONS) {
      expect(screen.getByText(section.title)).toBeInTheDocument();
    }

    expect(screen.getByRole("button", { name: /Cloud Platforms/i })).toHaveAttribute(
      "aria-expanded",
      "true"
    );

    const activeLink = screen
      .getAllByRole("link")
      .find((el) => el.getAttribute("href") === "/databricks");
    expect(activeLink).toBeDefined();
    expect(activeLink).toHaveAttribute("aria-current", "page");
  });

  it("MobileNav activates Practice on /code-practice/databricks and highlights More on /databricks", () => {
    mockPathname = "/code-practice/databricks";
    const { rerender } = render(<MobileNav />);

    const practiceLink = screen.getByRole("link", { name: /^Practice$/i });
    expect(practiceLink).toHaveAttribute("aria-current", "page");

    mockPathname = "/databricks";
    rerender(<MobileNav />);

    const linksWithCurrent = screen
      .getAllByRole("link")
      .filter((el) => el.getAttribute("aria-current") === "page");
    // Compact bar should not mark Home/Learn/Practice/Interviews active when on /databricks
    expect(linksWithCurrent.some((el) => el.textContent === "Practice")).toBe(false);
    expect(linksWithCurrent.some((el) => el.textContent === "Learn")).toBe(false);

    const moreButton = screen.getByRole("button", { name: "More — Open all sections drawer" });
    expect(moreButton.className).toContain("text-blue-700");
  });

  it("MobileHeader drawer renders grouped clusters and aria-current='page' for active routes", () => {
    mockPathname = "/system-design";
    render(<MobileHeader />);

    fireEvent.click(screen.getByRole("button", { name: /Open navigation menu/i }));
    const drawer = screen.getByRole("dialog", { name: /Study Navigation Drawer/i });

    expect(within(drawer).getByText("3 · Design & Practice")).toBeInTheDocument();
    const systemDesignLink = within(drawer).getByRole("link", { name: /System Design Hub/i });
    expect(systemDesignLink).toHaveAttribute("aria-current", "page");
  });

  it("AllPagesFooter directly links every one of the 43 canonical sitemap.ts routes including /code-practice/databricks", async () => {
    const entries = await sitemap();
    const sitemapPaths = entries.map((entry) => new URL(entry.url).pathname);

    render(<AllPagesFooter />);
    const footer = screen.getByRole("contentinfo", { name: /Platform Sitemap and Resource Footer/i });
    const footerHrefs = new Set(
      within(footer)
        .getAllByRole("link")
        .map((link) => normalizeRoutePath(link.getAttribute("href") || ""))
    );

    const missingInFooter = sitemapPaths.filter((p) => !footerHrefs.has(p));
    expect(missingInFooter).toEqual([]);
    expect(footerHrefs.has("/code-practice/databricks")).toBe(true);
    expect(footerHrefs.has("/system-design")).toBe(true);
  });

  it.each([
    { path: "/databricks", expectedSection: "Platforms", expectedPage: "Databricks" },
    { path: "/system-design", expectedSection: "Design", expectedPage: "System Design Hub" },
    { path: "/code-practice/databricks", expectedSection: "Design", expectedPage: "Databricks Coding Hub" },
    { path: "/security", expectedSection: undefined, expectedPage: "Security & Disclosure" },
  ])("Breadcrumbs resolves $path accurately with aria-current='page'", ({ path: routePath, expectedSection, expectedPage }) => {
    mockPathname = routePath;
    render(<Breadcrumbs />);

    const nav = screen.getByRole("navigation", { name: /Breadcrumb/i });
    if (expectedSection) {
      expect(within(nav).getByText(expectedSection)).toBeInTheDocument();
    }
    const currentLeaf = within(nav).getByText(expectedPage).closest("[aria-current='page']");
    expect(currentLeaf).not.toBeNull();
  });

  it("HubSubnav applies .mineral-well, bg-blue-700 (not bg-blue-600), and aria-current='page'", () => {
    mockPathname = "/architecture";
    mockSearchParams = new URLSearchParams("tab=distributed");

    const { container } = render(
      <HubSubnav
        hubTitle="Architecture"
        items={[
          { label: "Scenarios", href: "/architecture?tab=scenarios" },
          { label: "Distributed Systems", href: "/architecture?tab=distributed" },
        ]}
      />
    );

    const nav = container.querySelector("nav");
    expect(nav?.className).toContain("mineral-well");

    const activeLink = screen.getByRole("link", { name: /Distributed Systems/i });
    expect(activeLink).toHaveAttribute("aria-current", "page");
    expect(activeLink.className).toContain("bg-blue-700");
    expect(activeLink.className).not.toContain("bg-blue-600");
  });
});

describe("Black-Box Acceptance: Marble & Stone CSS, 4-Theme Safety & Shell Chrome", () => {
  it("declares marble & mineral tokens across all 4 themes and disables .marble-canvas in .e-ink, print, and forced-colors", () => {
    const css = readRepoFile("src/app/globals.css");

    const requiredTokens = [
      "--marble-base",
      "--marble-vein-primary",
      "--marble-vein-secondary",
      "--mineral-glass-bg",
      "--mineral-glass-raised",
      "--mineral-glass-blur",
      "--mineral-border",
      "--mineral-specular",
      "--mineral-shadow",
      "--mineral-ring",
    ];
    for (const token of requiredTokens) {
      expect(css, `Missing token ${token}`).toContain(token);
      // Should be declared for dark, light, grey, and e-ink
      const occurrences = css.match(new RegExp(`${token}:`, "g")) || [];
      expect(occurrences.length, `Token ${token} should appear across all 4 theme blocks`).toBeGreaterThanOrEqual(4);
    }

    for (const className of [".marble-canvas", ".mineral-surface", ".mineral-card", ".mineral-well", ".mineral-nav"]) {
      expect(css).toContain(className);
    }

    // Pre-hydration canvas alignment
    expect(css).toContain("--marble-base: var(--background);");
    expect(css).toContain("#0A0A0B");
    expect(css).toContain("#F0EEEB");
    expect(css).toContain("#18191c");
    expect(css).toContain("#f7f6f2");

    // Disabled in .e-ink, @media (forced-colors: active), and @media print
    expect(css).toMatch(/\.e-ink \.marble-canvas[\s\S]*?display:\s*none\s*!important/);
    expect(css).toMatch(/@media \(forced-colors:\s*active\)[\s\S]*?\.marble-canvas[\s\S]*?display:\s*none\s*!important/);
    expect(css).toMatch(/@media print[\s\S]*?\.marble-canvas[\s\S]*?display:\s*none\s*!important/);
    expect(css).toContain("@supports not (backdrop-filter: blur(1px))");
  });

  it("protects e-ink:text-white & HubSubnav active contrast and keeps dark/grey --accent WCAG AA >= 4.5:1", () => {
    const css = readRepoFile("src/app/globals.css");

    // 1. .e-ink .text-white must not override explicit e-ink:text-* utilities
    expect(css).not.toMatch(/\.e-ink\s+\.text-white\s*\{/);

    // 2. .e-ink .hub-subnav-item-active span must not force white text on #eeebe3 pill
    const hubSpanMatch = css.match(/\.e-ink\s+\.hub-subnav-item-active\s+span\s*\{[^}]*\}/);
    if (hubSpanMatch) {
      expect(hubSpanMatch[0]).not.toMatch(/color:\s*#fff(?:fff)?\s*!important/i);
    }

    // 3. --accent vs --accent-foreground in .dark and .grey blocks must satisfy >= 4.5:1
    const darkBlock = css.match(/:root,\s*\.dark,\s*html\.dark\s*\{[\s\S]*?--shadow-glow:[^}]+\}/)?.[0] || "";
    const greyBlock = css.match(/\.grey,\s*html\.grey\s*\{[\s\S]*?--shadow-glow:[^}]+\}/)?.[0] || "";

    for (const [label, block] of [
      ["dark", darkBlock],
      ["grey", greyBlock],
    ] as const) {
      const accent = block.match(/--accent:\s*(#[0-9a-fA-F]{3,6})\s*;/)?.[1];
      const accentFg = block.match(/--accent-foreground:\s*(#[0-9a-fA-F]{3,6})\s*;/)?.[1];
      expect(accent, `Missing --accent hex in ${label}`).toBeTruthy();
      expect(accentFg, `Missing --accent-foreground hex in ${label}`).toBeTruthy();
      const ratio = hexContrastRatio(accent!, accentFg!);
      expect(ratio, `${label} --accent (${accent}) on --accent-foreground (${accentFg}) ratio=${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("layout.tsx uses .marble-canvas and removes .aurora-bg; scroll chrome avoids purple gradients & transition-all", () => {
    const layoutSource = readRepoFile("src/app/layout.tsx");
    expect(layoutSource).toContain('className="marble-canvas"');
    expect(layoutSource).not.toContain("aurora-bg");
    expect(layoutSource).not.toContain("aurora-orb");

    const scrollProgressSource = readRepoFile("src/components/layout/scroll-progress-bar.tsx");
    expect(scrollProgressSource).not.toContain("from-violet-500");
    expect(scrollProgressSource).not.toContain("via-indigo-500");
    expect(scrollProgressSource).not.toContain("to-cyan-400");
    expect(scrollProgressSource).toContain("var(--accent)");

    const backToTopSource = readRepoFile("src/components/layout/scroll-back-to-top.tsx");
    expect(backToTopSource).toContain("mineral-surface");
    expect(backToTopSource).not.toContain("transition-all");
  });
});

describe("Black-Box Acceptance: Grouped Domain Hubs & Homepage Directory", () => {
  beforeEach(() => {
    mockPathname = "/databricks";
    mockSearchParams = new URLSearchParams();
  });

  afterEach(() => {
    cleanup();
  });

  it("TopicHubClient renders grouped domain switcher from DOMAIN_HUB_GROUPS and excludes /security", () => {
    render(
      <TopicHubClient
        slug="databricks"
        badgeLabel="Databricks"
        badgeClass="bg-indigo-700 text-white"
        stackLabel="Unity Catalog · Photon"
        title="Databricks Lakehouse"
        subtitle="Lakehouse platform hub"
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook"
        githubLabel="Open Repo"
        secondaryHref="/spark-engine"
        secondaryLabel="Spark Lab"
        kpis={[{ label: "Concepts", value: "10" }]}
        pillarsHeading="Core Pillars"
        pillars={[{ title: "Unity Catalog", detail: "Governance" }]}
        whiteboards={[]}
        conceptsHeading="Concepts"
        items={[
          {
            id: "uc-1",
            term: "Unity Catalog",
            category: "Governance",
            difficulty: "MEDIUM",
            definition: "Unified governance layer.",
          },
        ]}
      />
    );

    const links = screen.getAllByRole("link");
    const hrefs = links.map((l) => l.getAttribute("href"));
    expect(hrefs).not.toContain("/security");

    // Cluster titles or shortTitles from DOMAIN_HUB_GROUPS appear in the grouped switcher
    expect(screen.getByText(/Cloud Platforms/i)).toBeInTheDocument();
    expect(screen.getByText(/SQL, Code & Formats/i)).toBeInTheDocument();
    expect(screen.getByText(/Compute, BI & AI/i)).toBeInTheDocument();
    expect(screen.getByText(/Architecture & Domains/i)).toBeInTheDocument();
    expect(screen.getByText(/Ops & Governance/i)).toBeInTheDocument();

    const activeHubLink = links.find(
      (l) => l.getAttribute("href") === "/databricks" && l.getAttribute("aria-current") === "page"
    );
    expect(activeHubLink).toBeDefined();
  });

  it("TopicHubsGrid renders the 5 technical domain clusters (27 hubs) and strictly excludes /security", () => {
    mockPathname = "/";
    render(<TopicHubsGrid />);

    for (const group of DOMAIN_HUB_GROUPS) {
      expect(screen.getByText(group.title)).toBeInTheDocument();
    }

    const hrefs = screen.getAllByRole("link").map((l) => l.getAttribute("href"));
    expect(hrefs).not.toContain("/security");
    expect(hrefs).toContain("/labs");
    expect(hrefs).toContain("/azure-sql");
    expect(hrefs).toContain("/architecture");
    expect(hrefs).toContain("/modern-stack");
  });

  it("HomeDirectoryMatrix exposes all 43 canonical sitemap.ts routes with strictly 6 h3 pillars and zero duplicate /labs", async () => {
    mockPathname = "/";
    const entries = await sitemap();
    const sitemapPaths = entries.map((entry) => new URL(entry.url).pathname);

    const { container } = render(<HomeDirectoryMatrix />);
    expect(container.querySelectorAll("h3")).toHaveLength(6);

    const links = screen.getAllByRole("link");
    const hrefs = links.map((l) => normalizeRoutePath(l.getAttribute("href") || ""));

    const labsLinks = hrefs.filter((h) => h === "/labs");
    expect(labsLinks).toHaveLength(1);

    const uniqueHrefs = new Set(hrefs);
    const missingFromMatrix = sitemapPaths.filter((p) => p !== "/" && !uniqueHrefs.has(p));
    expect(missingFromMatrix).toEqual([]);
  });

  it("DashboardClient simplifies home browse sections via #workspace-directory tabs, removes floating search pill, and deletes dead legacy dashboard files", () => {
    mockPathname = "/";
    const { container } = render(<DashboardClient />);

    // Unified workspace directory container replaces stacked VISUAL_LABS + separate TopicHubsGrid/Matrix
    const workspaceDir = container.querySelector("#workspace-directory");
    expect(workspaceDir).not.toBeNull();

    const directoryTab = screen.getByRole("tab", { name: /5 Pillars Directory/i });
    const clustersTab = screen.getByRole("tab", { name: /5 Domain Clusters \(27 Hubs\)/i });
    expect(directoryTab).toHaveAttribute("aria-selected", "true");
    expect(clustersTab).toHaveAttribute("aria-selected", "false");

    // Default panel is #all-pages-directory with strictly 6 <h3> pillars
    const dirSection = container.querySelector("#all-pages-directory");
    expect(dirSection).not.toBeNull();
    expect(dirSection!.querySelectorAll("h3")).toHaveLength(6);

    // Switching tab reveals the 5 Domain Clusters without extra vertical stacking
    fireEvent.click(clustersTab);
    expect(clustersTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Cloud & Lakehouse Platforms")).toBeInTheDocument();
    expect(screen.getByText("Operations, Quality & Governance")).toBeInTheDocument();

    // CommandPalette renders nothing (no overlapping fixed bottom-right pill) when closed
    const { container: cmdContainer } = render(<CommandPalette />);
    expect(cmdContainer.innerHTML).toBe("");

    // Legacy dead browse components removed
    for (const deadFile of [
      "src/components/dashboard/topic-capsules.tsx",
      "src/components/dashboard/home-whiteboards-showcase.tsx",
      "src/components/dashboard/content-structure-matrix.tsx",
      "src/components/dashboard/sequential-navigation.tsx",
    ]) {
      expect(fs.existsSync(path.join(REPO_ROOT, deadFile)), `${deadFile} should be deleted`).toBe(false);
    }
  });

  it("fabric/page.tsx sets slug='fabric' and standalone hubs render grouped domain switcher, mastery/print controls, and exclude /security", () => {
    const fabricPage = readRepoFile("src/app/fabric/page.tsx");
    expect(fabricPage).toContain('slug="fabric"');

    const originalPrintDescriptor = Object.getOwnPropertyDescriptor(window, "print");
    const printSpy = vi.fn();
    Object.defineProperty(window, "print", {
      value: printSpy,
      configurable: true,
      writable: true,
    });

    try {
      // 1. /ai-rag
      mockPathname = "/ai-rag";
      const { unmount: unmountAi } = render(
        <AiRagClient
          items={[
            {
              id: "rag-1",
              term: "Hybrid RRF",
              category: "Retrieval",
              difficulty: "L2",
              definition: "Combines BM25 and dense vectors.",
            },
          ]}
        />
      );
      const aiSwitcher = screen.getByRole("navigation", { name: /Domain Hub Switcher/i });
      expect(within(aiSwitcher).getByText("Cloud Platforms")).toBeInTheDocument();
      expect(within(aiSwitcher).getByText("SQL, Code & Formats")).toBeInTheDocument();
      expect(within(aiSwitcher).getByText("Compute, BI & AI")).toBeInTheDocument();
      expect(within(aiSwitcher).getByText("Architecture & Domains")).toBeInTheDocument();
      expect(within(aiSwitcher).getByText("Ops & Governance")).toBeInTheDocument();
      expect(within(aiSwitcher).queryByRole("link", { name: /Security/i })).toBeNull();
      expect(
        within(aiSwitcher).getByRole("link", { name: /AI & RAG/i })
      ).toHaveAttribute("aria-current", "page");
      fireEvent.click(screen.getByRole("button", { name: /Print/i }));
      expect(printSpy).toHaveBeenCalledTimes(1);
      unmountAi();

      // 2. /data-quality
      mockPathname = "/data-quality";
      const { unmount: unmountDq } = render(
        <DataQualityClient
          items={[
            {
              id: "dq-1",
              term: "Write-Audit-Publish",
              category: "Contracts",
              difficulty: "L2",
              definition: "Stage, audit, then publish atomically.",
            },
          ]}
        />
      );
      const dqSwitcher = screen.getByRole("navigation", { name: /Domain Hub Switcher/i });
      expect(within(dqSwitcher).queryByRole("link", { name: /Security/i })).toBeNull();
      expect(
        within(dqSwitcher).getByRole("link", { name: /Data Quality/i })
      ).toHaveAttribute("aria-current", "page");
      fireEvent.click(screen.getByRole("button", { name: /Print/i }));
      expect(printSpy).toHaveBeenCalledTimes(2);
      unmountDq();

      // 3. /python
      mockPathname = "/python";
      const { unmount: unmountPy } = render(
        <PythonClient
          drills={[
            {
              id: "py-1",
              title: "Zero-Copy Arrow Batch",
              level: "intermediate",
              category: "Arrow",
              description: "Avoid pandas copy overhead.",
            },
          ]}
        />
      );
      const pySwitcher = screen.getByRole("navigation", { name: /Domain Hub Switcher/i });
      expect(within(pySwitcher).queryByRole("link", { name: /Security/i })).toBeNull();
      expect(
        within(pySwitcher).getByRole("link", { name: /Python/i })
      ).toHaveAttribute("aria-current", "page");
      fireEvent.click(screen.getByRole("button", { name: /Print/i }));
      expect(printSpy).toHaveBeenCalledTimes(3);
      unmountPy();
    } finally {
      if (originalPrintDescriptor) {
        Object.defineProperty(window, "print", originalPrintDescriptor);
      } else {
        delete (window as unknown as { print?: unknown }).print;
      }
    }
  });
});

describe("Gate 2 Regression Guards: Mineral vs E-Ink Contrast, ThemedWebpImage Fallback & Component Standards", () => {
  afterEach(() => {
    cleanup();
  });

  it("never combines mineral-card/mineral-well/mineral-surface unconditionally with e-ink:text-white or e-ink:bg-[#111111] in any literal", () => {
    const walkTsx = (dir: string): string[] => {
      const results: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results.push(...walkTsx(full));
        } else if (entry.isFile() && full.endsWith(".tsx")) {
          results.push(full);
        }
      }
      return results;
    };

    const files = [
      ...walkTsx(path.join(REPO_ROOT, "src/app")),
      ...walkTsx(path.join(REPO_ROOT, "src/components")),
    ];

    const violations: Array<{ file: string; snippet: string }> = [];
    for (const file of files) {
      const src = fs.readFileSync(file, "utf-8");
      const literals = src.match(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g) || [];
      for (const lit of literals) {
        if (
          /\bmineral-(?:card|well|surface)\b/.test(lit) &&
          /\be-ink:(?:!?text-white|!?bg-\[#111111\])/.test(lit)
        ) {
          violations.push({
            file: path.relative(REPO_ROOT, file),
            snippet: lit.slice(0, 120),
          });
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("ThemedWebpImage handles dark->light and light->dark dual onError fallbacks and resets when src changes", () => {
    const { rerender } = render(
      <ThemedWebpImage
        src="/whiteboards/adf_infra_networking_security.webp"
        alt="ADF Infrastructure, Networking & Zero-Trust Security"
        theme="dark"
      />
    );

    const imgDark = screen.getByRole("img", {
      name: "ADF Infrastructure, Networking & Zero-Trust Security",
    }) as HTMLImageElement;
    expect(imgDark.src).toContain("/dark/");

    // First failure on darkRawUrl falls back to lightRawUrl
    fireEvent.error(imgDark);
    const imgFallbackLight = screen.getByRole("img", {
      name: "ADF Infrastructure, Networking & Zero-Trust Security",
    }) as HTMLImageElement;
    expect(imgFallbackLight.src).not.toContain("/dark/");

    // Second failure on lightRawUrl switches to clean GitHub fallback card
    fireEvent.error(imgFallbackLight);
    expect(
      screen.queryByRole("img", {
        name: "ADF Infrastructure, Networking & Zero-Trust Security",
      })
    ).toBeNull();
    expect(screen.getByText("View .webp on GitHub")).toBeInTheDocument();

    // Changing src resets failure state
    rerender(
      <ThemedWebpImage
        src="/whiteboards/databricks_medallion_pipeline.webp"
        alt="Databricks Medallion Pipeline"
        theme="light"
      />
    );
    const imgLight = screen.getByRole("img", {
      name: "Databricks Medallion Pipeline",
    }) as HTMLImageElement;
    expect(imgLight.src).not.toContain("/dark/");

    // Light failure falls back to darkRawUrl, then dual failure renders fallback card
    fireEvent.error(imgLight);
    const imgFallbackDark = screen.getByRole("img", {
      name: "Databricks Medallion Pipeline",
    }) as HTMLImageElement;
    expect(imgFallbackDark.src).toContain("/dark/");

    fireEvent.error(imgFallbackDark);
    expect(screen.queryByRole("img", { name: "Databricks Medallion Pipeline" })).toBeNull();
    expect(screen.getByText("View .webp on GitHub")).toBeInTheDocument();
  });

  it("enforces WCAG 700-shade pills, zero scrollbar-none, and >= text-base h2 in cheatsheet and SDLC components", () => {
    const guardedFiles = [
      "src/components/cheatsheet/category-bar.tsx",
      "src/components/cheatsheet/databricks-cheatsheet-view.tsx",
      "src/components/dataops/sdlc-lifecycle-hub.tsx",
    ];

    for (const relPath of guardedFiles) {
      const content = readRepoFile(relPath);
      expect(content, `${relPath} should not contain scrollbar-none`).not.toContain("scrollbar-none");
      // Never pair solid bg-blue-600 with text-white
      const literals = content.match(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g) || [];
      for (const lit of literals) {
        if (/\bbg-blue-600(?![/\w-])/.test(lit) && /\btext-white\b/.test(lit)) {
          throw new Error(`${relPath} pairs bg-blue-600 with text-white in ${lit}`);
        }
      }
    }

    const sdlcSource = readRepoFile("src/components/dataops/sdlc-lifecycle-hub.tsx");
    const h2Matches = sdlcSource.match(/<h2\b[^>]*>/g) || [];
    expect(h2Matches.length).toBeGreaterThanOrEqual(1);
    for (const h2Tag of h2Matches) {
      expect(h2Tag).toMatch(/\btext-(?:base|lg|xl|2xl|3xl)\b/);
      expect(h2Tag).not.toMatch(/\btext-(?:xs|sm)\b/);
    }
  });
});
