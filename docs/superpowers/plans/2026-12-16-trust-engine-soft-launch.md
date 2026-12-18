# Trust-Engine Soft Launch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Execute Approach B (Trust-Engine Soft Launch) across `moderndataengineer`, `data-engineering-handbook`, `SantoshJammiProfile`, and a private local launch kit so social/community traffic converts into durable portfolio trust, GitHub stars, and quiet opt-in support without paywalls.

**Architecture:** Fix share-card metadata and add a quiet, config-driven author/trust strip + optional Cloudflare Web Analytics in `moderndataengineer`; add `.github/FUNDING.yml` to both public engineering repos; refresh live ecosystem counts in `SantoshJammiProfile` while keeping generated résumés strictly career-focused; and author the 4-week Hybrid launch kit and PWYW PDF bundle specs privately outside all public git repositories.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Vitest v5, React Testing Library, Python 3.9+ (`SantoshJammiProfile/build.py`), Node.js 24 (`happy-dom` smoke tests), Cloudflare Workers / OpenNext.

**Spec:** `moderndataengineer/docs/superpowers/specs/2026-12-16-trust-engine-soft-launch-design.md`

## Global Constraints

- **No PDFs in `public/` or R2**: The 11 vector A4 PDFs stay exclusively in `moderndataengineer/docs/pdf/` (verified by `npm run check:no-pdfs`).
- **No raw `.webp` in `public/`**: Canonical whiteboards stay in `moderndataengineer/assets/whiteboards/` (synced to `data-engineering-handbook/assets/whiteboards/`).
- **WCAG 2.2 AA & E-Ink Mode**: Footer additions use semantic tokens (`text-[var(--muted-foreground)]`, `hover:text-[var(--foreground)]`, `border-[var(--border)]`), never unguarded `.text-white` on dark pills, with `overflow-wrap: anywhere` / `min-width: 0` where needed.
- **Zero broken or unactivated external links**: Optional Support/PWYW URLs and Cloudflare Web Analytics tokens must be config/env-driven and omitted cleanly when unset.
- **No paywalls, popups, or email-gate modals**: 100% of `moderndataengineer.uk`, GitHub repos, whiteboards, and `docs/pdf/` stay free and ungated.
- **Private launch kit**: `/Users/santosh/Documents/antigravity/launch-kit/2026-soft-launch-kit.md` MUST stay outside all public git repositories.
- **Personal PDF exclusion**: `personal-loan-santosh-mahesh-10L.pdf` must NEVER be bundled, referenced as a product, or published.
- **Mandatory Pre-Push Gates**:
  - `moderndataengineer`: `npm run lint && npm run typecheck && npm run content:validate && npm test && npm run check:no-pdfs`
  - `data-engineering-handbook`: `ruff check --select E,F,W,B,UP --ignore E501 . && python3 scripts/check_invariants.py && python3 tools/audit.py && python3 tools/counts.py --check`
  - `SantoshJammiProfile`: `python3 -m unittest discover -s tests -v && node tests/site.mjs`

## Review Focus

1. **Whitespace-only `NEXT_PUBLIC_CF_ANALYTICS_TOKEN`**: Trimming an empty/whitespace env var must behave identically to `undefined` (render no `<Script>` tag and emit no malformed `data-cf-beacon` JSON). Covered in Task 1.
2. **Whitespace-only or invalid `supportUrl` in `PLATFORM_CONFIG.community`**: An empty, whitespace-only, or non-`https://` string must hide the optional Support link rather than rendering a dead or `javascript:` href. Covered in Task 2.
3. **External footer links missing `rel="noopener noreferrer"`**: Every `target="_blank"` link in the footer trust strip must include `rel="noopener noreferrer"` and accessible text. Covered in Task 2.
4. **Consulting/Advisory wording leaking into `SantoshJammiProfile/resume/*.pdf`**: Regenerating `SantoshJammiProfile` must update web/README counts cleanly while keeping all 9 `resume/*.pdf` files free of advisory/consulting CTAs. Covered in Task 4.
5. **Broken asset references or accidental git tracking of the private launch kit**: Every whiteboard `.webp` and standalone PDF named in `launch-kit/2026-soft-launch-kit.md` must exist on disk, `personal-loan-santosh-mahesh-10L.pdf` must never appear as a bundle item, and the file must not be tracked by any git repo. Covered in Task 5.

