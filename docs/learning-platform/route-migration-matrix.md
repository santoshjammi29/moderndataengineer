# Route migration matrix

Baseline commit `5615268`. The destination column describes the relevant academy entry or long-term migration target. It does not activate redirects. Existing interactive and API routes remain available during the first migration. Home and Learn are the initial replacement surfaces.

| Existing route | Baseline implementation | Academy destination |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | `/` |
| `/.well-known/security.txt` | `Generated metadata or public file` | `/.well-known/security.txt` |
| `/api/artifacts/[...path]` | `src/app/api/artifacts/[...path]/route.ts` | `/api/artifacts/[...path]` |
| `/api/bookmarks/resolve` | `src/app/api/bookmarks/resolve/route.ts` | `/api/bookmarks/resolve` |
| `/api/concepts` | `src/app/api/concepts/route.ts` | `/api/concepts` |
| `/api/customer-workers` | `src/app/api/customer-workers/route.ts` | `/api/customer-workers` |
| `/api/progress` | `src/app/api/progress/route.ts` | `/api/progress` |
| `/api/questions` | `src/app/api/questions/route.ts` | `/api/questions` |
| `/api/search` | `src/app/api/search/route.ts` | `/api/search` |
| `/api/search/item` | `src/app/api/search/item/route.ts` | `/api/search/item` |
| `/apple-icon.png` | `Generated metadata or public file` | `/apple-icon.png` |
| `/architecture` | `src/app/architecture/page.tsx` | `/architect/system-design` |
| `/blueprints` | `src/app/blueprints/page.tsx` | `/explore/whiteboards` |
| `/boost` | `src/app/boost/page.tsx` | `/assess/interviews` |
| `/browser` | `src/app/browser/page.tsx` | `/search-topics` |
| `/cheat-sheet` | `src/app/cheat-sheet/page.tsx` | `/reference/cheat-sheets` |
| `/cheat-sheets` | `Config redirect → /cheat-sheet` | `/reference/cheat-sheets` |
| `/cheatsheet` | `Config redirect → /cheat-sheet` | `/reference/cheat-sheets` |
| `/cheatsheets` | `Config redirect → /cheat-sheet` | `/reference/cheat-sheets` |
| `/chrome-devtools` | `Config redirect → /concepts` | `/reference/concepts` |
| `/ci-cd` | `Config redirect → /dataops` | `/operate/dataops` |
| `/code-practice` | `src/app/code-practice/page.tsx` | `/practice` |
| `/code-practice/databricks` | `src/app/code-practice/databricks/page.tsx` | `/practice/databricks` |
| `/company-research` | `src/app/company-research/page.tsx` | `/assess/careers` |
| `/concepts` | `src/app/concepts/page.tsx` | `/reference/concepts` |
| `/concepts/all` | `Config redirect → /concepts?tab=concepts` | `/reference/concepts` |
| `/concepts/glossary` | `Config redirect → /concepts` | `/reference/concepts` |
| `/concepts/mindmap` | `Config redirect → /concepts?tab=mindmap` | `/reference/concepts` |
| `/concepts/overview` | `Config redirect → /concepts` | `/reference/concepts` |
| `/dataops` | `src/app/dataops/page.tsx` | `/operate/dataops` |
| `/deployments` | `src/app/deployments/page.tsx` | `/operate/deployments` |
| `/downloads` | `Config redirect → /cheat-sheet` | `/reference/cheat-sheets` |
| `/favicon.ico` | `Generated metadata or public file` | `/favicon.ico` |
| `/feed.xml` | `src/app/feed.xml/route.ts` | `/feed.xml` |
| `/goal` | `src/app/goal/page.tsx` | `/build/workspace` |
| `/guided-learning` | `src/app/guided-learning/page.tsx` | `/learn` |
| `/icon.png` | `Generated metadata or public file` | `/icon.png` |
| `/learn` | `src/app/learn/page.tsx` | `/learn` |
| `/learning-paths` | `src/app/learning-paths/page.tsx` | `/learn/roadmap` |
| `/lifecycle` | `Config redirect → /dataops?tab=lifecycle` | `/operate/dataops` |
| `/manifest.webmanifest` | `Generated metadata or public file` | `/manifest.webmanifest` |
| `/mindmap` | `src/app/mindmap/page.tsx` | `/learn/knowledge-map` |
| `/modern-stack` | `src/app/modern-stack/page.tsx` | `/reference/technology-comparison` |
| `/pdf` | `Config redirect → /cheat-sheet` | `/reference/cheat-sheets` |
| `/pdfs` | `Config redirect → /cheat-sheet` | `/reference/cheat-sheets` |
| `/plan` | `src/app/plan/page.tsx` | `/learn/my-plan` |
| `/practice` | `Config redirect → /code-practice` | `/practice` |
| `/prep` | `Config redirect → /qa-prep` | `/assess/interviews` |
| `/qa-prep` | `src/app/qa-prep/page.tsx` | `/assess/interviews` |
| `/repos` | `src/app/repos/page.tsx` | `/reference/repositories` |
| `/repositories` | `src/app/repositories/page.tsx` | `/reference/repositories` |
| `/robots.txt` | `Generated metadata or public file` | `/robots.txt` |
| `/runbooks` | `Config redirect → /cheat-sheet` | `/reference/cheat-sheets` |
| `/scenarios` | `Config redirect → /architecture?tab=scenarios` | `/architect/system-design` |
| `/search-topics` | `src/app/search-topics/page.tsx` | `/search-topics` |
| `/security` | `src/app/security/page.tsx` | `/security` |
| `/security.txt` | `Config redirect → /.well-known/security.txt` | `/.well-known/security.txt` |
| `/sitemap.xml` | `Generated metadata or public file` | `/sitemap.xml` |
| `/spark-catalyst` | `src/app/spark-catalyst/page.tsx` | `/explore/spark/catalyst` |
| `/spark-engine` | `src/app/spark-engine/page.tsx` | `/explore/spark` |
| `/spark-engine/catalyst` | `src/app/spark-engine/catalyst/page.tsx` | `/explore/spark/catalyst` |
| `/spark-visualizer` | `src/app/spark-visualizer/page.tsx` | `/explore/spark/execution` |
| `/sql` | `src/app/sql/page.tsx` | `/reference/sql` |
| `/sql-study-guide` | `Config redirect → /sql` | `/reference/sql` |
| `/stages` | `src/app/stages/page.tsx` | `/learn/levels` |
| `/studio` | `src/app/studio/page.tsx` | `/build/workspace` |
| `/system-design` | `Config redirect → /architecture?tab=scenarios` | `/architect/system-design` |
| `/visualizer` | `src/app/visualizer/page.tsx` | `/explore/spark/execution` |
| `/whiteboards` | `src/app/whiteboards/page.tsx` | `/whiteboards` |

Query parameters and fragments remain contractual on the existing routes. In particular, preserve concept terms and views, guided topic and tab, question card and category, drill database and tab, diagram and scenario selection, and browser bookmark destinations. Require a deep-link fixture for each migrated behavior before adding a permanent redirect.
