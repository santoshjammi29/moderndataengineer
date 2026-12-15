# Phase B Design: SantoshJammiProfile Production Chronicles Integration (Short Design)

**Date:** 2026-12-09  
**Status:** Ready for User Approval  
**Target Repository:** `santoshjammi29/SantoshJammiProfile` ONLY  
*(User explicitly excluded `santoshjammi29/moderndataengineer` — zero commits/pushes to the website repo.)*

## Intent & Why
Cross-link the newly published **Production Chronicles** (`santoshjammi29/data-engineering-handbook/tree/main/production-chronicles`) inside `SantoshJammiProfile` so the portfolio repo connects its 921 technical topics and project docs directly to the 7 end-to-end FinScale lifecycle stories (`ADF`, `SSMS/T-SQL`, `Databricks`, `DevOps YAML`, `Power BI`, `Microsoft Fabric`, `Azure Synapse`) without altering canonical résumé data or deploying live sites.

## Goals, Non-Goals & Anti-Goals
* **Goals:** Add a **Production Lifecycle Chronicles** showcase section/links in `SantoshJammiProfile/README.md` and a cross-link banner in `SantoshJammiProfile/topics/README.md`, run `npm run lint`, `npm test`, and `npm run check`, commit on `main`, and push `origin/main` in `SantoshJammiProfile`.
* **Non-Goals / Anti-Goals:** Zero changes or pushes to `moderndataengineer`; zero edits to `SantoshJammiProfile/content/resume.json`, `history.json`, `profile.json`, or `roles/`; zero live website deployments.

## Approaches Considered
1. **Curated Docs Cross-Links in `SantoshJammiProfile` Only *(Selected)*:** Update `README.md` and `topics/README.md` with structured links to `production-chronicles`, keeping `moderndataengineer` untouched and `content/resume.json` immutable.
2. **Website Repo + Portfolio Sync *(Rejected by User)*:** Updating `moderndataengineer/src/data/json/` and `repositories.ts` was rejected to keep the website repo untouched.

## Calls Made & Verification
* **Target files:** `SantoshJammiProfile/README.md` and `SantoshJammiProfile/topics/README.md` (with `git checkout -- src/data/json/search_catalog.json` or leaving `moderndataengineer` clean if desired).
* **Checks & Push:** `npm run lint`, `npm test`, `npm run check`, `gitleaks` (if present), then `git push origin main` on `SantoshJammiProfile` (`deploy.yml` is `workflow_dispatch`-only, so pushing `main` does not trigger a live site deploy).
