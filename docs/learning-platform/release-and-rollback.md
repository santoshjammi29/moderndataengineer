# Release and rollback

The release packages the academy, synthetic banking exercises, compatibility rules and search entries together. Build and test the branch, keep the release commit identifiable, and obtain explicit authorization before publishing to the production Cloudflare route.

## Before release

1. Run content validation and generation, TypeScript, ESLint, Vitest, Playwright and the local project tests. Run the full OpenNext build and confirm the PDF boundary.
2. Check the branch diff for unrelated changes and confirm public asset contents are limited to the intended synthetic examples. Confirm companion repositories remain private.
3. Review former Learn and Practice aliases, query compatibility, bookmarks, sitemap XML and browser evidence behavior on a production-compatible preview.
4. Record the previously serving worker version and matching artifact metadata. Use the repository's Cloudflare workflow. If Actions skips upload because its secrets are unavailable, use the same deployment commands through an authenticated Wrangler session after CI passes. Confirm that the artifact upload and Worker deploy both ran.
5. On the live domain, verify Home, one lesson, learning plan, a project version, download, search detail, legacy query URLs and sitemap XML.

## Rollback

Redeploy the previously serving Worker version and confirm that it uses compatible artifacts. Restore any matching manifest or supported deployment configuration using the existing workflow if it changed. Verify the old home and legacy routes, search and PDF boundary. New learner evidence is stored under its own browser key and can be read again when an academy release returns to the same origin. Do not delete browser data or legacy bookmarks as part of a Worker rollback.

The production cache can retain previously issued permanent redirects from Learn and Practice. Test fresh and returning sessions during rollout, and confirm CDN behavior before treating the new roots as fully migrated.
