import { describe, it, expect, vi } from "vitest";

vi.mock("next/font/google", () => ({
  DM_Sans: () => ({ variable: "--font-dm-sans", className: "font-dm-sans" }),
  Inter: () => ({ variable: "--font-inter", className: "font-inter" }),
  JetBrains_Mono: () => ({ variable: "--font-mono", className: "font-mono" }),
}));

import { getCloudflareAnalyticsBeacon } from "@/lib/analytics";
import { metadata } from "@/app/layout";

describe("layout metadata & share cards", () => {
  it("uses /og-image.png (1200x675) for OpenGraph and Twitter cards", () => {
    const ogImages = Array.isArray(metadata.openGraph?.images)
      ? metadata.openGraph.images
      : metadata.openGraph?.images
        ? [metadata.openGraph.images]
        : [];
    expect(ogImages.length).toBeGreaterThan(0);
    const first = ogImages[0] as { url: string; width?: number; height?: number };
    expect(first.url).toBe("/og-image.png");
    expect(first.width).toBe(1200);
    expect(first.height).toBe(675);

    const twImages = Array.isArray(metadata.twitter?.images)
      ? metadata.twitter.images
      : metadata.twitter?.images
        ? [metadata.twitter.images]
        : [];
    expect(twImages).toContain("/og-image.png");
  });

  it("advertises /feed.xml RSS auto-discovery in alternates.types", () => {
    expect(metadata.alternates?.types?.["application/rss+xml"]).toBe("/feed.xml");
  });
});

describe("getCloudflareAnalyticsBeacon", () => {
  it("returns null when token is undefined, empty, or whitespace", () => {
    expect(getCloudflareAnalyticsBeacon(undefined)).toBeNull();
    expect(getCloudflareAnalyticsBeacon("")).toBeNull();
    expect(getCloudflareAnalyticsBeacon("   \t\n ")).toBeNull();
  });

  it("returns valid JSON beacon string when token is provided", () => {
    expect(getCloudflareAnalyticsBeacon("  abc123token  ")).toBe('{"token":"abc123token"}');
  });
});
