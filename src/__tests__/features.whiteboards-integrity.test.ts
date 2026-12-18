import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { architectureDiagrams } from "@/data/diagrams";
import { WHITEBOARD_CATEGORIES, TOTAL_WHITEBOARDS_COUNT } from "@/data/whiteboards-learning-data";
import { resolveGitHubVisualAsset } from "@/lib/github-visual-assets";

describe("Whiteboard Blueprints Integrity & Asset Verification", () => {
  it("matches every canonical WebP in assets/whiteboards/ 1:1 with TOTAL_WHITEBOARDS_COUNT", () => {
    const diskWebps = fs
      .readdirSync(path.join(process.cwd(), "assets", "whiteboards"))
      .filter((f) => f.endsWith(".webp"));
    expect(diskWebps.length).toBeGreaterThan(0);
    expect(architectureDiagrams.length).toBe(diskWebps.length);
    expect(TOTAL_WHITEBOARDS_COUNT).toBe(architectureDiagrams.length);
  });

  it("ensures every whiteboard diagram points to an existing repo-only WebP asset in assets/whiteboards/ and resolves to GitHub", () => {
    expect(fs.existsSync(path.join(process.cwd(), "public", "diagrams"))).toBe(false);

    architectureDiagrams.forEach((diagram) => {
      expect(diagram.image).toBeTruthy();
      expect(diagram.image.startsWith("/diagrams/")).toBe(true);

      const asset = resolveGitHubVisualAsset(diagram.image);

      expect(asset.blobUrl).toMatch(
        /^https:\/\/github\.com\/santoshjammi29\/moderndataengineer\/blob\/main\/assets\/whiteboards\/.+\.webp$/
      );

      const assetPath = path.join(process.cwd(), asset.repoPath);
      expect(fs.existsSync(assetPath), `Asset missing in git repo: ${asset.repoPath}`).toBe(true);
      expect(fs.statSync(assetPath).size, `Asset empty: ${asset.repoPath}`).toBeGreaterThan(20000);
    });
  });

  it("verifies canonical edge/format blueprint assets exist in assets/whiteboards/ and legacy aliases resolve cleanly", () => {
    const requiredRepoFiles = [
      "assets/whiteboards/enterprise_edge_architecture.webp",
      "assets/whiteboards/open_table_formats_lakehouse_architecture.webp",
      "assets/whiteboards/open_file_formats_storage_architecture.webp",
    ];

    requiredRepoFiles.forEach((relPath) => {
      const fullPath = path.join(process.cwd(), relPath);
      expect(fs.existsSync(fullPath), `Repo whiteboard asset missing: ${relPath}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(20000);
    });

    expect(resolveGitHubVisualAsset("/diagrams/enterprise_edge_client_architecture.webp", "light").filename).toBe(
      "enterprise_edge_architecture.webp"
    );
    expect(resolveGitHubVisualAsset("/diagrams/open_table_formats_lakehouse.webp", "light").filename).toBe(
      "open_table_formats_lakehouse_architecture.webp"
    );
    expect(resolveGitHubVisualAsset("/diagrams/open_file_formats_storage.webp", "light").filename).toBe(
      "open_file_formats_storage_architecture.webp"
    );
  });

  it("verifies all 42 diagrams contain complete 5-role persona breakdowns and incident runbooks", () => {
    architectureDiagrams.forEach((diagram) => {
      expect(diagram.personaBreakdown, `Missing personaBreakdown for ${diagram.id}`).toBeDefined();
      if (diagram.personaBreakdown) {
        expect(diagram.personaBreakdown.architect.length).toBeGreaterThan(20);
        expect(diagram.personaBreakdown.seniorDe.length).toBeGreaterThan(20);
        expect(diagram.personaBreakdown.dataEngineer.length).toBeGreaterThan(20);
        expect(diagram.personaBreakdown.steward.length).toBeGreaterThan(20);
        expect(diagram.personaBreakdown.businessAnalyst.length).toBeGreaterThan(20);
      }

      expect(diagram.architectNotes && diagram.architectNotes.length).toBeGreaterThan(30);
      expect(diagram.technicalMechanisms && diagram.technicalMechanisms.length).toBeGreaterThanOrEqual(3);
      expect(diagram.failureModesAndTriage && diagram.failureModesAndTriage.length).toBeGreaterThanOrEqual(2);
      expect(diagram.governanceAndCompliance && diagram.governanceAndCompliance.length).toBeGreaterThanOrEqual(2);
    });
  });

  it("verifies all 7 master categories accurately link to 100% of registered diagrams", () => {
    const allCategoryDiagramIds = WHITEBOARD_CATEGORIES.flatMap((c) => c.diagrams.map((d) => d.id));
    expect(allCategoryDiagramIds.length).toBe(architectureDiagrams.length);

    const uniqueCategoryIds = new Set(allCategoryDiagramIds);
    expect(uniqueCategoryIds.size).toBe(architectureDiagrams.length);

    architectureDiagrams.forEach((d) => {
      expect(uniqueCategoryIds.has(d.id), `Diagram ${d.id} is not mapped in WHITEBOARD_CATEGORIES`).toBe(true);
    });
  });
});
