import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { architectureDiagrams } from "@/data/diagrams";
import { WHITEBOARD_CATEGORIES } from "@/data/whiteboards-learning-data";
import { resolveGitHubVisualAsset } from "@/lib/github-visual-assets";

const ROOT = process.cwd();

function walkFiles(dir: string, exts: Set<string>, skipDirs = new Set(["node_modules", ".next", ".open-next", ".git"])): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts, skipDirs));
    } else if (exts.has(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results;
}

describe("Regression Property Tests & Repository Invariants", () => {
  it("Property 1: exact 1:1 bijection between assets/whiteboards/*.webp, diagrams.ts, and WHITEBOARD_CATEGORIES", () => {
    const wbDir = path.join(ROOT, "assets", "whiteboards");
    const diskWebps = new Set(fs.readdirSync(wbDir).filter((f) => f.endsWith(".webp")));
    const diagramWebps = new Set(architectureDiagrams.map((d) => resolveGitHubVisualAsset(d.image).filename));

    expect(diagramWebps.size).toBe(diskWebps.size);
    for (const file of diskWebps) {
      expect(diagramWebps.has(file), `Unregistered whiteboard WebP in assets/whiteboards/: ${file}`).toBe(true);
    }

    const mappedIds = WHITEBOARD_CATEGORIES.flatMap((c) => c.diagrams.map((d) => d.id));
    expect(new Set(mappedIds).size).toBe(architectureDiagrams.length);
    expect(mappedIds.length).toBe(architectureDiagrams.length);
  });

  it("Property 2: zero duplicate IDs and valid schema contracts across canonical JSON datasets", () => {
    const jsonDir = path.join(ROOT, "src", "data", "json");
    const datasets = [
      "data_concepts.json",
      "data_architecture.json",
      "questions.json",
      "questions_unified_cleaned.json",
      "data_de.json",
    ];

    for (const file of datasets) {
      const items = JSON.parse(fs.readFileSync(path.join(jsonDir, file), "utf-8")) as Array<Record<string, unknown>>;
      const seen = new Set<string>();
      for (const item of items) {
        const id = String(item.id ?? "");
        expect(id.length, `Missing ID in ${file}`).toBeGreaterThan(0);
        expect(seen.has(id), `Duplicate ID '${id}' in ${file}`).toBe(false);
        seen.add(id);
      }
    }

    const concepts = JSON.parse(fs.readFileSync(path.join(jsonDir, "data_concepts.json"), "utf-8")) as Array<{
      id: string;
      category?: string;
      sources?: Array<{ title?: string; url?: string; label?: string }>;
    }>;

    for (const c of concepts) {
      if (c.category === "PYTHON") {
        expect(c.id, `PYTHON concept must use py-concept- prefix: ${c.id}`).toMatch(/^py-concept-/);
      }
      if (Array.isArray(c.sources)) {
        for (const src of c.sources) {
          expect(src.label, `Concept ${c.id} uses deprecated source.label instead of source.title`).toBeUndefined();
          expect(typeof src.title === "string" && src.title.length > 0, `Concept ${c.id} missing source.title`).toBe(true);
        }
      }
    }
  });

  it("Property 3: zero local file:/// URIs in tracked docs Markdown", () => {
    const mdFiles = walkFiles(path.join(ROOT, "docs"), new Set([".md"]));
    const offenders: string[] = [];
    for (const md of mdFiles) {
      const text = fs.readFileSync(md, "utf-8");
      if (text.includes("file:///")) {
        offenders.push(path.relative(ROOT, md));
      }
    }
    expect(offenders, `Local file:/// URIs break CI link checks: ${offenders.join(", ")}`).toEqual([]);
  });

  it("Property 4: Mermaid syntax safety across all docs Markdown (no unquoted parens in links or semicolons in sequence notes)", () => {
    const mdFiles = walkFiles(path.join(ROOT, "docs"), new Set([".md"]));
    const violations: string[] = [];

    for (const md of mdFiles) {
      const text = fs.readFileSync(md, "utf-8");
      const blocks = text.matchAll(/```mermaid\n([\s\S]*?)```/g);
      for (const match of blocks) {
        const block = match[1];
        const lines = block.split("\n");
        const isSeq = (lines[0] ?? "").includes("sequenceDiagram");
        for (const line of lines) {
          const linkMatches = line.matchAll(/-->\|([^|"]+)\|/g);
          for (const lm of linkMatches) {
            if (lm[1].includes("(") || lm[1].includes(")")) {
              violations.push(`${path.relative(ROOT, md)}: unquoted parens in Mermaid link label "${lm[1]}"`);
            }
          }
          if (isSeq && /^\s*Note\b/.test(line) && line.includes(";")) {
            violations.push(`${path.relative(ROOT, md)}: semicolon in sequenceDiagram Note`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("Property 5: WCAG 2.2 AA 700-shade rule — zero text-white badges on 600-shade amber/emerald/sky/cyan backgrounds", () => {
    const tsxFiles = walkFiles(path.join(ROOT, "src"), new Set([".tsx"]));
    const violations: string[] = [];
    const badBg = /\bbg-(?:amber|emerald|sky|cyan)-600\b/;

    for (const file of tsxFiles) {
      const lines = fs.readFileSync(file, "utf-8").split("\n");
      lines.forEach((line, idx) => {
        if (line.includes("text-white") && badBg.test(line)) {
          violations.push(`${path.relative(ROOT, file)}:${idx + 1}`);
        }
      });
    }

    expect(violations, `Use 700-shade backgrounds with text-white for WCAG AA contrast: ${violations.join(", ")}`).toEqual([]);
  });

  it("Property 6: public/_headers enforces core security headers", () => {
    const headers = fs.readFileSync(path.join(ROOT, "public", "_headers"), "utf-8");
    expect(headers).toContain("Strict-Transport-Security:");
    expect(headers).toContain("X-Content-Type-Options: nosniff");
    expect(headers).toContain("Referrer-Policy:");
  });
});
