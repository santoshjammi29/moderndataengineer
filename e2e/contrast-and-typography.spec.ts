import { test, expect, type Page } from "@playwright/test";

type ThemeName = "light" | "dark" | "grey" | "e-ink";

const THEMES: ThemeName[] = ["light", "dark", "grey", "e-ink"];

const CONTRAST_ROUTES = [
  "/",
  "/repositories",
  "/search-topics",
  "/guided-learning",
  "/concepts",
  "/learning-paths",
  "/stages",
  "/sql",
  "/architecture",
  "/spark-engine",
  "/code-practice",
  "/code-practice/databricks",
  "/whiteboards",
  "/modern-stack",
  "/dataops",
  "/cheat-sheet",
  "/qa-prep",
  "/company-research",
  "/studio",
  "/security",
  "/snowflake",
  "/ai-rag",
  "/fabric",
  "/git-devops",
  "/table-formats",
  "/labs",
];

interface ContrastIssue {
  theme: ThemeName;
  route: string;
  state: string;
  tag: string;
  text: string;
  fg: string;
  bg: string;
  bgSource: "solid" | "gradient";
  ratio: number;
  required: number;
  fontSize: number;
  classes: string;
}

async function applyTheme(page: Page, theme: ThemeName) {
  await page.evaluate((t) => {
    if (!document.getElementById("__pw_no_transitions")) {
      const style = document.createElement("style");
      style.id = "__pw_no_transitions";
      style.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; }";
      document.head.appendChild(style);
    }
    localStorage.setItem("theme", t);
    const html = document.documentElement;
    html.classList.remove("dark", "light", "grey", "e-ink");
    html.classList.add(t);
    const isLight = t === "light" || t === "e-ink";
    html.style.colorScheme = isLight ? "light" : "dark";
    const bgMap: Record<string, string> = {
      light: "#F0EEEB",
      dark: "#0A0A0B",
      grey: "#18191c",
      "e-ink": "#f7f6f2",
    };
    html.style.backgroundColor = bgMap[t] || "#0A0A0B";
    void document.body.offsetHeight;
  }, theme);
  await page.waitForTimeout(30);
}

