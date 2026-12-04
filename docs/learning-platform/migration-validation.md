# Academy candidate validation

The feature branch adds an academy across eight areas, 90 generated academy pages, a replacement home and the original workspace at `/catalogue`. Guided modules cover seven competency levels through a validated prerequisite graph. V00–V02 are runnable. Planned V03–V18 pages describe their intended outcomes and link to any relevant study material. The existing interactive tools continue serving their original URLs.

## Content reconciliation

| Content | Baseline | Candidate |
| --- | ---: | ---: |
| Concepts / domains | 921 / 14 | 921 / 14 |
| Coding drills / Databricks study cards | 419 / 100 | 419 / 100 |
| Existing learning paths / guided tracks | 13 / 15 | 13 / 15 |
| QA entries / scenarios | 7,140 / 3,307 | 7,140 / 3,307 |
| Whiteboards / runbooks | 52 / 91 | 52 / 91 |
| Academy modules / runnable project versions / reproducible incidents | 0 / 0 / 0 | 10 / 3 / 1 |
| Search catalog entries | 12,218 | 12,248 |
| Exact commented SELECT 1 study-card placeholders | 78 | 68 |

The 30 search entries consist of 10 modules, 19 project version records including planned milestones, and one incident. Four Databricks cards received source-only review and seven ran on local Spark. Of the revised cards, ten replaced exact placeholders and one corrected the existing ACID snippet.

## Tests and build

| Check | Evidence |
| --- | --- |
| Content validation | 11,368 existing records passed, plus academy prerequisite and reference validation. The separate Databricks check found 11 reviewed cards and 70 cards without substantive examples. |
| TypeScript and ESLint | TypeScript passed. ESLint passed with zero errors and 361 warnings, matching the baseline count. |
| Vitest | 533 tests passed across 65 files. |
| Playwright Chrome | 11 tests passed. Coverage included 90 academy routes, academy and legacy navigation, sampled query and fragment behavior, progress recovery after reload, keyboard selection, search detail and the synthetic project download. |
| Banking project | Four Python tests passed. The fixture, quarantine, reconciliation, replay and on-failure SQLite rollback were exercised. |
| Spark cards | Cards 21–27 passed on Spark 3.5.10 with Java 17 and matching Python 3.11 driver and worker interpreters. |
| Production build | The Next.js and OpenNext Cloudflare build and the PDF exposure gate passed. Eleven Git-only PDFs remain outside web-reachable assets. The built code has not been run on the production Worker. |

## Search and performance

The local production server returned the canonical Spark memory lesson first for “Spark OOM.” Duplicate result titles were removed within the displayed result set. Before the ranking adjustment, the first ten results included a repeated title three times and omitted the academy diagnosis. The new category can be filtered and result detail resolves to the canonical lesson page.

One first request measured 159 ms. Twenty subsequent loopback requests measured a 68 ms median and an 88 ms p95. This sample includes local HTTP latency and shared-machine load. It is not a Cloudflare latency baseline. Compressed HTML response sizes across the five sampled routes were about 17–19 KB. No Lighthouse scores were collected.

| Build artifact | Baseline | Candidate |
| --- | ---: | ---: |
| Next static assets, disk KiB | 8,848 | 8,980 |
| OpenNext assets, disk KiB | 240,484 | 240,656 |
| OpenNext server handler, bytes | 41,915,527 | 42,311,177 |

The candidate asset measurement used one current generated search index. The existing build process can accumulate multiple hash-named indexes locally if previous builds are left in its staging directories.

## Accessibility and browser coverage

Axe 4.13.0 found 34 target-size violations in the shared footer during the first candidate scan. Enlarging footer link targets eliminated the reported violations. The final scan returned zero automated violations on the dark homepage, dark knowledge map, dark V02 page, light mobile Python lesson and light mobile starting-point page. Each page had one or two checks requiring human review. Manual assistive-technology coverage, all legacy pages, all themes and a full WCAG conformance audit are still open. Playwright separately verified keyboard selection and no horizontal overflow at 390 px.

## Repository and release status

The branch is local. The production site remains on its existing deployment. Its initial sitemap and selected pages were reachable, and production Learn and Practice still use the prior redirects. All five requested companion repositories were verified as private and active. The candidate does not import their source into the academy. See the [release procedure](release-and-rollback.md), [route outcomes](route-migration-matrix.md) and [implementation ledger](implementation-ledger.md).
