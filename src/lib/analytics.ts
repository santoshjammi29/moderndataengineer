/**
 * Builds the JSON string for Cloudflare Web Analytics' `data-cf-beacon` attribute.
 * Returns `null` when the token is unset or whitespace-only so no beacon renders.
 */
export function getCloudflareAnalyticsBeacon(token?: string): string | null {
  const trimmed = token?.trim();
  if (!trimmed) {
    return null;
  }
  return JSON.stringify({ token: trimmed });
}
