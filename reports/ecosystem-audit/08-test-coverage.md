# Test Coverage Report

## Executed in This Batch
| Repo | Command | Result |
|------|---------|--------|
| `moderndataengineer` | `npx vitest run src/__tests__/features.search-race-condition.test.tsx` | **3/3 passed**, 0 stderr warnings |
| `moderndataengineer` | `npm run content:validate` | **Passed** (2,176 Concepts, 3,591 Scenarios, 7,693 QA = 13,460 assets, 0 errors) |
| `moderndataengineer` | `npm run content:shard` | **Passed** (14,393 searchable items, catalog regenerated) |
| `moderndataengineer` | `npx tsc --noEmit` | **Exit 0** |
| `data-engineering-handbook` | `uv run --with pytest pytest pyspark/tests/test_e2e_projects.py pyspark/tests/test_skew_benchmark.py -v` | **13/13 passed in 0.01s** |
| `data-engineering-handbook` | `python3 pyspark/labs/e2e_skew_salting_benchmark/spark_skew_benchmark.py --rows 100` | Honest `RuntimeError` (PySpark not installed) — **exit 1** as designed |

## Not Executed / Unverified
- Full Vitest suite (`npm test`), Playwright E2E (`npm run test:e2e`), and `npm run build` in `moderndataengineer` — **Not executed**.
- Real PySpark join execution on `spark_skew_benchmark.py` (requires installing `pyspark` + `JAVA_HOME=/opt/homebrew/opt/openjdk@17`) — **Not executed**.
- Code coverage percentage reports (`--coverage`) — **Unverified**.
