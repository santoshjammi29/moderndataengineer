// @vitest-environment node
import { describe, it, expect } from "vitest";
import { GET } from "@/app/api/concepts/route";

describe("/api/concepts input validation", () => {
  it("returns the full list by default", async () => {
    const res = await GET(new Request("http://localhost:3000/api/concepts"));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.data.length).toBe(body.total);
    expect(body.total).toBeGreaterThan(0);
  });

  it("applies an optional limit and ignores invalid ones", async () => {
    const r1 = await (await GET(new Request("http://localhost:3000/api/concepts?limit=5"))).json();
    expect(r1.data.length).toBe(5);
    const r2 = await (await GET(new Request("http://localhost:3000/api/concepts?limit=abc"))).json();
    expect(r2.data.length).toBe(r2.total);
    const r3 = await (await GET(new Request("http://localhost:3000/api/concepts?limit=-3"))).json();
    expect(r3.data.length).toBe(r3.total);
  });

  it("truncates oversized query strings instead of scanning with them", async () => {
    const q = "a".repeat(100_000);
    const res = await GET(new Request(`http://localhost:3000/api/concepts?q=${q}`));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.total).toBe(0);
  });

  it("handles oversized id/category safely", async () => {
    const big = "z".repeat(5000);
    const r1 = await GET(new Request(`http://localhost:3000/api/concepts?id=${big}`));
    expect((await r1.json()).success).toBe(false);
    const r2 = await GET(new Request(`http://localhost:3000/api/concepts?category=${big}`));
    expect((await r2.json()).total).toBe(0);
  });
});