async function auditContrastInPage(
  page: Page,
  theme: ThemeName,
  route: string,
  state: string,
  rootSelector?: string
): Promise<ContrastIssue[]> {
  return await page.evaluate(
    ({ themeName, routePath, stateLabel, rootSel }) => {
      type RGBA = [number, number, number, number];

      function parseCssColor(raw: string): RGBA | null {
        const s = raw.trim().toLowerCase();
        if (!s || s === "transparent" || s === "none") return [0, 0, 0, 0];

        // Hex color
        const hex = s.match(/^#([0-9a-f]{3,8})$/);
        if (hex) {
          const h = hex[1];
          if (h.length === 3) {
            return [
              parseInt(h[0] + h[0], 16),
              parseInt(h[1] + h[1], 16),
              parseInt(h[2] + h[2], 16),
              1,
            ];
          }
          if (h.length === 4) {
            return [
              parseInt(h[0] + h[0], 16),
              parseInt(h[1] + h[1], 16),
              parseInt(h[2] + h[2], 16),
              parseInt(h[3] + h[3], 16) / 255,
            ];
          }
          if (h.length === 6) {
            return [
              parseInt(h.slice(0, 2), 16),
              parseInt(h.slice(2, 4), 16),
              parseInt(h.slice(4, 6), 16),
              1,
            ];
          }
          if (h.length === 8) {
            return [
              parseInt(h.slice(0, 2), 16),
              parseInt(h.slice(2, 4), 16),
              parseInt(h.slice(4, 6), 16),
              parseInt(h.slice(6, 8), 16) / 255,
            ];
          }
        }

        // rgb() / rgba()
        const rgb = s.match(/^rgba?\(([^)]+)\)$/);
        if (rgb) {
          const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
          if (parts.length >= 3) {
            const r = parts[0].endsWith("%") ? (parseFloat(parts[0]) / 100) * 255 : parseFloat(parts[0]);
            const g = parts[1].endsWith("%") ? (parseFloat(parts[1]) / 100) * 255 : parseFloat(parts[1]);
            const b = parts[2].endsWith("%") ? (parseFloat(parts[2]) / 100) * 255 : parseFloat(parts[2]);
            let a = 1;
            if (parts.length >= 4) {
              a = parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
            }
            if ([r, g, b, a].some((n) => Number.isNaN(n))) return null;
            return [Math.round(r), Math.round(g), Math.round(b), Math.max(0, Math.min(1, a))];
          }
        }

        // Canvas fallback for oklch(), color(srgb ...), oklab(), named colors, etc.
        const canvas = (window as unknown as { __contrastCanvas?: HTMLCanvasElement }).__contrastCanvas
          || document.createElement("canvas");
        canvas.width = 1;
        canvas.height = 1;
        (window as unknown as { __contrastCanvas?: HTMLCanvasElement }).__contrastCanvas = canvas;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return null;
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = "rgba(0,0,0,0)";
        ctx.fillStyle = raw;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3] / 255];
      }

      function blend(fg: RGBA, bg: RGBA): RGBA {
        const a = fg[3] + bg[3] * (1 - fg[3]);
        if (a <= 0) return [0, 0, 0, 0];
        const r = Math.round((fg[0] * fg[3] + bg[0] * bg[3] * (1 - fg[3])) / a);
        const g = Math.round((fg[1] * fg[3] + bg[1] * bg[3] * (1 - fg[3])) / a);
        const b = Math.round((fg[2] * fg[3] + bg[2] * bg[3] * (1 - fg[3])) / a);
        return [r, g, b, a];
      }

      function luminance([r, g, b]: RGBA): number {
        const toLinear = (v: number) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
      }

      function contrastRatio(c1: RGBA, c2: RGBA): number {
        const l1 = luminance(c1);
        const l2 = luminance(c2);
        const lighter = Math.max(l1, l2);
        const darker = Math.min(l1, l2);
        return (lighter + 0.05) / (darker + 0.05);
      }

      function extractGradientStops(bgImage: string): RGBA[] {
        if (!bgImage || bgImage === "none" || !bgImage.includes("gradient(")) return [];
        const stops: RGBA[] = [];
        // Split top-level gradient layers (last layer is drawn underneath first layer in CSS)
        const layers: string[] = [];
        let depth = 0;
        let start = 0;
        for (let i = 0; i < bgImage.length; i++) {
          if (bgImage[i] === "(") depth++;
          else if (bgImage[i] === ")") depth--;
          else if (bgImage[i] === "," && depth === 0) {
            layers.push(bgImage.slice(start, i).trim());
            start = i + 1;
          }
        }
        layers.push(bgImage.slice(start).trim());

        const colorRegex = /(?:rgba?|oklch|oklab|hsl|hsla|color)\([^)]+\)|#[0-9a-fA-F]{3,8}\b/g;
        const baseLayer = layers[layers.length - 1] || "";
        const baseMatches = baseLayer.match(colorRegex) || [];
        for (const m of baseMatches) {
          const parsed = parseCssColor(m);
          if (parsed && parsed[3] > 0.01) {
            stops.push(parsed);
          }
        }
        // If base layer had semi-transparent stops and there are overlay layers, include overlay stops blended on top of first opaque base stop
        const opaqueBase = stops.find((s) => s[3] >= 0.95);
        for (let li = layers.length - 2; li >= 0; li--) {
          const overlayMatches = layers[li].match(colorRegex) || [];
          for (const m of overlayMatches) {
            const parsed = parseCssColor(m);
            if (parsed && parsed[3] > 0.01) {
              stops.push(opaqueBase ? blend(parsed, opaqueBase) : parsed);
            }
          }
        }
        return stops;
      }

      function getAncestorSolidBg(el: Element): RGBA {
        const chain: Element[] = [];
        let cur: Element | null = el;
        while (cur) {
          chain.push(cur);
          cur = cur.parentElement;
        }
        // Start with html default canvas fallback
        const isLight =
          document.documentElement.classList.contains("light") ||
          document.documentElement.classList.contains("e-ink");
        let acc: RGBA = isLight ? [240, 238, 235, 1] : [10, 10, 11, 1];
        for (let i = chain.length - 1; i >= 0; i--) {
          const style = getComputedStyle(chain[i]);
          const bg = parseCssColor(style.backgroundColor);
          if (bg && bg[3] > 0) {
            acc = blend(bg, acc);
          }
        }
        return acc;
      }

      function getEffectiveGradientInfo(el: Element): { stops: RGBA[]; solidBase: RGBA; rawBgImage: string } | null {
        let cur: Element | null = el;
        while (cur) {
          const style = getComputedStyle(cur);
          // If an opaque solid background sits on el or between el and any ancestor gradient, stop
          const solidBg = parseCssColor(style.backgroundColor);
          if (solidBg && solidBg[3] >= 0.95) {
            return null;
          }
          if (style.backgroundImage && style.backgroundImage.includes("gradient(")) {
            const stops = extractGradientStops(style.backgroundImage);
            if (stops.length > 0) {
              const solidBase = getAncestorSolidBg(cur.parentElement || document.documentElement);
              return { stops, solidBase, rawBgImage: style.backgroundImage };
            }
          }
          cur = cur.parentElement;
        }
        return null;
      }

      function isVisible(el: Element): boolean {
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) === 0) {
          return false;
        }
        if (el.getAttribute("aria-hidden") === "true") return false;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
        return true;
      }

      function hasDirectText(el: Element): string {
        let txt = "";
        for (const node of el.childNodes) {
          if (node.nodeType === Node.TEXT_NODE) {
            const v = node.textContent?.trim();
            if (v) txt += (txt ? " " : "") + v;
          }
        }
        return txt;
      }

      const root = rootSel ? document.querySelector(rootSel) : document.querySelector("#main-content") || document.body;
      if (!root) return [];

      const issues: ContrastIssue[] = [];
      const seen = new Set<string>();
      const all = Array.from(root.querySelectorAll("*"));

      for (const el of all) {
        const tag = el.tagName.toLowerCase();
        if (["script", "style", "svg", "path", "circle", "rect", "line", "polyline", "polygon", "noscript", "code", "pre"].includes(tag)) {
          continue;
        }
        if (el.closest("pre, .token-line, [aria-hidden='true'], .sr-only")) continue;

        const text = hasDirectText(el);
        if (!text || text.length < 2) continue;
        if (!isVisible(el)) continue;

        const style = getComputedStyle(el);
        // Skip transparent gradient text clips (bg-clip-text)
        if (style.webkitTextFillColor === "transparent") continue;
        const fgRaw = parseCssColor(style.color);
        if (!fgRaw || fgRaw[3] < 0.05) continue;

        // Skip disabled controls
        if ((el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") continue;

        const fontSize = parseFloat(style.fontSize) || 16;
        const fontWeight = parseInt(style.fontWeight, 10) || 400;
        const isLarge = fontSize >= 24 || (fontSize >= 18.67 && fontWeight >= 700);
        const required = isLarge ? 3.0 : 4.5;

        const gradInfo = getEffectiveGradientInfo(el);
        if (gradInfo) {
          let worstRatio = Infinity;
          let worstBg: RGBA = gradInfo.solidBase;
          for (const stop of gradInfo.stops) {
            const compositedBg = blend(stop, gradInfo.solidBase);
            const compositedFg = blend(fgRaw, compositedBg);
            const r = contrastRatio(compositedFg, compositedBg);
            if (r < worstRatio) {
              worstRatio = r;
              worstBg = compositedBg;
            }
          }
          if (worstRatio < required - 0.05) {
            const key = `${themeName}|${routePath}|${stateLabel}|grad|${tag}|${text.slice(0, 32)}|${style.color}`;
            if (!seen.has(key)) {
              seen.add(key);
              issues.push({
                theme: themeName,
                route: routePath,
                state: stateLabel,
                tag,
                text: text.slice(0, 50),
                fg: style.color,
                bg: `rgb(${worstBg[0]}, ${worstBg[1]}, ${worstBg[2]})`,
                bgSource: "gradient",
                ratio: Number(worstRatio.toFixed(2)),
                required,
                fontSize: Number(fontSize.toFixed(1)),
                classes: (el.className && typeof el.className === "string" ? el.className : "").slice(0, 120),
              });
            }
          }
        } else if (stateLabel !== "default") {
          // For open interactive states, audit both solid and gradient elements
          const solidBg = getAncestorSolidBg(el);
          const compositedFg = blend(fgRaw, solidBg);
          const r = contrastRatio(compositedFg, solidBg);
          if (r < required - 0.05) {
            const key = `${themeName}|${routePath}|${stateLabel}|solid|${tag}|${text.slice(0, 32)}|${style.color}`;
            if (!seen.has(key)) {
              seen.add(key);
              issues.push({
                theme: themeName,
                route: routePath,
                state: stateLabel,
                tag,
                text: text.slice(0, 50),
                fg: style.color,
                bg: `rgb(${solidBg[0]}, ${solidBg[1]}, ${solidBg[2]})`,
                bgSource: "solid",
                ratio: Number(r.toFixed(2)),
                required,
                fontSize: Number(fontSize.toFixed(1)),
                classes: (el.className && typeof el.className === "string" ? el.className : "").slice(0, 120),
              });
            }
          }
        }
      }

      return issues;
    },
    { themeName: theme, routePath: route, stateLabel: state, rootSel: rootSelector }
  );
}

