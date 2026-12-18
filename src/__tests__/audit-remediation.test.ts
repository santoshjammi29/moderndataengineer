import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import sitemap from "@/app/sitemap";
import { executePortalSearch } from "@/lib/search-engine";
import { resolveKnowledgeItem } from "@/lib/content-resolver";
import { REPOSITORIES } from "@/data/repositories";
import { POST as resolveBookmarksPost } from "@/app/api/bookmarks/resolve/route";
import { POST as searchItemPost } from "@/app/api/search/item/route";
import { GET as questionsGet } from "@/app/api/questions/route";

describe("Audit Remediation Regression Suite (MDE-01..MDE-67)", () => {
  it("MDE-46 & MDE-51: sitemap contains only canonical 200 URLs with zero raw ampersands or redirect routes", async () => {
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThanOrEqual(15);
    const redirectPaths = ["/learning-paths", "/mindmap", "/spark-catalyst", "/visualizer"];
    for (const entry of entries) {
      expect(entry.url).not.toContain("&");
      for (const r of redirectPaths) {
        expect(entry.url.endsWith(r)).toBe(false);
      }
    }
  });

  it("MDE-15 & MDE-63: search returns true total before limit and resolves Code Practice / Cheat Sheets aliases", () => {
    const small = executePortalSearch("spark", 5);
    const large = executePortalSearch("spark", 100);
    expect(small.items.length).toBe(5);
    expect(small.total).toBe(large.total);
    expect(small.total).toBeGreaterThan(100);

    const codePractice = executePortalSearch("spark", 20, "Code Practice");
    expect(codePractice.items.length).toBeGreaterThan(0);

    const cheatSheets = executePortalSearch("spark", 20, "Cheat Sheets");
    expect(cheatSheets.items.length).toBeGreaterThan(0);
  });

  it("MDE-16 & MDE-11: all four simulators resolve and diagrams link to /whiteboards?diagram=", async () => {
    for (const simId of ["sim-shuffle", "sim-delta", "sim-cost", "sim-spark-engine"]) {
      const resolved = await resolveKnowledgeItem(simId, "Simulators");
      expect(resolved).not.toBeNull();
      expect(resolved?.title.length).toBeGreaterThan(5);
    }

    const diag = await resolveKnowledgeItem("diagram-fabric-onelake-architecture", "Blueprints");
    expect(diag).not.toBeNull();
    expect(diag?.href).toBe("/whiteboards?diagram=fabric-onelake-architecture");
  });

  it("MDE-19 & MDE-20: /api/questions returns full sharded collection (>1000) and supports STAFF difficulty", async () => {
    const req = new Request("http://localhost/api/questions?limit=5");
    const res = await questionsGet(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.total).toBeGreaterThan(1000);

    const staffReq = new Request("http://localhost/api/questions?difficulty=STAFF&limit=5");
    const staffRes = await questionsGet(staffReq);
    expect(staffRes.status).toBe(200);
    const staffBody = await staffRes.json();
    expect(staffBody.total).toBeGreaterThan(0);
  });

  it("MDE-25, MDE-57 & MDE-58: /api/bookmarks/resolve uses private no-store, rejects oversize payloads with 413, and resolves deep URLs", async () => {
    const res = await resolveBookmarksPost(
      new Request("http://localhost/api/bookmarks/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: ["fabric-onelake-architecture"] }),
      })
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("private");
    expect(res.headers.get("cache-control")).toContain("no-store");
    const data = await res.json();
    expect(data.items[0].href).toBe("/whiteboards?diagram=fabric-onelake-architecture");

    const hugePayload = JSON.stringify({ ids: ["a".repeat(20_000)] });
    const oversizeRes = await resolveBookmarksPost(
      new Request("http://localhost/api/bookmarks/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: hugePayload,
      })
    );
    expect(oversizeRes.status).toBe(413);
  });

  it("MDE-57: /api/search/item enforces bounded JSON body limit (413)", async () => {
    const hugePayload = JSON.stringify({ ids: ["x".repeat(20_000)] });
    const res = await searchItemPost(
      new Request("http://localhost/api/search/item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: hugePayload,
      }) as any
    );
    expect(res.status).toBe(413);
  });

  it("MDE-47 & MDE-48: repositories.ts has zero legacy 404 handbook URLs and manifests match with zero duplicate /tree/main/", () => {
    const legacy404Slugs = [
      "/pyspark-handbook",
      "/sql-handbook",
      "/databricks-handbook",
      "/data-system-design-handbook",
      "/dataops-cicd-handbook",
    ];
    for (const repo of REPOSITORIES) {
      for (const bad of legacy404Slugs) {
        expect(repo.githubUrl).not.toContain(bad);
      }
    }

    const rootManifest = fs.readFileSync(path.join(process.cwd(), "ecosystem-manifest.json"), "utf-8");
    const publicManifest = fs.readFileSync(path.join(process.cwd(), "public", "ecosystem-manifest.json"), "utf-8");
    expect(rootManifest).toBe(publicManifest);
    expect(rootManifest).not.toMatch(/\/tree\/main\/.*\/tree\/main\//);
  });

  it("MDE-43 & MDE-52 & MDE-53: theme-init supports all 12 text sizes, OpenSearch targets /search-topics, and og-image.png exists", () => {
    const themeInit = fs.readFileSync(path.join(process.cwd(), "public", "theme-init.js"), "utf-8");
    for (const key of ["3xs", "2xs", "xs", "sm", "md", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl"]) {
      expect(themeInit).toContain(key);
    }

    const openSearch = fs.readFileSync(path.join(process.cwd(), "public", "opensearch.xml"), "utf-8");
    expect(openSearch).toContain("/search-topics?q={searchTerms}");

    expect(fs.existsSync(path.join(process.cwd(), "public", "og-image.png"))).toBe(true);
  });
});
