import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { createFallbackLimiter } from "@/lib/rate-limit-fallback";

let ratelimitInstance: Ratelimit | null = null;
const fallbackLimiter = createFallbackLimiter(100, 60_000);
let warnedFallback = false;

function getRatelimit(): Ratelimit | null {
  if (
    !ratelimitInstance &&
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    try {
      ratelimitInstance = new Ratelimit({
        redis: new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        }),
        limiter: Ratelimit.slidingWindow(100, "1 m"),
        prefix: "rl:api",
      });
    } catch {
      ratelimitInstance = null;
    }
  }
  return ratelimitInstance;
}

export function resetProxyLimiterForTests() {
  ratelimitInstance = null;
}

export async function addApplicationHeaders(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // 1. Edge API Rate Limiting (100 req/min per IP)
  if (pathname.startsWith("/api/")) {
    const rl = getRatelimit();
    const ip =
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "127.0.0.1";
    let result: { success: boolean; limit: number; remaining: number; reset: number } | null = null;
    if (rl) {
      try {
        result = await rl.limit(ip);
      } catch (err) {
        console.warn("[proxy] Upstash rate limit failed, using in-isolate fallback:", err);
      }
    }
    if (!result) {
      if (!rl && !warnedFallback) {
        warnedFallback = true;
        console.warn("[proxy] Upstash not configured; using best-effort in-isolate rate limiter");
      }
      try {
        result = fallbackLimiter.check(ip);
      } catch {
        result = null; // fail open
      }
    }
    if (result && !result.success) {
      const { limit, remaining, reset } = result;
      return new NextResponse(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "X-RateLimit-Limit": String(limit),
          "X-RateLimit-Remaining": String(remaining),
          "X-RateLimit-Reset": String(reset),
          "Retry-After": String(Math.max(1, Math.ceil((reset - Date.now()) / 1000))),
        },
      });
    }
  }

  const country = request.headers.get("cf-ipcountry") || "US";
  const city = request.headers.get("cf-ipcity") || "Global";
  const region = request.headers.get("cf-region") || request.headers.get("cf-region-code") || "Edge";

  const cfRay = request.headers.get("cf-ray");
  const edgeNode =
    process.env.CF_REGION ||
    (cfRay ? `cf-${cfRay.split("-").pop()?.toLowerCase() || "edge"}` : undefined) ||
    `${country.toLowerCase()}-cloudflare-edge`;

  // NOTE: Static/ISR pages on OpenNext/Cloudflare cannot receive per-request
  // nonces, so inline scripts (theme-init, JSON-LD, speculationrules) still need
  // 'unsafe-inline'. 'unsafe-eval' is only allowed in development (HMR).
  const isDev = process.env.NODE_ENV !== "production";
  const cspPolicy = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com https://static.cloudflareinsights.com https://clerk.moderndataengineer.uk https://*.clerk.accounts.dev https://*.clerk.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://moderndataengineer.uk https://www.moderndataengineer.uk https://assets.moderndataengineer.uk https://raw.githubusercontent.com https://img.clerk.com https://challenges.cloudflare.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://assets.moderndataengineer.uk https://challenges.cloudflare.com https://cloudflareinsights.com https://*.cloudflareinsights.com https://clerk.moderndataengineer.uk https://*.clerk.accounts.dev https://*.clerk.com",
    "worker-src 'self' blob:",
    "frame-src 'self' https://challenges.cloudflare.com https://clerk.moderndataengineer.uk https://*.clerk.accounts.dev https://*.clerk.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  const response = NextResponse.next();

  response.headers.set("x-geo-country", country);
  response.headers.set("x-geo-city", city);
  response.headers.set("x-geo-region", region);
  response.headers.set("x-edge-node", edgeNode);

  // Route-specific Cache-Control is set in individual route handlers / next.config.ts,
  // and security headers (HSTS, X-Frame-Options, COOP, CORP, ...) are set once in next.config.ts.
  response.headers.set("Content-Security-Policy", cspPolicy);

  return response;
}

const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

export default clerkConfigured
  ? clerkMiddleware(async (_auth, request) => await addApplicationHeaders(request))
  : addApplicationHeaders;

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_artifacts/|favicon.ico|diagrams/).*)",
  ],
};
