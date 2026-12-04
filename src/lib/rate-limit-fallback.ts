/**
 * Defensive in-isolate fallback rate limiter.
 *
 * Used by src/proxy.ts only when the Upstash Redis limiter is NOT configured
 * (or throws). State is per Worker isolate, so this is best-effort burst
 * protection, not a global quota. It is deliberately fail-open: any internal
 * error allows the request through.
 */

export interface FallbackLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  /** Epoch milliseconds when the current window resets. */
  reset: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

export interface FallbackLimiter {
  check(key: string, now?: number): FallbackLimitResult;
  readonly size: number;
}

export function createFallbackLimiter(
  limit = 100,
  windowMs = 60_000,
  maxKeys = 5_000,
): FallbackLimiter {
  const buckets = new Map<string, Bucket>();

  function prune(now: number) {
    for (const [k, b] of buckets) {
      if (b.resetAt <= now) buckets.delete(k);
    }
    // Still too large (many distinct live keys): drop oldest insertions.
    while (buckets.size >= maxKeys) {
      const oldest = buckets.keys().next().value;
      if (oldest === undefined) break;
      buckets.delete(oldest);
    }
  }

  return {
    get size() {
      return buckets.size;
    },
    check(key: string, now: number = Date.now()): FallbackLimitResult {
      try {
        const safeKey = String(key).slice(0, 128) || "unknown";
        let bucket = buckets.get(safeKey);
        if (!bucket || bucket.resetAt <= now) {
          if (!bucket && buckets.size >= maxKeys) prune(now);
          bucket = { count: 0, resetAt: now + windowMs };
          buckets.set(safeKey, bucket);
        }
        bucket.count += 1;
        const success = bucket.count <= limit;
        return {
          success,
          limit,
          remaining: Math.max(0, limit - bucket.count),
          reset: bucket.resetAt,
        };
      } catch {
        // Fail open.
        return { success: true, limit, remaining: limit, reset: now + windowMs };
      }
    },
  };
}