---

### Task 1: Fix OpenGraph/Twitter Share Cards, RSS Auto-Discovery & Optional Cloudflare Web Analytics (`moderndataengineer`)

**Files:**
- Modify: `moderndataengineer/src/app/layout.tsx:35-115` (metadata + optional analytics helper/script)
- Create: `moderndataengineer/src/lib/analytics.ts`
- Test: `moderndataengineer/src/__tests__/layout-metadata.test.ts`

**Interfaces:**
- Produces:
  - `getCloudflareAnalyticsBeacon(token?: string): string | null` exported from `src/lib/analytics.ts` — trims `token`; returns `JSON.stringify({ token: trimmed })` when non-empty, otherwise `null`.
  - `metadata` exported from `src/app/layout.tsx` with `openGraph.images[0].url === "/og-image.png"` (`width: 1200`, `height: 675`), `twitter.images` containing `"/og-image.png"`, and `alternates.types["application/rss+xml"] === "/feed.xml"`.

- [ ] **Step 1: Write the failing test in `moderndataengineer/src/__tests__/layout-metadata.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { getCloudflareAnalyticsBeacon } from "@/lib/analytics";
import { metadata } from "@/app/layout";

describe("layout metadata & share cards", () => {
  it("uses /og-image.png (1200x675) for OpenGraph and Twitter cards", () => {
    const ogImages = Array.isArray(metadata.openGraph?.images)
      ? metadata.openGraph.images
      : metadata.openGraph?.images
        ? [metadata.openGraph.images]
        : [];
    expect(ogImages.length).toBeGreaterThan(0);
    const first = ogImages[0] as { url: string; width?: number; height?: number };
    expect(first.url).toBe("/og-image.png");
    expect(first.width).toBe(1200);
    expect(first.height).toBe(675);

    const twImages = Array.isArray(metadata.twitter?.images)
      ? metadata.twitter.images
      : metadata.twitter?.images
        ? [metadata.twitter.images]
        : [];
    expect(twImages).toContain("/og-image.png");
  });

  it("advertises /feed.xml RSS auto-discovery in alternates.types", () => {
    expect(metadata.alternates?.types?.["application/rss+xml"]).toBe("/feed.xml");
  });
});

describe("getCloudflareAnalyticsBeacon", () => {
  it("returns null when token is undefined, empty, or whitespace", () => {
    expect(getCloudflareAnalyticsBeacon(undefined)).toBeNull();
    expect(getCloudflareAnalyticsBeacon("")).toBeNull();
    expect(getCloudflareAnalyticsBeacon("   \t\n ")).toBeNull();
  });

  it("returns valid JSON beacon string when token is provided", () => {
    expect(getCloudflareAnalyticsBeacon("  abc123token  ")).toBe('{"token":"abc123token"}');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run (from `/Users/santosh/Documents/antigravity/moderndataengineer`):
`npx vitest run src/__tests__/layout-metadata.test.ts`
Expected: FAIL (missing `@/lib/analytics`, `openGraph.images[0].url` is `"/icon-512.png"`, `alternates.types` undefined).

- [ ] **Step 3: Implement `getCloudflareAnalyticsBeacon` and update `src/app/layout.tsx`**

- Create `moderndataengineer/src/lib/analytics.ts` exporting `getCloudflareAnalyticsBeacon(token?: string): string | null`.
- In `moderndataengineer/src/app/layout.tsx`:
  - Update `alternates` to include `types: { "application/rss+xml": "/feed.xml" }`.
  - Update `openGraph.images[0].url` from `"/icon-512.png"` to `"/og-image.png"` (keep `width: 1200`, `height: 675`).
  - Update `twitter.images` from `["/icon-512.png"]` to `["/og-image.png"]`.
  - Compute `const cfBeacon = getCloudflareAnalyticsBeacon(process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN);` and conditionally render `<Script id="cf-web-analytics" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={cfBeacon} strategy="afterInteractive" />` only when `cfBeacon` is non-null.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/__tests__/layout-metadata.test.ts`