test.describe("Contrast (Gradient Badges & Open States) Across 4 Themes", () => {
  test.setTimeout(180_000);

  test("gradient-background badges and cards pass WCAG contrast across all 4 themes", async ({ page }) => {
    const allIssues: ContrastIssue[] = [];

    for (const route of CONTRAST_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.locator("#main-content").waitFor({ state: "visible" });
      for (const theme of THEMES) {
        await applyTheme(page, theme);
        const issues = await auditContrastInPage(page, theme, route, "default");
        allIssues.push(...issues);
      }
    }

    if (allIssues.length > 0) {
      console.log(`\n[GRADIENT CONTRAST FAILURES] Total: ${allIssues.length}`);
      for (const issue of allIssues.slice(0, 60)) {
        console.log(
          `  [${issue.theme}] ${issue.route} <${issue.tag}> "${issue.text}" ratio=${issue.ratio} (req ${issue.required}) fg=${issue.fg} bg=${issue.bg} cls="${issue.classes}"`
        );
      }
    }

    expect(
      allIssues,
      `Found ${allIssues.length} gradient-background contrast failures across 4 themes`
    ).toEqual([]);
  });

  test("open interactive states (command palette modal, accordions/FAQ, mobile drawer) pass WCAG contrast across all 4 themes", async ({
    page,
  }) => {
    const allIssues: ContrastIssue[] = [];

    // 1. Command Palette Modal on / (press Control+k once; pressing Meta+k too quickly toggles it closed!)
    await page.goto("/", { waitUntil: "networkidle" });
    await page.keyboard.press("Control+k");
    const cmdModal = page.locator("[role='dialog']").first();
    await expect(cmdModal, "Command palette modal should open on Control+k").toBeVisible();
    for (const theme of THEMES) {
      await applyTheme(page, theme);
      const issues = await auditContrastInPage(page, theme, "/", "command-palette-modal", "[role='dialog']");
      allIssues.push(...issues);
    }
    await page.keyboard.press("Escape");

    // 2. Expanded QA Prep accordion (real aria-expanded button, NOT tab text matching "view")
    await page.goto("/qa-prep", { waitUntil: "networkidle" });
    const qaExpandedBefore = await page.locator("main button[aria-expanded='true']").count();
    const qaExpandBtn = page.locator("main button[aria-expanded='false']").first();
    await expect(qaExpandBtn, "QA Prep should have at least one expandable accordion").toBeVisible();
    await qaExpandBtn.click();
    await page.waitForTimeout(200);
    await expect
      .poll(async () => page.locator("main button[aria-expanded='true']").count(), {
        message: "Clicking QA Prep accordion button should increase aria-expanded='true' count",
      })
      .toBeGreaterThan(qaExpandedBefore);
    for (const theme of THEMES) {
      await applyTheme(page, theme);
      const issues = await auditContrastInPage(page, theme, "/qa-prep", "expanded-accordion");
      allIssues.push(...issues);
    }

    // 3. Expanded Architecture scenario / card
    await page.goto("/architecture", { waitUntil: "networkidle" });
    const archExpandedBefore = await page.locator("main button[aria-expanded='true']").count();
    const archExpandBtn = page.locator("main button[aria-expanded='false']").first();
    await expect(archExpandBtn, "Architecture page should have at least one expandable scenario").toBeVisible();
    await archExpandBtn.click();
    await page.waitForTimeout(200);
    await expect
      .poll(async () => page.locator("main button[aria-expanded='true']").count(), {
        message: "Clicking Architecture scenario button should increase aria-expanded='true' count",
      })
      .toBeGreaterThan(archExpandedBefore);
    for (const theme of THEMES) {
      await applyTheme(page, theme);
      const issues = await auditContrastInPage(page, theme, "/architecture", "expanded-scenario");
      allIssues.push(...issues);
    }

    // 4. Cheat Sheet (expand any collapsible control if present, and audit all 4 themes)
    await page.goto("/cheat-sheet", { waitUntil: "networkidle" });
    const csExpandBtn = page.locator("main button[aria-expanded='false']").first();
    if (await csExpandBtn.isVisible().catch(() => false)) {
      await csExpandBtn.click();
      await page.waitForTimeout(150);
    }
    for (const theme of THEMES) {
      await applyTheme(page, theme);
      const issues = await auditContrastInPage(page, theme, "/cheat-sheet", "cheat-sheet-open");
      allIssues.push(...issues);
    }

    // 5. Snowflake Hub interactive tab state across all 4 themes
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/snowflake", { waitUntil: "networkidle" });
    const snowparkTab = page.getByRole("tab", { name: /Snowpark Python \+ dbt-Snowflake Lab/i });
    await expect(snowparkTab).toBeVisible();
    await snowparkTab.click();
    for (const theme of THEMES) {
      await applyTheme(page, theme);
      const issues = await auditContrastInPage(page, theme, "/snowflake", "snowflake-snowpark-tab");
      allIssues.push(...issues);
    }

    // 6. Mobile Navigation Drawer at 375px
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/code-practice", { waitUntil: "networkidle" });
    const moreBtn = page.getByRole("button", { name: "More — Open all sections drawer" });
    await expect(moreBtn, "Mobile More menu button should be visible at 375px").toBeVisible();
    await moreBtn.click();
    const drawer = page.getByRole("dialog", { name: /Study Navigation Drawer/i });
    await expect(drawer).toBeVisible();
    for (const theme of THEMES) {
      await applyTheme(page, theme);
      const issues = await auditContrastInPage(
        page,
        theme,
        "/code-practice",
        "mobile-nav-drawer",
        "[role='dialog']"
      );
      allIssues.push(...issues);
    }

    if (allIssues.length > 0) {
      console.log(`\n[OPEN STATE CONTRAST FAILURES] Total: ${allIssues.length}`);
      for (const issue of allIssues.slice(0, 60)) {
        console.log(
          `  [${issue.theme}] ${issue.route} (${issue.state}) [${issue.bgSource}] <${issue.tag}> "${issue.text}" ratio=${issue.ratio} (req ${issue.required}) fg=${issue.fg} bg=${issue.bg} cls="${issue.classes}"`
        );
      }
    }

    expect(
      allIssues,
      `Found ${allIssues.length} open interactive state contrast failures across 4 themes`
    ).toEqual([]);
  });

  test("subpage h2 headings stay smaller than h1 and visible text meets 11px floor", async ({ page }) => {
    const violations: string[] = [];

    for (const route of CONTRAST_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.locator("#main-content").waitFor({ state: "visible" });
      const result = await page.evaluate(() => {
        const main = document.querySelector("#main-content") || document.body;
        const h1 = main.querySelector("h1");
        const h1Size = h1 ? parseFloat(getComputedStyle(h1).fontSize) : null;
        const h2Outliers: string[] = [];
        for (const h2 of Array.from(main.querySelectorAll("h2"))) {
          const st = getComputedStyle(h2);
          const rect = h2.getBoundingClientRect();
          if (st.display === "none" || st.visibility === "hidden" || rect.width <= 0 || rect.height <= 0) continue;
          const size = parseFloat(st.fontSize);
          if (h1Size && size >= h1Size) {
            h2Outliers.push(`h2(${size}px >= h1 ${h1Size}px): "${(h2.textContent || "").trim().slice(0, 40)}"`);
          }
          if (size < 15) {
            h2Outliers.push(`h2(${size}px < 15px): "${(h2.textContent || "").trim().slice(0, 40)}"`);
          }
        }

        const sub11px: string[] = [];
        for (const el of Array.from(main.querySelectorAll("*"))) {
          if (["SCRIPT", "STYLE", "SVG", "PATH", "NOSCRIPT"].includes(el.tagName)) continue;
          if (el.closest(".sr-only, [aria-hidden='true'], pre, svg")) continue;
          let hasDirectText = false;
          for (const node of el.childNodes) {
            if (node.nodeType === Node.TEXT_NODE && node.textContent && node.textContent.trim().length > 0) {
              hasDirectText = true;
              break;
            }
          }
          if (!hasDirectText) continue;
          const st = getComputedStyle(el);
          if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;
          const fs = parseFloat(st.fontSize);
          if (fs < 10.9) {
            sub11px.push(`<${el.tagName.toLowerCase()}>(${fs.toFixed(2)}px): "${(el.textContent || "").trim().slice(0, 30)}"`);
          }
        }
        return { h2Outliers, sub11pxCount: sub11px.length, sub11pxSample: sub11px.slice(0, 5) };
      });

      if (result.h2Outliers.length > 0) {
        violations.push(`${route}: ${result.h2Outliers.join("; ")}`);
      }
      if (result.sub11pxCount > 0) {
        violations.push(`${route}: ${result.sub11pxCount} visible text nodes < 11px (${result.sub11pxSample.join(", ")})`);
      }
    }

    expect(violations, `Typography violations:\n${violations.join("\n")}`).toEqual([]);
  });
});
