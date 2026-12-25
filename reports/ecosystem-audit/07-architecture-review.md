# Architecture Review

## Verified Strengths
- Clear 3-repo separation of concerns:
  - `moderndataengineer`: Next.js 16.5+ App Router portal (`moderndataengineer.uk`) deployed via OpenNext + Cloudflare Workers + R2 sharded artifacts.
  - `data-engineering-handbook`: Markdown curricula, PySpark labs, 95 top-level `1376×768` WebP whiteboards + 6 new `3840×2160` light/dark reference whiteboards.
  - `azure-databricks-project-blueprints`: Standalone reference blueprints with unit tests.
- Build-time sharding (`scripts/shard-and-index.ts`) keeps `public/_artifacts` out of git while validating 13,460 assets via `content:validate`.

## Verified Gaps
- **Content template duplication**: `data_architecture.json` contains repeated boilerplate code patterns (documented in `05-duplicate-content.json`).
- **Local PySpark runtime gap**: Active `python3` lacks `pyspark` (though Homebrew `openjdk@17` 17.0.19 is installed at `/opt/homebrew/opt/openjdk@17`).
- **Website IA/UX transformation**: Proposed 5-pillar IA diagram generated (`modern-data-engineer-information-architecture.webp`); actual Next.js route/nav refactor is **Not executed**.

## Unverified
- Production Cloudflare Worker runtime behavior, R2 latency, and live telemetry were **Unverified** (local static/unit checks only).
