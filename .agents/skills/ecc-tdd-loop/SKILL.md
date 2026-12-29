---
name: ecc-tdd-loop
description: Run a disciplined Red-Green-Refactor TDD loop wired to Vitest and Playwright in moderndataengineer.
---

# ECC TDD Loop (`moderndataengineer`)

1. **Red**: Write or update the narrowest failing test in `src/__tests__/` (Vitest) or `e2e/` (Playwright). Run it to confirm it fails for the expected reason:
   - `npx vitest run src/__tests__/<file>`
2. **Green**: Implement the minimal production change needed to make the test pass. No speculative refactors.
3. **Refactor**: Clean up duplication only while keeping all tests green.
4. **Verify**: Run `npm run typecheck && npm run lint && npx vitest run src/__tests__/<file>`.
