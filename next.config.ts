import type { NextConfig } from "next";
import path from "path";
import bundleAnalyzer from "@next/bundle-analyzer";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

// Optional bundle analyzer wrapper
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  // Cap static HTML edge s-maxage to 1h (matches PLATFORM_CONFIG.caching.edgeMaxAge) instead of Next's 1-year default.
  expireTime: 3600,
  webpack: (config) => {
    config.devtool = false;
    return config;
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "sonner", "@tanstack/react-virtual"],
    agentUpgrade: "security",
  },
  images: {
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "assets.moderndataengineer.uk",
      },
    ],
  },
  outputFileTracingExcludes: {
    "*": [
      "./content/**/*",
      "./scripts/**/*",
      "./.build-artifacts/**/*",
      "./.git/**/*",
      "./node_modules/@swc/core-linux-x64-gnu/**/*",
      "./node_modules/@swc/core-linux-x64-musl/**/*",
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          // allow-popups keeps Clerk OAuth popups working; CORP same-site covers apex + www + clerk subdomain.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Cross-Origin-Resource-Policy", value: "same-site" },
        ],
      },
      {
        source: "/diagrams/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, stale-while-revalidate=86400, immutable" },
        ],
      },
      // Cap static HTML/document edge s-maxage to 1h (Next.js 16 emits s-maxage=31536000 when
      // revalidate=false unless Cache-Control is already present on the response via next.config).
      {
        source: "/((?!api(?:/|$)|_next/|diagrams/|_artifacts/|cheatsheets/).*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" },
        ],
      },
      // Route handlers set their own authoritative Cache-Control for customer-workers, progress,
      // artifacts, concepts, questions, search, and bookmarks/resolve; only catch other /api/ paths here.
      {
        source: "/api/((?!customer-workers|progress|artifacts|concepts|questions|search|bookmarks/resolve).*)",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.moderndataengineer.uk",
          },
        ],
        destination: "https://moderndataengineer.uk/:path*",
        permanent: true,
      },
      {
        source: "/security.txt",
        destination: "/.well-known/security.txt",
        permanent: true,
      },
      {
        source: "/learn",
        destination: "/guided-learning",
        permanent: true,
      },
      {
        source: "/plan",
        destination: "/guided-learning?tab=curricula",
        permanent: true,
      },
      {
        source: "/goal",
        destination: "/studio",
        permanent: true,
      },
      {
        source: "/boost",
        destination: "/qa-prep",
        permanent: true,
      },
      {
        source: "/sql-study-guide",
        destination: "/sql",
        permanent: true,
      },
      {
        source: "/browser",
        destination: "/search-topics",
        permanent: true,
      },
      {
        source: "/chrome-devtools",
        destination: "/concepts",
        permanent: false,
      },
      {
        source: "/concepts/glossary",
        destination: "/concepts",
        permanent: true,
      },
      {
        source: "/concepts/overview",
        destination: "/concepts",
        permanent: true,
      },
      {
        source: "/concepts/mindmap",
        destination: "/concepts?tab=mindmap",
        permanent: true,
      },
      {
        source: "/concepts/all",
        destination: "/concepts?tab=concepts",
        permanent: true,
      },
      {
        source: "/prep",
        destination: "/qa-prep",
        permanent: true,
      },
      {
        source: "/practice",
        destination: "/code-practice",
        permanent: true,
      },
      {
        source: "/blueprints",
        destination: "/whiteboards",
        permanent: true,
      },
      {
        source: "/repos",
        destination: "/repositories",
        permanent: true,
      },
      {
        source: "/deployments",
        destination: "/studio",
        permanent: true,
      },
      {
        source: "/mindmap",
        destination: "/concepts?view=mindmap",
        permanent: true,
      },
      {
        source: "/learning-paths",
        destination: "/guided-learning?tab=curricula",
        permanent: true,
      },
      {
        source: "/spark-catalyst",
        destination: "/spark-engine?tab=catalyst",
        permanent: true,
      },
      {
        source: "/spark-engine/catalyst",
        destination: "/spark-engine?tab=catalyst",
        permanent: true,
      },
      {
        source: "/visualizer",
        destination: "/spark-engine?tab=catalyst",
        permanent: true,
      },
      {
        source: "/spark-visualizer",
        destination: "/spark-engine?tab=catalyst",
        permanent: true,
      },
      {
        source: "/scenarios",
        destination: "/architecture?tab=scenarios",
        permanent: true,
      },
      {
        source: "/system-design",
        destination: "/architecture?tab=scenarios",
        permanent: true,
      },
      {
        source: "/runbooks",
        destination: "/cheat-sheet",
        permanent: true,
      },
      {
        source: "/cheatsheets",
        destination: "/cheat-sheet",
        permanent: true,
      },
      {
        source: "/cheatsheet",
        destination: "/cheat-sheet",
        permanent: true,
      },
      {
        source: "/cheat-sheets",
        destination: "/cheat-sheet",
        permanent: true,
      },
      {
        source: "/pdf",
        destination: "/cheat-sheet",
        permanent: true,
      },
      {
        source: "/pdfs",
        destination: "/cheat-sheet",
        permanent: true,
      },
      {
        source: "/downloads",
        destination: "/cheat-sheet",
        permanent: true,
      },
      {
        source: "/lifecycle",
        destination: "/dataops?tab=lifecycle",
        permanent: true,
      },
      {
        source: "/ci-cd",
        destination: "/dataops",
        permanent: true,
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
