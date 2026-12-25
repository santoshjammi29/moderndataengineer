# Before vs After Comparison

| Area | Before | After |
|------|--------|-------|
| `arch-p2-t25-010` (UC Audit → SIEM) | Unrelated Delta compaction snippet; later Round 2 had fragile `spark.createDataFrame(failed)` inference | Accurate `system.access.audit` export with deterministic `siem_event_id`, explicit `StructType` JSON-envelope DLQ schema, limitations, failure table, SQL validation, and `reviewStatus: "verified"` |
| `arch-p3-t60-010` (Airflow → Jira/ServiceNow) | Generic `ResilientOrchestrationPipeline` stub | `IncidentLifecycleRouter` with correlation-key dedup, retry ignore, auto-resolve, limitations, validation, and `reviewStatus: "verified"` |
| Duplicate content visibility (`data_architecture.json`) | 2,000+ templated clones indistinguishable from verified material | Reusable AST-aware analyzer (`scripts/analyze-content-duplication.py`) + `content-review-queue.json`; 2,326 records honestly tagged `needs-correction`, 356 `needs-review`, 2 `verified` (0 records deleted) |
| `CommandPaletteModal` & Vitest warnings | Search race condition; duplicate React key in `visual-atlas-github-banner.tsx`; `prefetch={false}` warning in `breadcrumbs` test | `AbortController` + request-ID guard; unique `item.name` key; `prefetch` stripped in breadcrumbs mock (74/74 files, 579/579 tests pass) |
| `e2e_skew_salting_benchmark` | 26-line pure-Python estimator labeled as Spark benchmark | Split into pure-Python estimator + real `spark_skew_benchmark.py` verified on PySpark 4.3.0 `local[*]` for BOTH `hot_key` and `null_heavy` with `AdaptiveSparkPlan isFinalPlan=true` |
| Reference Whiteboards (`data-engineering-handbook`) | 0 ecosystem reference diagrams | 12 complete light + dark pairs (**24** `3840×2160` RIFF/WEBP files + 24 editable SVGs + `manifest.json`) in `assets/whiteboards/ecosystem-reference/` |
| Long READMEs (7 cloned repos) | 467–1,003 lines each (38–100 KB) | Concise 92–151 line landing READMEs with full content extracted verbatim to `docs/extended-reference.md` (0 lines lost; relative links prefixed with `../`) |
| SEO & Workflow Refs (`moderndataengineer`) | Stale `deploy-cloudflare.yml` in `README.md` & `CONTRIBUTING.md`; `new Date().toISOString()` in `seo.ts` `TechArticle` | Updated to `ci-cd.yml`; stable `DEFAULT_CONTENT_MODIFIED` constant in `seo.ts`; full `npm run build` (OpenNext + `check:no-pdfs`) passing |
