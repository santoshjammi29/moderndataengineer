import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const WB_DIR = path.join(process.cwd(), "assets", "whiteboards");
const CATALOG_PATH = path.join(process.cwd(), "src", "data", "whiteboards-learning-catalog.json");
const TOTAL_WB = fs.readdirSync(WB_DIR).filter((f) => f.endsWith(".webp")).length;
const CATALOG = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf-8")) as Array<{ id: string; diagramIds: string[] }>;
const PIPELINES_COUNT = CATALOG.find((c) => c.id === "pipelines-ingestion")?.diagramIds.length ?? 0;
const MODELING_COUNT = CATALOG.find((c) => c.id === "data-modeling")?.diagramIds.length ?? 0;

test.describe("Home Page Visual Hub & 1-Click Directory", () => {
  test("has zero nested interactive elements inside buttons on /", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.locator("#whiteboards-deck").waitFor({ state: "visible" });

    const nested = await page.evaluate(() => {
      const issues: Array<{ label: string; inner: string[] }> = [];
      for (const btn of document.querySelectorAll("button")) {
        const inner = btn.querySelectorAll("a, button, input, select, textarea");
        if (inner.length > 0) {
          issues.push({
            label: (btn.getAttribute("aria-label") || btn.textContent || "").trim().slice(0, 60),
            inner: Array.from(inner).map((el) => `${el.tagName}:${(el.textContent || "").trim().slice(0, 30)}`),
          });
        }
      }
      return issues;
    });

    expect(nested, `Found nested interactive elements inside <button>: ${JSON.stringify(nested)}`).toEqual([]);
  });

  test(`whiteboard deck filters, resets cleanly back to 8, expands to ${TOTAL_WB}, and uses distinct badge labels`, async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const deck = page.locator("#whiteboards-deck");
    await expect(deck).toBeVisible({ timeout: 20000 });

    // Initial state: 8 cards
    const cards = deck.locator("button[aria-label^='Preview ']");
    await expect(cards).toHaveCount(8);

    // Filter to Pipelines & Ingestion -> dynamic count, badges say "Pipelines" not ambiguous "Data"
    await deck.getByRole("tab", { name: /Pipelines & Ingestion/i }).click();
    await expect(cards).toHaveCount(PIPELINES_COUNT);
    const pipelineBadges = await deck.locator(".group span.rounded").allTextContents();
    expect(pipelineBadges.every((t) => t.trim() === "Pipelines")).toBe(true);

    // Filter to Modeling & Design -> dynamic count, badges say "Modeling"
    await deck.getByRole("tab", { name: /Modeling & Design/i }).click();
    await expect(cards).toHaveCount(MODELING_COUNT);
    const modelingBadges = await deck.locator(".group span.rounded").allTextContents();
    expect(modelingBadges.every((t) => t.trim() === "Modeling")).toBe(true);

    // Switching back to All TOTAL_WB cleanly returns to the collapsed 8 cards (no stale showAll=true mutation)
    await deck.getByRole("tab", { name: new RegExp(`^All\\s*${TOTAL_WB}`, "i") }).click();
    await expect(cards).toHaveCount(8);

    // Explicit Show All TOTAL_WB -> TOTAL_WB cards, then Collapse to 8 -> 8 cards
    await deck.getByRole("button", { name: new RegExp(`Show All ${TOTAL_WB} Here`, "i") }).click();
    await expect(cards).toHaveCount(TOTAL_WB);
    await deck.getByRole("button", { name: /Collapse to 8/i }).click();
    await expect(cards).toHaveCount(8);

    // Search filter works and Clear restores 8
    const searchInput = deck.getByLabel("Filter whiteboard diagrams");
    await searchInput.fill("delta lake");
    const matched = await cards.count();
    expect(matched).toBeGreaterThan(0);
    expect(matched).toBeLessThan(TOTAL_WB);
    await deck.getByRole("button", { name: /Clear diagram filter/i }).click();
    await expect(cards).toHaveCount(8);
  });

  test("in-page lightbox opens from card, spotlight, and pipeline stage; supports keyboard nav, scroll lock & Escape focus return", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // Open from first whiteboard card
    const firstCardBtn = page.locator("#whiteboards-deck button[aria-label^='Preview ']").first();
    await firstCardBtn.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");

    // Body scroll lock active
    const overflowWhileOpen = await page.evaluate(() => document.body.style.overflow);
    expect(overflowWhileOpen).toBe("hidden");

    // Capture initial title and navigate with ArrowRight
    const initialTitle = (await dialog.locator("h3").textContent())?.trim();
    await page.keyboard.press("ArrowRight");
    await expect(dialog.locator("h3")).not.toHaveText(initialTitle || "");

    // Escape closes modal, restores scroll, and returns focus to triggering card button
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    const overflowAfterClose = await page.evaluate(() => document.body.style.overflow);
    expect(overflowAfterClose).not.toBe("hidden");
    await expect(firstCardBtn).toBeFocused();

    // Featured Blueprint opens lightbox
    await page.getByRole("button", { name: /Open .* in lightbox/i }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("h3")).toContainText("Medallion");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Lakehouse stage Preview Diagram button opens lightbox
    await page.getByRole("button", { name: /Preview Diagram/i }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("directory matrix searches both curriculum subpages and utilities & resources", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const dir = page.locator("#all-pages-directory");
    await expect(dir).toBeVisible({ timeout: 20000 });

    // Balanced 6-card layout at desktop width (5 curriculum + 1 utilities & resources)
    await expect(dir.locator("h3")).toHaveCount(6);

    const filterInput = dir.getByLabel("Filter pages and subpages");
    await filterInput.fill("repositories");
    await expect(dir.getByRole("link", { name: /Repositories/i }).first()).toBeVisible();

    await filterInput.fill("spark lab");
    await expect(dir.getByRole("link", { name: /Spark Lab/i }).first()).toBeVisible();

    await dir.getByRole("button", { name: /Clear directory filter/i }).click();
    await expect(dir.locator("h3")).toHaveCount(6);
  });
});
