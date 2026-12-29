---
name: ecc-verify-gate
description: Full pre-finish and pre-push verification sequence mirroring .githooks/pre-push for moderndataengineer.
---

# ECC Verify Gate (`moderndataengineer`)

Run before claiming work is complete or pushing to remote:

1. `npm run content:validate` (and `npm run content:shard` if `src/data/json/*.json` changed)
2. `npm run typecheck`
3. `npm run lint`
4. `npm test` (Vitest)
5. `npm run check:no-pdfs`
6. `python3 -m unittest discover -s .agents/tests -v` (if `.agents/` changed)
7. If navigation, redirects, or E2E specs changed: `NODE_OPTIONS="--max-old-space-size=4096" npm run build:next && npm run test:e2e`
