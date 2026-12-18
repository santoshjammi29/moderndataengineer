import { describe, it, expect } from "vitest";
import { createFallbackLimiter } from "@/lib/rate-limit-fallback";

describe("fallback rate limiter", () => {
  it("allows up to the limit then blocks", () => {
    const rl = createFallbackLimiter(3, 1000);
    expect(rl.check("a", 0).success).toBe(true);
    expect(rl.check("a", 1).success).toBe(true);
    const third = rl.check("a", 2);
    expect(third.success).toBe(true);
    expect(third.remaining).toBe(0);
    expect(rl.check("a", 3).success).toBe(false);
  });

  it("isolates keys and resets after the window", () => {
    const rl = createFallbackLimiter(1, 1000);
    expect(rl.check("a", 0).success).toBe(true);
    expect(rl.check("a", 10).success).toBe(false);
    expect(rl.check("b", 10).success).toBe(true);
    expect(rl.check("a", 1001).success).toBe(true);
  });

  it("bounds memory by evicting when maxKeys is reached", () => {
    const rl = createFallbackLimiter(5, 1000, 10);
    for (let i = 0; i < 100; i++) rl.check(`k${i}`, 0);
    expect(rl.size).toBeLessThanOrEqual(10);
  });

  it("handles empty and oversized keys without throwing", () => {
    const rl = createFallbackLimiter(5, 1000);
    expect(rl.check("", 0).success).toBe(true);
    expect(rl.check("x".repeat(10_000), 0).success).toBe(true);
  });
});
