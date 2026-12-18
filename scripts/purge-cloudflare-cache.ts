/**
 * Best-effort Cloudflare Zone Cache Purge after Worker deployment.
 *
 * Ensures cached HTML/headers at the Cloudflare edge (e.g. legacy s-maxage=31536000
 * responses) are evicted immediately when a new Worker version is deployed.
 * Gracefully warns (exit 0) when CLOUDFLARE_API_TOKEN is absent or lacks
 * Zone.Cache Purge permission so deployments are never blocked.
 */

const CF_API = "https://api.cloudflare.com/client/v4";
const ZONE_NAME = process.env.CLOUDFLARE_ZONE_NAME || "moderndataengineer.uk";

async function resolveZoneId(token: string): Promise<string | null> {
  if (process.env.CLOUDFLARE_ZONE_ID) {
    return process.env.CLOUDFLARE_ZONE_ID.trim();
  }
  const res = await fetch(`${CF_API}/zones?name=${encodeURIComponent(ZONE_NAME)}&status=active`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return null;
  const body = (await res.json()) as { success?: boolean; result?: Array<{ id?: string }> };
  return body.success && body.result?.[0]?.id ? body.result[0].id : null;
}

async function main() {
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!token) {
    console.log("[cf:purge-cache] CLOUDFLARE_API_TOKEN not set; skipping automatic edge cache purge.");
    return;
  }

  try {
    const zoneId = await resolveZoneId(token);
    if (!zoneId) {
      console.warn(
        `[cf:purge-cache] Could not resolve Cloudflare zone ID for ${ZONE_NAME} (set CLOUDFLARE_ZONE_ID or grant Zone:Read + Cache Purge). Skipping.`,
      );
      return;
    }

    const res = await fetch(`${CF_API}/zones/${encodeURIComponent(zoneId)}/purge_cache`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ purge_everything: true }),
      signal: AbortSignal.timeout(15_000),
    });

    const payload = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      errors?: Array<{ message?: string }>;
    };

    if (!res.ok || payload.success === false) {
      const msg = payload.errors?.map((e) => e.message).filter(Boolean).join("; ") || `HTTP ${res.status}`;
      console.warn(`[cf:purge-cache] Edge cache purge skipped/denied (${msg}). Grant Cache Purge on the API token to enable.`);
      return;
    }

    console.log(`[cf:purge-cache] Purged Cloudflare edge cache for zone ${ZONE_NAME} (${zoneId}).`);
  } catch (err) {
    console.warn("[cf:purge-cache] Non-fatal error while purging Cloudflare cache:", err instanceof Error ? err.message : err);
  }
}

void main();
