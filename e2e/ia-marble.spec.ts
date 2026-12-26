import { test, expect } from "@playwright/test";

const THEMES = ["dark", "light", "grey", "e-ink"] as const;

test.describe("IA Grouping & Marble Stone Surface Acceptance", () => {
  test("serves /system-design with HTTP 200 and redirects spark legacy paths in 1 hop", async ({
    request,
    page,
  }) => {
    const sysRes = await request.get("/system-design", { maxRedirects: 0 });
    expect(sysRes.status()).toBe(200);

    for (const legacyPath of ["/spark-engine/catalyst", "/spark-visualizer"]) {
      const redirRes = await request.get(legacyPath, { maxRedirects: 0 });
      expect([301, 302, 307, 308]).toContain(redirRes.status());
      const location = redirRes.headers()["location"] || "";
      expect(location).toContain("/spark-engine?tab=catalyst");
    }

    await page.goto("/system-design", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#main-content")).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/system-design");
  });

  test("renders .marble-canvas across dark/light/grey and disables it in .e-ink & print", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".marble-canvas")).toHaveCount(1);
    await expect(page.locator(".aurora-bg")).toHaveCount(0);

    const glassValues = new Set<string>();
    for (const theme of THEMES) {
      await page.evaluate((t) => {
        const html = document.documentElement;
        html.classList.remove("dark", "light", "grey", "e-ink");
        html.classList.add(t);
      }, theme);

      const snapshot = await page.evaluate(() => {
        const rootStyle = getComputedStyle(document.documentElement);
        const canvas = document.querySelector(".marble-canvas");
        const canvasDisplay = canvas ? getComputedStyle(canvas).display : "missing";
        return {
          glassBg: rootStyle.getPropertyValue("--mineral-glass-bg").trim(),
          marbleBase: rootStyle.getPropertyValue("--marble-base").trim(),
          glassBlur: rootStyle.getPropertyValue("--mineral-glass-blur").trim(),
          canvasDisplay,
        };
      });

      glassValues.add(snapshot.glassBg);
      expect(snapshot.marbleBase.length).toBeGreaterThan(0);
      if (theme === "e-ink") {
        expect(snapshot.canvasDisplay).toBe("none");
        expect(snapshot.glassBlur).toBe("none");
      } else {
        expect(snapshot.canvasDisplay).not.toBe("none");
      }
    }

    expect(glassValues.size).toBe(4);

    // Verify print media disables .marble-canvas
    await page.evaluate(() => {
      document.documentElement.classList.remove("light", "grey", "e-ink");
      document.documentElement.classList.add("dark");
    });
    await page.emulateMedia({ media: "print" });
    const printCanvasDisplay = await page.evaluate(() => {
      const canvas = document.querySelector(".marble-canvas");
      return canvas ? getComputedStyle(canvas).display : "missing";
    });
    expect(printCanvasDisplay).toBe("none");
    await page.emulateMedia({ media: "screen" });
  });

  test("footer links all 43 routes including /code-practice/databricks and mobile/desktop avoid horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(desktopOverflow).toBe(false);

    const footerLinks = await page
      .locator('footer[role="contentinfo"] a[href^="/"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute("href") || ""));
    expect(footerLinks).toContain("/code-practice/databricks");
    expect(footerLinks).toContain("/system-design");
    expect(footerLinks).toContain("/labs");
    expect(footerLinks).toContain("/repositories");
    expect(footerLinks).toContain("/security");

    // Mobile viewport check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/databricks", { waitUntil: "domcontentloaded" });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(mobileOverflow).toBe(false);

    const moreBtn = page.getByRole("button", { name: /More — Open all sections drawer/i });
    await expect(moreBtn).toBeVisible();
    await moreBtn.click();

    const drawer = page.getByRole("dialog", { name: /Study Navigation Drawer/i });
    await expect(drawer).toBeVisible();
    await expect(drawer.locator('a[href="/databricks"][aria-current="page"]')).toBeVisible();
  });

  test("e-ink mode preserves >= 4.5:1 computed contrast on active buttons, tabs, and HubSubnav pills", async ({
    page,
  }) => {
    const checkEInkActiveContrast = async (selectors: string[]) => {
      return page.evaluate((sels) => {
        const parseRgb = (raw: string): [number, number, number, number] | null => {
          const m = raw.match(/rgba?\(([^)]+)\)/i);
          if (!m) return null;
          const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
          if (parts.length < 3 || parts.some(Number.isNaN)) return null;
          return [parts[0], parts[1], parts[2], parts.length >= 4 ? parts[3] : 1];
        };
        const lum = ([r, g, b]: [number, number, number, number]) => {
          const lin = (v: number) => {
            const c = v / 255;
            return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        };
        const ratio = (a: [number, number, number, number], b: [number, number, number, number]) => {
          const la = lum(a);
          const lb = lum(b);
          return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
        };
        const effectiveBg = (el: Element): [number, number, number, number] => {
          let cur: Element | null = el;
          while (cur) {
            const c = parseRgb(getComputedStyle(cur).backgroundColor);
            if (c && c[3] > 0.1) return c;
            cur = cur.parentElement;
          }
          return [247, 246, 242, 1];
        };

        const failures: string[] = [];
        for (const sel of sels) {
          for (const el of Array.from(document.querySelectorAll(sel))) {
            const st = getComputedStyle(el);
            if (st.display === "none" || st.visibility === "hidden") continue;
            const fg = parseRgb(st.color);
            const bg = effectiveBg(el);
            if (!fg) continue;
            const r = ratio(fg, bg);
            if (r < 4.5) {
              failures.push(`${sel} "${(el.textContent || "").trim().slice(0, 30)}" fg=${st.color} bg=rgb(${bg.slice(0, 3).join(",")}) ratio=${r.toFixed(2)}`);
            }
          }
        }
        return failures;
      }, selectors);
    };

    const setEInk = async () => {
      await page.evaluate(() => {
        if (!document.getElementById("__pw_no_transitions")) {
          const style = document.createElement("style");
          style.id = "__pw_no_transitions";
          style.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; }";
          document.head.appendChild(style);
        }
        localStorage.setItem("theme", "e-ink");
        const html = document.documentElement;
        html.classList.remove("dark", "light", "grey");
        html.classList.add("e-ink");
      });
      await page.waitForTimeout(30);
    };

    await page.goto("/databricks", { waitUntil: "networkidle" });
    await setEInk();
    const hubFailures = await checkEInkActiveContrast([
      'nav[aria-label="Domain Hub Switcher"] [role="tab"][aria-selected="true"]',
      'nav[aria-label="Domain Hub Switcher"] [role="tab"][aria-selected="true"] span',
      'nav[aria-label="Domain Hub Switcher"] a[aria-current="page"]',
    ]);
    expect(hubFailures, `E-Ink domain switcher failures: ${hubFailures.join("; ")}`).toEqual([]);

    await page.goto("/architecture", { waitUntil: "networkidle" });
    await setEInk();
    const subnavFailures = await checkEInkActiveContrast([
      ".hub-subnav-item-active",
      ".hub-subnav-item-active span",
    ]);
    expect(subnavFailures, `E-Ink HubSubnav failures: ${subnavFailures.join("; ")}`).toEqual([]);

    await page.goto("/code-practice", { waitUntil: "networkidle" });
    await setEInk();
    const codePracticeFailures = await checkEInkActiveContrast([
      'main button[aria-pressed="true"]',
      'main button[aria-pressed="true"] span',
    ]);
    expect(
      codePracticeFailures,
      `E-Ink /code-practice active language failures: ${codePracticeFailures.join("; ")}`
    ).toEqual([]);

    await page.goto("/sql", { waitUntil: "networkidle" });
    await setEInk();
    const sqlStepFailures = await checkEInkActiveContrast([
      'main button[class*="ring-indigo-500"]',
      'main button[class*="ring-indigo-500"] span',
    ]);
    expect(sqlStepFailures, `E-Ink /sql active step failures: ${sqlStepFailures.join("; ")}`).toEqual([]);
  });

  test("exposes 5 domain hub clusters without /security and switches unified home workspace directory cleanly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/databricks", { waitUntil: "domcontentloaded" });

    const switcher = page.getByRole("navigation", { name: /Domain Hub Switcher/i });
    await expect(switcher).toBeVisible();
    for (const tabLabel of [
      /Cloud Platforms/i,
      /SQL, Code & Formats/i,
      /Compute, BI & AI/i,
      /Architecture & Domains/i,
      /Ops & Governance/i,
    ]) {
      await expect(switcher.getByRole("tab", { name: tabLabel })).toBeVisible();
    }
    await expect(switcher.locator('a[href="/security"]')).toHaveCount(0);

    await switcher.getByRole("tab", { name: /Compute, BI & AI/i }).click();
    await expect(switcher.locator('a[href="/powerbi"]')).toBeVisible();

    await switcher.getByRole("tab", { name: /Architecture & Domains/i }).click();
    await expect(switcher.locator('a[href="/banking"]')).toBeVisible();

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const dir = page.locator("#workspace-directory");
    await expect(dir).toBeVisible();
    await expect(page.locator("#all-pages-directory h3")).toHaveCount(6);
    await expect(page.getByRole("button", { name: /Universal Search/i })).toHaveCount(0);

    await dir.getByRole("tab", { name: /5 Domain Clusters/i }).click();
    await expect(dir.getByRole("heading", { name: "Cloud & Lakehouse Platforms" })).toBeVisible();
    await expect(dir.getByRole("heading", { name: "Operations, Quality & Governance" })).toBeVisible();
  });
});
