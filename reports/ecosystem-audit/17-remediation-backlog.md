# Prioritized Remediation Backlog

| Priority | ID | Repo | Description | Status |
|----------|----|------|-------------|--------|
| P0 | RB-01 | `moderndataengineer` | Search `AbortController` + request ID race fix | Done |
| P0 | RB-02 | `data-engineering-handbook` | CDC order-invariant equal `(event_ts, seq)` conflict handling | Done |
| P0 | RB-03 | `azure-databricks-project-blueprints` | Event Hubs at-least-once dedup contract | Done |
| P1 | RB-04 | `moderndataengineer` | Fix `arch-p2-t25-010` (incl. explicit StructType JSON DLQ schema) and `arch-p3-t60-010` content | Done |
| P1 | RB-05 | `moderndataengineer` | Fix duplicate React key (`visual-atlas-github-banner.tsx`) & `breadcrumbs` test `prefetch` warning | Done |
| P1 | RB-06 | `data-engineering-handbook` | Separate pure-Python skew estimator from real PySpark benchmark | Done |
| P1 | RB-07 | `data-engineering-handbook` | Generate reference whiteboards 01–12 (light + dark, 3840×2160 WebP + SVGs + `manifest.json`) | Done (24 WebP assets) |
| P1 | RB-08 | `moderndataengineer` | AST-aware duplication analyzer + review queue + backward-compatible quality metadata (`needs-correction`/`needs-review`/`verified`) | Framework Done; 2,326 individual rewrites Open |
| P1 | RB-09 | `data-engineering-handbook` | Execute `spark_skew_benchmark.py` on live PySpark 4.3.0 (`hot_key` & `null_heavy`) with `executedPlan()` | Done |
| P2 | RB-10 | `moderndataengineer` | Fix stale `.github/workflows/deploy-cloudflare.yml` refs in `README.md` & `CONTRIBUTING.md`, stabilize `seo.ts` `dateModified` | Done |
| P2 | RB-11 | `moderndataengineer` | Run `tsc`, `eslint`, full Vitest (74/74, 579/579), `content:validate`, `content:shard`, and production `npm run build` (OpenNext + `check:no-pdfs`) | Done (Playwright/Lighthouse still Open) |
| P2 | RB-12 | 7 handbook/blueprint repos | Extract long READMEs verbatim into `docs/extended-reference.md` with `../` relative link fix and concise landing READMEs | Done (0 lines lost) |
| P2 | RB-13 | `moderndataengineer` | Evaluate implementing proposed 5-pillar navigation IA in Next.js app & fix remaining `prefetch` mock warnings in `ticker` / `beginners-rail` tests | Open |
