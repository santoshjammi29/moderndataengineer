// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

vi.mock("@opennextjs/cloudflare", () => ({ initOpenNextCloudflareForDev: () => {} }));

describe("security header single-source invariants", () => {
  it("next.config.ts emits COOP/CORP/HSTS once and no legacy domains", async () => {
    const mod = await import("../../next.config");
    const rules = await mod.default.headers!();
    const all = rules.find((r) => r.source === "/(.*)")!.headers;
    const keys = all.map((h) => h.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain("Cross-Origin-Opener-Policy");
    expect(keys).toContain("Cross-Origin-Resource-Policy");
    expect(keys).toContain("Strict-Transport-Security");
    const apiFallback = rules.find((r) => r.source.startsWith("/api/((?!"));
    expect(apiFallback?.source).toContain("concepts");
    expect(apiFallback?.source).toContain("questions");
    expect(apiFallback?.source).toContain("artifacts");
    const src = readFileSync(join(process.cwd(), "next.config.ts"), "utf8");
    expect(src).not.toMatch(/lakehousearchitect/);
  });

  it("proxy.ts no longer duplicates headers, drops X-XSS-Protection and unsafe-eval in prod", () => {
    const src = readFileSync(join(process.cwd(), "src/proxy.ts"), "utf8");
    expect(src).not.toMatch(/X-XSS-Protection/);
    expect(src).not.toMatch(/headers\.set\("(X-Frame-Options|Strict-Transport-Security|Referrer-Policy|Cache-Control)"/);
    expect(src).not.toMatch(/lakehousearchitect/);
    expect(src).not.toMatch(/supabase\.co|upstash\.(io|com)/);
    expect(src).toMatch(/isDev \? " 'unsafe-eval'" : ""/);
  });
});