Expected: PASS (all 4 assertions pass).

- [ ] **Step 5: Commit**

```bash
git -C /Users/santosh/Documents/antigravity/moderndataengineer add src/lib/analytics.ts src/app/layout.tsx src/__tests__/layout-metadata.test.ts
git -C /Users/santosh/Documents/antigravity/moderndataengineer commit -m "feat(seo): fix OG/Twitter card image, RSS discovery, and optional CF analytics"
```

---

### Task 2: Add Author, Follow, RSS, Offline PDFs & Optional Support Strip to Footer (`moderndataengineer`)

**Files:**
- Modify: `moderndataengineer/src/config/platform.config.ts:12-46`
- Modify: `moderndataengineer/src/components/layout/all-pages-footer.tsx:76-100`
- Test: `moderndataengineer/src/__tests__/components.all-pages-footer.test.tsx`

**Interfaces:**
- Produces:
  - `PLATFORM_CONFIG.community` in `src/config/platform.config.ts`:
    ```ts
    community: {
      portfolioUrl: "https://santoshjammi29.github.io/SantoshJammiProfile/",
      githubHandbookUrl: "https://github.com/santoshjammi29/data-engineering-handbook",
      linkedinUrl: "https://www.linkedin.com/in/santoshjammi29/",
      xUrl: "https://x.com/SANt0shJ",
      rssPath: "/feed.xml",
      offlinePdfsUrl: "https://github.com/santoshjammi29/moderndataengineer/tree/main/docs/pdf",
      supportUrl: (process.env.NEXT_PUBLIC_SUPPORT_URL || "").trim() || null,
    }
    ```
  - `getSafeExternalUrl(url?: string | null): string | null` exported from `src/config/platform.config.ts` — returns trimmed URL only if it starts with `"https://"`, else `null`.
  - `AllPagesFooter` accepts optional prop `supportUrlOverride?: string | null` (defaults to `PLATFORM_CONFIG.community.supportUrl`) so unit tests can assert both hidden and visible states cleanly.

