import { expect, test } from "@playwright/test";
import { academyPages } from "../src/academy/graph";

test("academy routes render and preserve existing query aliases", async ({ request }) => {
  for (const { path } of academyPages()) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
  expect((await request.get("/learn/unknown-section")).status()).toBe(404);
  const oldLearn = await request.get("/learn?topic=spark", { maxRedirects: 0 });
  expect(oldLearn.headers().location).toBe("/guided-learning?topic=spark");
  const oldPractice = await request.get("/practice?db=python", { maxRedirects: 0 });
  expect(oldPractice.headers().location).toBe("/code-practice?db=python");
});

test("learner submits evidence and gets the next prerequisite-ready lesson", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "Modern Data Engineer", exact: true })).toBeVisible();
  await main.getByRole("link", { name: "Reproduce a local data run" }).click();
  await main.getByRole("button", { name: "Mark studied" }).click();
  await main.getByRole("radio", { name: "Both runs logged success." }).check();
  await main.getByRole("button", { name: "Check answer" }).click();
  await expect(main.getByRole("status")).toContainText("Revision required.");
  await main.getByRole("radio", { name: "The generated files are identical across fresh runs." }).check();
  await main.getByRole("button", { name: "Check answer" }).click();
  await expect(main.getByRole("status")).toContainText("Passed.");
  await page.reload();
  await expect(main.getByRole("button", { name: "Studied" })).toBeDisabled();
  await expect(main.getByRole("status")).toContainText("Last check passed.");
  await page.goto("/learn/my-plan");
  await expect(main.getByRole("link", { name: "Validate and reconcile transaction records" })).toBeVisible();

  await page.goto("/assess/diagnostic");
  await main.getByRole("radio", { name: "Senior data engineer" }).check();
  await main.getByRole("button", { name: "Update my plan" }).click();
  await main.getByRole("link", { name: "Open my learning plan" }).click();
  await expect(main.getByRole("link", { name: "Diagnose Spark shuffle and memory pressure" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Compare distributed batch transformations" })).toBeVisible();
});

test("server search resolves a canonical module and a downloadable project source", async ({ request }) => {
  const response = await request.get("/api/search?q=Spark%20OOM&limit=10");
  expect(response.status()).toBe(200);
  const { items } = await response.json();
  const found = items.find((item: { id: string }) => item.id === "module:shuffle-memory-diagnostics");
  expect(items[0]?.id).toBe(found?.id);
  expect(new Set(items.map((item: { title: string }) => item.title)).size).toBe(items.length);
  expect(found?.href).toBe("/learn/spark/shuffle-memory-diagnostics");
  const preview = await request.get("/api/search/item?id=module%3Ashuffle-memory-diagnostics");
  expect((await preview.json()).href).toBe(found.href);
  const source = await request.get("/academy-project/banking.py");
  expect(source.status()).toBe(200);
  expect(await source.text()).toContain("def load_database");
});

test("academy content fits a narrow viewport and supports keyboard choices", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/assess/diagnostic");
  const main = page.getByRole("main");
  const first = main.getByRole("radio", { name: "Complete beginner" });
  await first.focus();
  await page.keyboard.press("Space");
  await expect(first).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(main.getByRole("radio", { name: "Python or SQL developer" })).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("banking acceptance persists and the incident solution requires disclosure", async ({ page }) => {
  await page.goto("/build/project/versions/v02");
  const main = page.getByRole("main");
  await main.getByRole("button", { name: "Record completed acceptance checks" }).click();
  await page.reload();
  await expect(main.getByRole("button", { name: "Marked as applied" })).toBeDisabled();
  await main.getByRole("link", { name: "Investigate a failed snapshot publication" }).click();
  const cause = main.getByText(/account key is missing/i);
  await expect(cause).toBeHidden();
  await main.getByText("Reveal analysis and recovery steps").click();
  await expect(cause).toBeVisible();
  await page.goto("/learn/my-plan");
  await expect(main.getByRole("link", { name: "1 banking milestone applied" })).toBeVisible();
});

test("banking capstone exposes source, evidence, and managed-platform context", async ({ page, request }) => {
  await page.goto("/build/project/versions/v18");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "V18 · Principal architect capstone" })).toBeVisible();
  await expect(main.getByText(/Warm standby alone meets/)).toBeVisible();
  await expect(main.getByRole("link", { name: "Defend a recoverable platform design" })).toBeVisible();
  const download = main.getByRole("link", { name: "Download banking_labs.py" });
  const href = await download.getAttribute("href");
  const source = await request.get(href!);
  expect(source.ok()).toBeTruthy();
  expect(await source.text()).toContain("def capstone()");
  await page.goto("/build/project/versions/v10");
  await expect(main.getByText(/Use Java 17/)).toBeVisible();
  await expect(main.getByText(/The lab does not run Kafka/)).toBeVisible();
});
