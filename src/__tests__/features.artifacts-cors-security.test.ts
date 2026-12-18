// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { GET, OPTIONS } from "@/app/api/artifacts/[...path]/route";
import { NextRequest } from "next/server";

describe("Artifacts API CORS Restrictions (BUG-17)", () => {
  it("blocks or denies wildcard origin on unauthorized origins", async () => {
    const request = new NextRequest(
      new Request("http://localhost:3000/api/artifacts/manifest.json", {
        headers: {
          origin: "https://evil-hacker.com",
        },
      })
    );

    const response = await GET(request, {
      params: Promise.resolve({ path: ["manifest.json"] }),
    });

    const allowOrigin = response.headers.get("Access-Control-Allow-Origin");
    expect(allowOrigin).toBeNull();
    expect(allowOrigin).not.toBe("*");
    if (response.status === 200) {
      expect(response.headers.get("Vary")).toContain("Origin");
    }
  });

  it("reflects allowed origins for moderndataengineer.uk", async () => {
    const request = new NextRequest(
      new Request("http://localhost:3000/api/artifacts/manifest.json", {
        headers: {
          origin: "https://moderndataengineer.uk",
        },
      })
    );

    const response = await GET(request, {
      params: Promise.resolve({ path: ["manifest.json"] }),
    });

    const allowOrigin = response.headers.get("Access-Control-Allow-Origin");
    if (response.status === 200) {
      expect(allowOrigin).toBe("https://moderndataengineer.uk");
      expect(response.headers.get("Vary")).toBe("Origin");
    }
  });

  it("does not allow the retired lakehousearchitect.com origins", async () => {
    const request = new NextRequest(
      new Request("http://localhost:3000/api/artifacts/manifest.json", {
        headers: { origin: "https://lakehousearchitect.com" },
      })
    );
    const response = await GET(request, {
      params: Promise.resolve({ path: ["manifest.json"] }),
    });
    expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });

  it("handles OPTIONS preflight for allowed origins", async () => {
    const request = new NextRequest(
      new Request("http://localhost:3000/api/artifacts/manifest.json", {
        method: "OPTIONS",
        headers: {
          origin: "https://moderndataengineer.uk",
        },
      })
    );

    const response = await OPTIONS(request);
    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("https://moderndataengineer.uk");
    expect(response.headers.get("Access-Control-Allow-Methods")).toContain("GET");
  });

  it("blocks path traversal attacks attempting to escape base dir (NEW-BUG-04)", async () => {
    // 1. Direct parent directory traversal attempt
    const traversalReq1 = new NextRequest(
      new Request("http://localhost:3000/api/artifacts/../../package.json")
    );
    const res1 = await GET(traversalReq1, {
      params: Promise.resolve({ path: ["..", "..", "package.json"] }),
    });
    expect(res1.status).toBe(400);
    const body1 = await res1.json();
    expect(body1.error).toContain("Path traversal");

    // 2. Encoded dot-dot-slash attempt
    const traversalReq2 = new NextRequest(
      new Request("http://localhost:3000/api/artifacts/%2e%2e/%2e%2e/package.json")
    );
    const res2 = await GET(traversalReq2, {
      params: Promise.resolve({ path: ["%2e%2e", "%2e%2e", "package.json"] }),
    });
    expect(res2.status).toBe(400);

    // 3. Absolute path injection attempt
    const traversalReq3 = new NextRequest(
      new Request("http://localhost:3000/api/artifacts/etc/passwd")
    );
    const res3 = await GET(traversalReq3, {
      params: Promise.resolve({ path: ["..", "etc", "passwd"] }),
    });
    expect(res3.status).toBe(400);

    // 4. Malformed URI encoding returns 400 (not 500 URIError)
    const malformedReq = new NextRequest(
      new Request("http://localhost:3000/api/artifacts/manifest.json")
    );
    const res4 = await GET(malformedReq, {
      params: Promise.resolve({ path: ["%E0%A4%A"] }),
    });
    expect(res4.status).toBe(400);
  });

  it("/api/bookmarks/resolve rejects oversized IDs and payloads", async () => {
    const { POST } = await import("@/app/api/bookmarks/resolve/route");
    const badIdRes = await POST(
      new Request("http://localhost:3000/api/bookmarks/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: ["a".repeat(500)] }),
      })
    );
    expect(badIdRes.status).toBe(400);

    const bigBodyRes = await POST(
      new Request("http://localhost:3000/api/bookmarks/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: ["x"], pad: "y".repeat(20_000) }),
      })
    );
    expect(bigBodyRes.status).toBe(413);
  });

  it("strips wildcard Access-Control-Allow-Origin injected by Cloudflare env.ASSETS.fetch on untrusted origins", async () => {
    vi.doMock("@opennextjs/cloudflare", () => ({
      getCloudflareContext: async () => ({
        env: {
          ASSETS: {
            fetch: async () =>
              new Response(JSON.stringify({ ok: true }), {
                status: 200,
                headers: {
                  "Access-Control-Allow-Origin": "*",
                  "X-Frame-Options": "DENY",
                  ETag: '"v1"',
                },
              }),
          },
        },
        ctx: { waitUntil: () => {} },
      }),
    }));
    try {
      vi.resetModules();
      const { GET: mockedGet } = await import("@/app/api/artifacts/[...path]/route");
      const untrustedRes = await mockedGet(
        new NextRequest(
          new Request("https://moderndataengineer.uk/api/artifacts/manifest.json", {
            headers: { origin: "https://evil.example.com" },
          }),
        ),
        { params: Promise.resolve({ path: ["manifest.json"] }) },
      );
      expect(untrustedRes.status).toBe(200);
      expect(untrustedRes.headers.get("Access-Control-Allow-Origin")).toBeNull();
      expect(untrustedRes.headers.get("Vary")).toBe("Origin");
      // Security headers from public/_headers must not be copied onto route responses (prevents DENY, DENY duplication)
      expect(untrustedRes.headers.get("X-Frame-Options")).toBeNull();
      expect(untrustedRes.headers.get("etag")).toBe('"v1"');

      const noOriginRes = await mockedGet(
        new NextRequest(new Request("https://moderndataengineer.uk/api/artifacts/manifest.json")),
        { params: Promise.resolve({ path: ["manifest.json"] }) },
      );
      expect(noOriginRes.status).toBe(200);
      expect(noOriginRes.headers.get("Access-Control-Allow-Origin")).toBeNull();
      expect(noOriginRes.headers.get("Vary")).toBe("Origin");

      const trustedRes = await mockedGet(
        new NextRequest(
          new Request("https://moderndataengineer.uk/api/artifacts/manifest.json", {
            headers: { origin: "https://moderndataengineer.uk" },
          }),
        ),
        { params: Promise.resolve({ path: ["manifest.json"] }) },
      );
      expect(trustedRes.status).toBe(200);
      expect(trustedRes.headers.get("Access-Control-Allow-Origin")).toBe("https://moderndataengineer.uk");
    } finally {
      vi.doUnmock("@opennextjs/cloudflare");
      vi.resetModules();
    }
  });
});
