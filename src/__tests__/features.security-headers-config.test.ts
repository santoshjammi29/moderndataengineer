// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";

vi.mock("@opennextjs/cloudflare", () => ({ initOpenNextCloudflareForDev: () => {} }));

describe("security header single-source invariants & proxy runtime behavior", () => {
  it("next.config.ts sets short expireTime=300, COOP/CORP/HSTS once, no duplicate API Cache-Control, and no legacy domains", async () => {
    const mod = await import("../../next.config");
    expect(mod.default.expireTime).toBe(300);

    const rules = await mod.default.headers!();
    const all = rules.find((r) => r.source === "/(.*)")!.headers;
    const keys = all.map((h) => h.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain("Cross-Origin-Opener-Policy");
    expect(keys).toContain("Cross-Origin-Resource-Policy");
    expect(keys).toContain("Strict-Transport-Security");

    // Ensure route-managed API paths are excluded from next.config.ts Cache-Control rules
    const sources = rules.map((r) => r.source);
    expect(sources).not.toContain("/api/customer-workers");
    expect(sources).not.toContain("/api/progress");
    expect(sources).not.toContain("/api/artifacts/manifest.json");
    const apiFallback = rules.find((r) => r.source.startsWith("/api/((?!"));
    expect(apiFallback?.source).toContain("customer-workers");
    expect(apiFallback?.source).toContain("progress");
    expect(apiFallback?.source).toContain("concepts");
    expect(apiFallback?.source).toContain("questions");
    expect(apiFallback?.source).toContain("artifacts");
    expect(apiFallback?.source).toContain("search");
    expect(apiFallback?.source).toContain("bookmarks/resolve");

    // Ensure HTML/document routes receive short 60s s-maxage Cache-Control so deploys never leave stale HTML pointing to replaced chunks
    const htmlCacheRule = rules.find((r) => r.source.startsWith("/((?!api"));
    expect(htmlCacheRule).toBeDefined();
    expect(htmlCacheRule?.headers).toEqual([
      { key: "Cache-Control", value: "public, max-age=0, s-maxage=60, stale-while-revalidate=300" },
    ]);

    const src = readFileSync(join(process.cwd(), "next.config.ts"), "utf8");
    expect(src).not.toMatch(/lakehousearchitect/);

    // Ensure customer-workers route does not duplicate X-Content-Type-Options
    const cwSrc = readFileSync(join(process.cwd(), "src/app/api/customer-workers/route.ts"), "utf8");
    expect(cwSrc).not.toMatch(/X-Content-Type-Options/);

    // Ensure wrangler.jsonc does not hardcode an unprovisioned NXDOMAIN CDN URL
    const wrangler = JSON.parse(readFileSync(join(process.cwd(), "wrangler.jsonc"), "utf8"));
    expect(wrangler.vars.NEXT_PUBLIC_CDN_URL).toBe("");
  });

  it("proxy.ts emits single-source CSP without unsafe-eval in prod, allows assets.moderndataengineer.uk, and rejects retired/server-only origins", async () => {
    const src = readFileSync(join(process.cwd(), "src/proxy.ts"), "utf8");
    expect(src).not.toMatch(/X-XSS-Protection/);
    expect(src).not.toMatch(/headers\.set\("(X-Frame-Options|Strict-Transport-Security|Referrer-Policy|Cache-Control)"/);
    expect(src).not.toMatch(/lakehousearchitect/);
    expect(src).not.toMatch(/supabase\.co|upstash\.(io|com)/);

    const prevEnv = process.env.NODE_ENV;
    vi.stubEnv("NODE_ENV", "production");
    try {
      const { addApplicationHeaders } = await import("@/proxy");
      const req = new NextRequest("https://moderndataengineer.uk/concepts", {
        headers: { "cf-connecting-ip": "203.0.113.10" },
      });
      const res = await addApplicationHeaders(req);
      const csp = res.headers.get("Content-Security-Policy") || "";
      expect(csp).not.toContain("'unsafe-eval'");
      expect(csp).toContain("https://assets.moderndataengineer.uk");
      expect(csp).toContain("worker-src 'self' blob:");
      expect(csp).toContain(
        "frame-src 'self' https://challenges.cloudflare.com https://clerk.moderndataengineer.uk https://*.clerk.accounts.dev https://*.clerk.com",
      );
      expect(csp).not.toContain("supabase.co");
      expect(csp).not.toContain("upstash");
      expect(csp).not.toContain("lakehousearchitect");
    } finally {
      vi.stubEnv("NODE_ENV", prevEnv);
    }
  });

  it("public/_headers enforces baseline security headers on static assets, removes wildcard CORS, and splits mutable HTML/manifest from immutable assets", () => {
    const headersFile = readFileSync(join(process.cwd(), "public/_headers"), "utf8");
    expect(headersFile).not.toMatch(/Access-Control-Allow-Origin:\s*\*/i);
    expect(headersFile).toContain("Strict-Transport-Security: max-age=63072000; includeSubDomains; preload");
    expect(headersFile).toContain("X-Content-Type-Options: nosniff");
    expect(headersFile).toContain("X-Frame-Options: DENY");
    expect(headersFile).toContain("Cross-Origin-Resource-Policy: same-site");
    expect(headersFile).toMatch(/\/cheatsheets\/html\/\*\s+Cache-Control: public, max-age=0, s-maxage=3600/);
    expect(headersFile).toMatch(/\/cheatsheets\/html\/\*[\s\S]*Content-Security-Policy:/);
    expect(headersFile).toMatch(/\/_artifacts\/manifest\.json\s+Cache-Control: public, max-age=60, s-maxage=300/);
  });

  it("proxy.ts enforces 429 burst rate limiting on /api/* via fallback limiter when Upstash is absent", async () => {
    const { addApplicationHeaders, resetProxyLimiterForTests } = await import("@/proxy");
    resetProxyLimiterForTests();
    const testIp = `198.51.100.${Math.floor(Math.random() * 200) + 20}`;

    let lastStatus = 200;
    let rateLimitedRes: Response | null = null;
    for (let i = 0; i < 105; i++) {
      const req = new NextRequest("https://moderndataengineer.uk/api/search?q=delta", {
        headers: { "cf-connecting-ip": testIp },
      });
      const res = await addApplicationHeaders(req);
      lastStatus = res.status;
      if (res.status === 429) {
        rateLimitedRes = res;
        break;
      }
    }

    expect(lastStatus).toBe(429);
    expect(rateLimitedRes).not.toBeNull();
    expect(rateLimitedRes!.headers.get("X-RateLimit-Limit")).toBe("100");
    expect(rateLimitedRes!.headers.get("X-RateLimit-Remaining")).toBe("0");
    expect(Number(rateLimitedRes!.headers.get("Retry-After"))).toBeGreaterThanOrEqual(1);
  });

  it("isValidCdnUrl strictly accepts https moderndataengineer.uk hosts and rejects retired/untrusted domains", async () => {
    const { isValidCdnUrl } = await import("@/lib/artifact-client");
    expect(isValidCdnUrl("https://assets.moderndataengineer.uk")).toBe(true);
    expect(isValidCdnUrl("https://moderndataengineer.uk")).toBe(true);
    expect(isValidCdnUrl("http://assets.moderndataengineer.uk")).toBe(false);
    expect(isValidCdnUrl("https://cdn.lakehousearchitect.com")).toBe(false);
    expect(isValidCdnUrl("https://evil-moderndataengineer.uk")).toBe(false);
    expect(isValidCdnUrl("")).toBe(false);
  });
});