- [ ] **Step 1: Write the failing test in `moderndataengineer/src/__tests__/components.all-pages-footer.test.tsx`**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode; [k: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

import { AllPagesFooter } from "@/components/layout/all-pages-footer";
import { getSafeExternalUrl } from "@/config/platform.config";

describe("getSafeExternalUrl", () => {
  it("accepts https URLs and rejects empty, whitespace, or non-https schemes", () => {
    expect(getSafeExternalUrl("https://topmate.io/santoshjammi")).toBe("https://topmate.io/santoshjammi");
    expect(getSafeExternalUrl("   ")).toBeNull();
    expect(getSafeExternalUrl(null)).toBeNull();
    expect(getSafeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(getSafeExternalUrl("http://example.com")).toBeNull();
  });
});

describe("AllPagesFooter trust strip", () => {
  it("renders author portfolio, GitHub, LinkedIn, X, RSS, and Offline PDFs links with safe rel attributes", () => {
    render(<AllPagesFooter supportUrlOverride={null} />);

    const portfolio = screen.getByRole("link", { name: /santosh jammi/i });
    expect(portfolio.getAttribute("href")).toBe("https://santoshjammi29.github.io/SantoshJammiProfile/");
    expect(portfolio.getAttribute("rel")).toContain("noopener");

    expect(screen.getByRole("link", { name: /^github$/i }).getAttribute("href")).toBe(
      "https://github.com/santoshjammi29/data-engineering-handbook"
    );
    expect(screen.getByRole("link", { name: /^linkedin$/i }).getAttribute("href")).toBe(
      "https://www.linkedin.com/in/santoshjammi29/"
    );
    expect(screen.getByRole("link", { name: /^x$/i }).getAttribute("href")).toBe("https://x.com/SANt0shJ");
    expect(screen.getByRole("link", { name: /^rss$/i }).getAttribute("href")).toBe("/feed.xml");
    expect(screen.getByRole("link", { name: /offline pdfs/i }).getAttribute("href")).toBe(
      "https://github.com/santoshjammi29/moderndataengineer/tree/main/docs/pdf"
    );
    expect(screen.queryByRole("link", { name: /support/i })).toBeNull();
  });

  it("renders optional Support link only when a valid https supportUrl is configured", () => {
    render(<AllPagesFooter supportUrlOverride="https://github.com/sponsors/santoshjammi29" />);
    const support = screen.getByRole("link", { name: /support/i });
    expect(support.getAttribute("href")).toBe("https://github.com/sponsors/santoshjammi29");
    expect(support.getAttribute("rel")).toContain("noopener");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/__tests__/components.all-pages-footer.test.tsx`
Expected: FAIL (`getSafeExternalUrl` not exported; footer missing trust links).

- [ ] **Step 3: Implement `PLATFORM_CONFIG.community`, `getSafeExternalUrl`, and the footer trust strip**

- In `moderndataengineer/src/config/platform.config.ts`:
  - Export `getSafeExternalUrl(url?: string | null): string | null`.
  - Add `community` block to `PLATFORM_CONFIG`.
- In `moderndataengineer/src/components/layout/all-pages-footer.tsx`:
  - Accept `{ supportUrlOverride?: string | null }` on `AllPagesFooter` / `AllPagesFooterInner`.
  - Add a slim, muted trust row (semantic tokens `text-[var(--muted-foreground)] hover:text-[var(--foreground)]`, `border-t border-[var(--border)]`, `flex-wrap gap-x-4 gap-y-2`) showing: `By Santosh Jammi` (portfolio link), `GitHub`, `LinkedIn`, `X`, `RSS`, `Offline PDFs`, and conditionally `Support` when `getSafeExternalUrl(effectiveSupportUrl)` is non-null. Use `target="_blank" rel="noopener noreferrer"` on all external links.

- [ ] **Step 4: Run footer test + full `moderndataengineer` pre-push gate**

Run (from `/Users/santosh/Documents/antigravity/moderndataengineer`):
`npx vitest run src/__tests__/components.all-pages-footer.test.tsx`
Then full gate:
`npm run lint && npm run typecheck && npm run content:validate && npm test && npm run check:no-pdfs`
Expected: All PASS with 0 errors.

- [ ] **Step 5: Commit**

```bash
git -C /Users/santosh/Documents/antigravity/moderndataengineer add src/config/platform.config.ts src/components/layout/all-pages-footer.tsx src/__tests__/components.all-pages-footer.test.tsx
git -C /Users/santosh/Documents/antigravity/moderndataengineer commit -m "feat(footer): add author portfolio, social, RSS, offline PDFs, and optional support links"
```

---

### Task 3: Add `.github/FUNDING.yml` Across Public Engineering Repos

**Files:**
- Create: `moderndataengineer/.github/FUNDING.yml`
- Create: `data-engineering-handbook/.github/FUNDING.yml`

**Interfaces:**
- Produces: Standard GitHub funding config (`github: [santoshjammi29]`) in both repos, with commented placeholder for `custom:` (Topmate/Gumroad) so no unactivated URL is shipped.

- [ ] **Step 1: Create `.github/FUNDING.yml` in both repos**

Write identical minimal funding files to `moderndataengineer/.github/FUNDING.yml` and `data-engineering-handbook/.github/FUNDING.yml`:
```yaml
# Optional community sponsorship for open-source data engineering references
github: [santoshjammi29]
# Uncomment once optional PWYW visual guide packs are live:
# custom: ["https://topmate.io/santoshjammi"]
```

- [ ] **Step 2: Validate YAML syntax and run repo pre-push gates**

Run:
```bash
python3 -c 'import yaml; [yaml.safe_load(open(p)) for p in ["/Users/santosh/Documents/antigravity/moderndataengineer/.github/FUNDING.yml", "/Users/santosh/Documents/antigravity/data-engineering-handbook/.github/FUNDING.yml"]]; print("YAML_OK")'
```
And run `data-engineering-handbook` pre-push gate:
```bash
cd /Users/santosh/Documents/antigravity/data-engineering-handbook && ruff check --select E,F,W,B,UP --ignore E501 . && python3 scripts/check_invariants.py && python3 tools/audit.py && python3 tools/counts.py --check
```
Expected: `YAML_OK` and all `data-engineering-handbook` gates PASS.

- [ ] **Step 3: Commit in both repos**

```bash
git -C /Users/santosh/Documents/antigravity/moderndataengineer add .github/FUNDING.yml
git -C /Users/santosh/Documents/antigravity/moderndataengineer commit -m "chore(github): add FUNDING.yml for optional GitHub Sponsors"

git -C /Users/santosh/Documents/antigravity/data-engineering-handbook add .github/FUNDING.yml
git -C /Users/santosh/Documents/antigravity/data-engineering-handbook commit -m "chore(github): add FUNDING.yml for optional GitHub Sponsors"
```

---

### Task 4: Refresh `SantoshJammiProfile` Live Ecosystem Counts (Career-Safe Résumés)

**Files:**
- Modify: `SantoshJammiProfile/content/profile.json:274-295`
- Regenerate (via `build.py`): `SantoshJammiProfile/index.html`, `SantoshJammiProfile/README.md`, `SantoshJammiProfile/docs/01.md`–`08.md`, `SantoshJammiProfile/resume/*.pdf`

**Interfaces:**
- Consumes: Live verified counts from `moderndataengineer/src/data/content-counts.json` (`12,468 items`, `947 concepts`, `7,162 Q&As`, `3,383 scenarios`, `481 code drills`, `75 whiteboards`).
- Produces: Synchronized portfolio site and README without adding any consulting/advisory CTA to `resume/*.pdf`.

- [ ] **Step 1: Update stale counts in `SantoshJammiProfile/content/profile.json`**

Update the two Modern Data Engineer entries around lines 275–292:
- `"badge": "12,468 items"`
- `"description": "Structured study workspace with 947 concepts, 7,162 Q&As, 3,383 architecture scenarios, 481 code drills, and 75 whiteboards."`
- `"badge": "3,383 scenarios"`

Do NOT add any "Advisory" or "Consulting" strings to `profile.json` (the existing LinkedIn link already serves as the neutral "Connect" channel).

- [ ] **Step 2: Rebuild derived artifacts and run all `SantoshJammiProfile` tests**

Run (from `/Users/santosh/Documents/antigravity/SantoshJammiProfile`):
```bash
python3 labs/run.py && python3 build.py
python3 -m unittest discover -s tests -v
node tests/site.mjs
```
Expected: Build completes cleanly and all Python unittest + `happy-dom` DOM smoke tests PASS.

- [ ] **Step 3: Verify no advisory/consulting wording leaked into `resume/` or `profile.json` and counts match**

Run:
```bash
grep -n "12,468\|75 whiteboards" /Users/santosh/Documents/antigravity/SantoshJammiProfile/README.md /Users/santosh/Documents/antigravity/SantoshJammiProfile/index.html | head -n 10
grep -iE "advisory|consulting|topmate|gumroad" /Users/santosh/Documents/antigravity/SantoshJammiProfile/content/profile.json || echo "CLEAN_CAREER_PROFILE"
```
Expected: Both `README.md` and `index.html` show `12,468` and `75 whiteboards`; `CLEAN_CAREER_PROFILE` printed.

- [ ] **Step 4: Commit**

```bash
git -C /Users/santosh/Documents/antigravity/SantoshJammiProfile add content/profile.json index.html README.md docs/ resume/
git -C /Users/santosh/Documents/antigravity/SantoshJammiProfile commit -m "chore(portfolio): sync live moderndataengineer.uk ecosystem counts (12,468 items, 75 whiteboards)"
```

---

### Task 5: Author Private/Local 4-Week Hybrid Soft-Launch Kit & PWYW Packaging Playbook

**Files:**
- Create: `/Users/santosh/Documents/antigravity/launch-kit/2026-soft-launch-kit.md` (private/local, outside all git repos)

**Interfaces:**
- Consumes: Exact verified whiteboard filenames from `moderndataengineer/assets/whiteboards/`, exact standalone PDF filenames from `/Users/santosh/Documents/antigravity/`, and exact flagship lab paths from `data-engineering-handbook/databricks/projects/settlement-lab/` and `heavy-spark/`.
- Produces: A ready-to-execute operational playbook containing:
  1. **Verification-First Publishing Checklist** (fact-checking against live code/docs, direct deep-link rule, failure-mode-first framing).
  2. **One-Time External Setup Checklist** (GitHub Social Preview upload using `og-image.png`, pinned repos, repo topics, optional `v2026.1-reference-pdfs` GitHub Release, Cloudflare Web Analytics token env var `NEXT_PUBLIC_CF_ANALYTICS_TOKEN`, GitHub Sponsors activation, optional `NEXT_PUBLIC_SUPPORT_URL`).
  3. **3 Optional PWYW Bundle Specs (Topmate / Gumroad)** covering the exact 8 standalone PDFs (explicitly excluding `personal-loan-santosh-mahesh-10L.pdf`).
  4. **10 Ready-to-Post LinkedIn + X Whiteboard Breakdowns** (Weeks 1–4) with exact `.webp` asset filenames, technical hook, concise engineering breakdown, and exact destination URLs on `moderndataengineer.uk` / `data-engineering-handbook`.
  5. **2 Flagship Deep-Dive Outlines** (`r/dataengineering`, `Show HN`, Dev.to):
     - Week 2: *Investigating a 90% Settlement Overstatement in Spark & Databricks* (`settlement-lab`)
     - Week 4: *Sizing Heavy Spark Workloads with Wave & Shuffle-Partition Math* (`heavy-spark/size.py` + `operations.md`)
  6. **Day-30 Feedback Loop & Newsletter Trigger** (metrics to inspect in CF Web Analytics + GitHub Traffic; criteria for deciding whether to add Approach C later).

- [ ] **Step 1: Write `/Users/santosh/Documents/antigravity/launch-kit/2026-soft-launch-kit.md`**

Author the complete, grounded playbook using verified live repo paths, whiteboard filenames, and standalone PDF names (never referencing `personal-loan-santosh-mahesh-10L.pdf` as a deliverable).

- [ ] **Step 2: Run automated integrity verification on the launch kit**

Run:
```bash
python3 - <<'PY'
import os, re, subprocess
kit = open("/Users/santosh/Documents/antigravity/launch-kit/2026-soft-launch-kit.md").read()
wb_dir = "/Users/santosh/Documents/antigravity/moderndataengineer/assets/whiteboards"
root_dir = "/Users/santosh/Documents/antigravity"

wbs = sorted(set(re.findall(r"[a-z0-9_]+\.webp", kit)))
assert len(wbs) >= 10, f"Expected >=10 whiteboards, got {len(wbs)}"
missing_wb = [w for w in wbs if not os.path.exists(os.path.join(wb_dir, w))]
assert not missing_wb, f"Missing whiteboards: {missing_wb}"

pdfs = sorted(set(re.findall(r"[A-Za-z0-9_]+\.pdf", kit)))
assert "personal-loan-santosh-mahesh-10L.pdf" not in kit, "Personal loan PDF must not appear in launch kit"
missing_pdf = [p for p in pdfs if not (os.path.exists(os.path.join(root_dir, p)) or os.path.exists(os.path.join(root_dir, "moderndataengineer/docs/pdf", p)))]
assert not missing_pdf, f"Missing PDFs: {missing_pdf}"

# Verify launch-kit is NOT inside any git repository
res = subprocess.run(["git", "-C", "/Users/santosh/Documents/antigravity/launch-kit", "rev-parse", "--is-inside-work-tree"], capture_output=True, text=True)
assert res.returncode != 0, "launch-kit must not be inside a git repo!"
print(f"LAUNCH_KIT_OK: {len(wbs)} whiteboards verified, {len(pdfs)} PDFs verified, private outside git.")
PY
```
Expected: `LAUNCH_KIT_OK: ...` with exit code 0.

---

### Post-Execution Deploy Reminder (Manual / Owner-Triggered)
- After all 5 tasks are committed and verified locally, deploy `moderndataengineer` via the 4-step Cloudflare pipeline (`npm run content:validate && npm run content:shard && npm run build:worker && npm run r2:sync:remote && npm run deploy:cf` or `npm run deploy:quick` for code-only edge deploys) and push the 3 repos once ready.
