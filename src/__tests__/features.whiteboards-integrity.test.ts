import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { architectureDiagrams } from "@/data/diagrams";
import { WHITEBOARD_CATEGORIES, TOTAL_WHITEBOARDS_COUNT } from "@/data/whiteboards-learning-data";
import { resolveGitHubVisualAsset } from "@/lib/github-visual-assets";

describe("Whiteboard Blueprints Integrity & Asset Verification", () => {
  it("contains exactly 52 architect-grade whiteboard diagrams", () => {
    expect(architectureDiagrams.length).toBe(52);
    expect(TOTAL_WHITEBOARDS_COUNT).toBe(52);
  });

  it("ensures every whiteboard diagram points to an existing repo-only WebP asset in assets/whiteboards/ and resolves to GitHub", () => {
    expect(fs.existsSync(path.join(process.cwd(), "public", "diagrams"))).toBe(false);

    architectureDiagrams.forEach((diagram) => {
      expect(diagram.image).toBeTruthy();
      expect(diagram.image.startsWith("/diagrams/")).toBe(true);

      const lightAsset = resolveGitHubVisualAsset(diagram.image, "light");
      const darkAsset = resolveGitHubVisualAsset(diagram.image, "dark");

      expect(lightAsset.blobUrl).toMatch(
        /^https:\/\/github\.com\/santoshjammi29\/moderndataengineer\/blob\/main\/assets\/whiteboards\/.+\.webp$/
      );
      expect(darkAsset.blobUrl).toMatch(
        /^https:\/\/github\.com\/santoshjammi29\/moderndataengineer\/blob\/main\/assets\/whiteboards\/dark\/.+\.webp$/
      );

      const lightPath = path.join(process.cwd(), lightAsset.repoPath);
      const darkPath = path.join(process.cwd(), darkAsset.repoPath);
      expect(fs.existsSync(lightPath), `Light asset missing in git repo: ${lightAsset.repoPath}`).toBe(true);
      expect(fs.existsSync(darkPath), `Dark asset missing in git repo: ${darkAsset.repoPath}`).toBe(true);
      expect(fs.statSync(lightPath).size, `Light asset empty: ${lightAsset.repoPath}`).toBeGreaterThan(20000);
      expect(fs.statSync(darkPath).size, `Dark asset empty: ${darkAsset.repoPath}`).toBeGreaterThan(20000);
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

  it("verifies all 7 master categories accurately link to all 52 diagrams", () => {
    const allCategoryDiagramIds = WHITEBOARD_CATEGORIES.flatMap((c) => c.diagrams.map((d) => d.id));
    expect(allCategoryDiagramIds.length).toBe(52);

    const uniqueCategoryIds = new Set(allCategoryDiagramIds);
    expect(uniqueCategoryIds.size).toBe(52);

    architectureDiagrams.forEach((d) => {
      expect(uniqueCategoryIds.has(d.id), `Diagram ${d.id} is not mapped in WHITEBOARD_CATEGORIES`).toBe(true);
    });
  });
});
