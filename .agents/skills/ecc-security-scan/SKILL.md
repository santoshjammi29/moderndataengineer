---
name: ecc-security-scan
description: Pre-commit and pre-PR security scan combining gitleaks, check:no-pdfs, npm audit, and mde-security-auditor.
---

# ECC Security Scan (`moderndataengineer`)

Run before merging security-sensitive changes (`src/app/api/`, `src/proxy.ts`, `workers/`, `next.config.ts`, `wrangler.jsonc`):

1. `npm run check:no-pdfs` — confirm 0 PDFs and 0 Visual Atlas `.webp` assets in `public/` or `.open-next/assets/`.
2. `npm audit --omit=dev --audit-level=moderate` — check production dependency vulnerabilities.
3. `gitleaks git --pre-commit --staged --redact -v` (if installed) — verify no staged secrets.
4. Delegate a read-only check to `mde-security-auditor` for auth, ownership, rate-limiting, path traversal, and XSS regressions.
