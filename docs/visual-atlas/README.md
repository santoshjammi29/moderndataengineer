# Visual atlas coverage

[Open the atlas](https://moderndataengineer.uk/explore/visual-atlas) or [browse the existing whiteboards](https://moderndataengineer.uk/whiteboards).

The 32 topic guides introduce one representative mechanism each. The 19 banking stages are proposed design exercises. They link to existing technical whiteboards through their canonical diagram IDs. Each stage has an acceptance exercise. Implementation and production deployment of the banking system are separate from publication of these teaching materials.

## Visual assets

The interactive guides at `/explore/visual-atlas` link directly to the 52 canonical hand-drawn architecture whiteboards in [`assets/whiteboards/`](../../assets/whiteboards) and the 37 cheatsheet visuals in [`assets/cheatsheets/`](../../assets/cheatsheets) on GitHub. Programmatic SVG/PNG/WebP box exports (`assets/visual-atlas/`) were removed as redundant with the HTML topic pages.

## Discovery snapshot

Tracked PNG, SVG, WebP, AVIF and Mermaid files in 16 local checkouts were hashed on 5 December 2026. These counts describe those checkouts. GitHub branch heads can subsequently diverge. Exact matches include intentionally shared images.

| Repository | Tracked visual files | WebP files |
| --- | ---: | ---: |
| moderndataengineer | 353 | 331 |
| sql-handbook | 23 | 21 |
| pyspark-handbook | 43 | 17 |
| databricks-handbook | 107 | 79 |
| data-system-design-handbook | 38 | 35 |
| dataops-cicd-handbook | 38 | 32 |

Across all scanned checkouts, 784 paths yielded 287 distinct byte hashes. Run `node scripts/atlas/inventory.mjs /path/to/checkout ... > inventory.json` to inspect paths, sizes, dimensions and duplicate relationships locally.

## Review scope

Dimensions and expected export formats were checked for all 51 detail pages. Each topic-to-whiteboard ID resolved in the catalog. The existing whiteboards retain their original assets. Their technical claims, near-duplicate appearance, and complete concept coverage still require individual review. The inventory makes no inference about accuracy from a hash match.

The four supporting mechanism whiteboards cover Spark unified memory, adaptive join selection, Delta write conflicts and Airflow interval replay. Their sources link to the upstream documentation. Each banking stage also includes a cumulative component relationship diagram and its newly introduced operational risk.
