import { describe, expect, it } from "vitest";
import { modules } from "@/academy/content";
import { academyPages, orderModules, validateAcademy } from "@/academy/graph";
import { applyEvidence, passedModule, readProgress } from "@/academy/progress";
import { GET as getSitemap } from "@/app/sitemap.xml/route";
import concepts from "@/data/json/data_concepts.json";

describe("academy content", () => {
  it("validates references and orders all prerequisites ahead of their dependents", () => {
    validateAcademy(new Set(concepts.map(({ id }) => id)));
    const order = orderModules([...modules].reverse());
    for (const [index, module] of order.entries()) {
      expect(module.requires.every((slug) => order.slice(0, index).some((item) => item.slug === slug))).toBe(true);
    }
  });

  it("rejects duplicate IDs, cycles, and dangling prerequisites", () => {
    const first = modules[0];
    const second = modules[1];
    expect(() => orderModules([first, first])).toThrow(/duplicate/i);
    expect(() => orderModules([{ ...first, requires: ["absent"] }])).toThrow(/unknown/i);
    expect(() => orderModules([{ ...first, requires: [second.slug] }, second])).toThrow(/circular/i);
  });

  it("publishes XML-safe sitemap links for the academy and legacy query routes", async () => {
    const response = await getSitemap();
    const xml = await response.text();
    expect(response.headers.get("Content-Type")).toMatch(/application\/xml/);
    const document = new DOMParser().parseFromString(xml, "application/xml");
    expect(document.querySelector("parsererror")).toBeNull();
    expect(xml).toContain("tab=diagrams&amp;diagram=");
    expect(xml).not.toContain("tab=diagrams&diagram=");
    expect(academyPages().every(({ path }) => xml.includes(`${path}</loc>`))).toBe(true);
  });
});

describe("academy progress", () => {
  it("requires study and a passing latest check, keeping practice as independent evidence", () => {
    const at = "2026-12-04T00:00:00Z";
    const id = "module:local-environment";
    const progress = readProgress(null);
    progress.modules[id] = applyEvidence({ attempts: [] }, "practice", at);
    expect(passedModule(progress, id)).toBe(false);
    progress.modules[id] = applyEvidence(progress.modules[id], "study", at);
    progress.modules[id] = applyEvidence(progress.modules[id], "pass", at);
    expect(passedModule(progress, id)).toBe(true);
    progress.modules[id] = applyEvidence(progress.modules[id], "retry", at);
    expect(passedModule(progress, id)).toBe(false);
    expect(readProgress(JSON.stringify(progress))).toEqual(progress);
    expect(readProgress("{corrupt").modules).toEqual({});
  });
});
