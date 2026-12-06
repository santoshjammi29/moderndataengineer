# Visual atlas coverage

[Open the atlas](https://moderndataengineer.uk/explore/visual-atlas) or [browse the existing whiteboards](https://moderndataengineer.uk/whiteboards).

The 32 topic guides introduce one representative mechanism each. The 19 banking stages are proposed design exercises. They link to existing technical whiteboards through their canonical diagram IDs. Each stage has an acceptance exercise. Implementation and production deployment of the banking system are separate from publication of these teaching materials.

## Reproduce the exports

From the portal root, install the locked dependencies and run `npm run atlas:render`. Full-resolution PNGs, editable SVGs, and 1440-pixel WebP previews are generated directly into [`assets/visual-atlas/`](../../assets/visual-atlas) in this GitHub repository (never published to `public/` or R2). The website at `/explore/visual-atlas` links directly to these repository-hosted files on GitHub. The two overview posters summarize the six topic groups and V00–V18 progression.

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
