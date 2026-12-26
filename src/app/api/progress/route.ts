import { NextResponse } from "next/server";
import { edgeCache } from "@/lib/redis";
import { readBoundedJson } from "@/lib/request-body";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";

export const runtime = "nodejs";

const MAX_PROGRESS_BODY_BYTES = 65_536; // 64 KB cap to protect Upstash Redis memory
const MAX_PROGRESS_KEYS = 500;
const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0, must-revalidate",
} as const;

const progressSchema = z.object({
  userId: z.string().min(3).max(128),
  progress: z
    .record(z.string().max(128), z.any())
    .refine((obj) => Object.keys(obj).length <= MAX_PROGRESS_KEYS, {
      message: `Progress record exceeds maximum key count (${MAX_PROGRESS_KEYS}).`,
    }),
}).strict();

function progressJson(body: unknown, status = 200, extraHeaders?: Record<string, string>) {
  return NextResponse.json(body, {
    status,
    headers: { ...NO_STORE_HEADERS, ...extraHeaders },
  });
}

interface StoredProgressRecord {
  ownerTokenHash?: string;
  clerkUserId?: string;
  data: any;
  updatedAt: string;
}

// Constant-time hex digest comparison (runtime-agnostic for Node.js & Cloudflare Workers)
function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

// Compute deterministic SHA-256 hash for token verification
async function hashSecretToken(token: string): Promise<string> {
  const encoder = new TextEncoder();
  const pepper = process.env.PROGRESS_TOKEN_PEPPER || "salt_dataprep_progress_";
  const data = encoder.encode(`${pepper}${token}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  const customToken = request.headers.get("x-progress-token");
  if (customToken) {
    return customToken.trim();
  }
  return null;
}

async function getClerkUserId(): Promise<string | null> {
  try {
    const { userId } = await auth();
    return userId || null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const startTime = Date.now();
  const { searchParams } = new URL(request.url);
  const requestedUserId = searchParams.get("userId")?.trim() || "";

  if (requestedUserId.length < 3 || requestedUserId.length > 128) {
    return progressJson(
      { success: false, error: "Valid userId parameter (3–128 chars) is required." },
      400
    );
  }

  const clerkUserId = await getClerkUserId();
  const bearerToken = extractBearerToken(request);

  // If user is authenticated via Clerk, allow direct access to their own data
  const isClerkOwner = clerkUserId && clerkUserId === requestedUserId;

  if (!isClerkOwner && !bearerToken) {
    return progressJson(
      { success: false, error: "Unauthorized: Missing authorization credentials." },
      401
    );
  }

  const cacheKey = `user_progress:${requestedUserId}`;

  try {
    const rawRecord = await edgeCache.get(cacheKey);

    if (!rawRecord) {
      return progressJson(
        {
          success: true,
          data: null,
          edgeRegion: request.headers.get("cf-ray")?.split("-").pop() || process.env.CF_REGION || "edge",
        },
        200,
        { "X-Edge-Sync-Latency": "<100ms" }
      );
    }

    // Enforce strict ownership verification on all stored records
    const isObjectRecord = typeof rawRecord === "object" && rawRecord !== null;
    const hasValidOwnership =
      isObjectRecord &&
      "data" in (rawRecord as Record<string, any>) &&
      Boolean(
        (rawRecord as Record<string, any>).ownerTokenHash ||
        (rawRecord as Record<string, any>).clerkUserId
      );

    // If an unverified legacy record exists in cache without ownership bounds,
    // deny unauthenticated read access completely to prevent bypass vulnerabilities.
    if (!hasValidOwnership) {
      return progressJson(
        {
          success: false,
          error: "Forbidden: Unverified progress record requires owner authentication update.",
        },
        403
      );
    }

    const record = rawRecord as StoredProgressRecord;

    // Verify ownership
    if (record.clerkUserId && record.clerkUserId !== clerkUserId) {
      return progressJson(
        { success: false, error: "Forbidden: You do not own this progress record." },
        403
      );
    }

    if (record.ownerTokenHash) {
      if (!bearerToken) {
        return progressJson(
          { success: false, error: "Forbidden: Missing progress authorization token." },
          403
        );
      }
      const providedHash = await hashSecretToken(bearerToken);
      if (!timingSafeEqualHex(providedHash, record.ownerTokenHash)) {
        return progressJson(
          { success: false, error: "Forbidden: Invalid authorization token for this userId." },
          403
        );
      }
    }

    return progressJson(
      {
        success: true,
        data: record.data || null,
        edgeRegion: request.headers.get("cf-ray")?.split("-").pop() || process.env.CF_REGION || "edge",
      },
      200,
      { "X-Edge-Sync-Latency": `${Date.now() - startTime}ms` }
    );
  } catch (error: any) {
    console.error("[progress/GET] Internal error:", error);
    return progressJson(
      { success: false, error: "Internal server error" },
      500
    );
  }
}

export async function POST(request: Request) {
  const startTime = Date.now();
  try {
    const bodyResult = await readBoundedJson<unknown>(
      request,
      MAX_PROGRESS_BODY_BYTES,
      "Progress payload"
    );
    if (!bodyResult.ok) {
      return progressJson(
        { success: false, error: bodyResult.error },
        bodyResult.status
      );
    }
    const rawBody = bodyResult.data;
    const parseResult = progressSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return progressJson(
        { success: false, error: "Invalid payload schema.", issues: parseResult.error.format() },
        400
      );
    }

    const { userId: requestedUserId, progress } = parseResult.data;
    const clerkUserId = await getClerkUserId();
    const bearerToken = extractBearerToken(request);

    // If signed into Clerk, target user ID defaults to Clerk user ID
    const effectiveUserId = clerkUserId || requestedUserId;
    const isClerkAuth = Boolean(clerkUserId);

    if (!isClerkAuth && !bearerToken) {
      return progressJson(
        { success: false, error: "Unauthorized: Missing authorization credentials." },
        401
      );
    }

    const cacheKey = `user_progress:${effectiveUserId}`;
    const existingRaw = await edgeCache.get(cacheKey);

    let tokenHashToStore: string | undefined;
    if (bearerToken) {
      tokenHashToStore = await hashSecretToken(bearerToken);
    }

    if (existingRaw && typeof existingRaw === "object") {
      const existing = existingRaw as StoredProgressRecord;
      const hasValidOwnership = Boolean(existing.clerkUserId || existing.ownerTokenHash);
      if (!hasValidOwnership) {
        return progressJson(
          {
            success: false,
            error: "Forbidden: Unverified progress record requires owner authentication update.",
          },
          403
        );
      }
      if (existing.clerkUserId && existing.clerkUserId !== clerkUserId) {
        return progressJson(
          { success: false, error: "Forbidden: You do not own this progress record." },
          403
        );
      }
      if (
        existing.ownerTokenHash &&
        (!tokenHashToStore || !timingSafeEqualHex(tokenHashToStore, existing.ownerTokenHash))
      ) {
        return progressJson(
          { success: false, error: "Forbidden: Invalid authorization token for this userId." },
          403
        );
      }
    }

    const recordToStore: StoredProgressRecord = {
      ...(clerkUserId ? { clerkUserId } : {}),
      ...(tokenHashToStore ? { ownerTokenHash: tokenHashToStore } : {}),
      data: progress,
      updatedAt: new Date().toISOString(),
    };

    // TTL 30 days (2592000 seconds)
    await edgeCache.set(cacheKey, recordToStore, { ex: 2592000 });

    return progressJson(
      {
        success: true,
        syncedAt: recordToStore.updatedAt,
        userId: effectiveUserId,
      },
      200,
      { "X-Edge-Sync-Latency": `${Date.now() - startTime}ms` }
    );
  } catch (error: any) {
    console.error("[progress/POST] Internal error:", error);
    return progressJson(
      { success: false, error: "Internal server error" },
      500
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedUserId = searchParams.get("userId")?.trim() || "";
    const clerkUserId = await getClerkUserId();
    const bearerToken = extractBearerToken(request);
    const effectiveUserId = clerkUserId || requestedUserId;

    if (!effectiveUserId || (!clerkUserId && !bearerToken)) {
      return progressJson(
        { success: false, error: "Unauthorized: Missing authorization credentials." },
        401
      );
    }
    if (effectiveUserId.length < 3 || effectiveUserId.length > 128) {
      return progressJson(
        { success: false, error: "Valid userId parameter (3–128 chars) is required." },
        400
      );
    }

    const cacheKey = `user_progress:${effectiveUserId}`;
    const existingRaw = await edgeCache.get(cacheKey);
    if (existingRaw && typeof existingRaw === "object") {
      const existing = existingRaw as StoredProgressRecord;
      const hasValidOwnership = Boolean(existing.clerkUserId || existing.ownerTokenHash);
      if (!hasValidOwnership) {
        return progressJson(
          {
            success: false,
            error: "Forbidden: Unverified progress record requires owner authentication update.",
          },
          403
        );
      }
      if (existing.clerkUserId && existing.clerkUserId !== clerkUserId) {
        return progressJson({ success: false, error: "Forbidden." }, 403);
      }
      if (existing.ownerTokenHash) {
        const tokenHash = bearerToken ? await hashSecretToken(bearerToken) : undefined;
        if (!tokenHash || !timingSafeEqualHex(tokenHash, existing.ownerTokenHash)) {
          return progressJson({ success: false, error: "Forbidden." }, 403);
        }
      }
    }

    await edgeCache.del(cacheKey);
    return progressJson({
      success: true,
      deleted: true,
    });
  } catch (error) {
    console.error("[progress/DELETE] Internal error:", error);
    return progressJson({ success: false, error: "Internal server error" }, 500);
  }
}
