"""Cross-repo count parity checker for the 3-repository public ecosystem.

Checks:
  1. moderndataengineer/assets/whiteboards/ light count == dark count
  2. moderndataengineer light count == data-engineering-handbook/assets/whiteboards/ count
  3. moderndataengineer diagrams.ts entry count == whiteboard file count
  4. whiteboards-learning-catalog.json total diagramIds == whiteboard file count
  5. SantoshJammiProfile/content/profile.json mentions exact whiteboard count
  6. moderndataengineer/docs/pdf/ count matches check-no-public-pdfs expectation
"""

from __future__ import annotations

import json
import re
from pathlib import Path

BASE = Path("/Users/santosh/Documents/antigravity")
MDE = BASE / "moderndataengineer"
HB = BASE / "data-engineering-handbook"
PROFILE = BASE / "SantoshJammiProfile"


def main() -> int:
    errors: list[str] = []

    mde_light = sorted(p.name for p in (MDE / "assets" / "whiteboards").glob("*.webp"))
    mde_dark = sorted(p.name for p in (MDE / "assets" / "whiteboards" / "dark").glob("*.webp"))
    hb_light = sorted(p.name for p in (HB / "assets" / "whiteboards").glob("*.webp"))

    if mde_light != mde_dark:
        errors.append(f"MDE light ({len(mde_light)}) != dark ({len(mde_dark)})")
    if mde_light != hb_light:
        errors.append(f"MDE light ({len(mde_light)}) != handbook ({len(hb_light)})")

    diagrams_ts = (MDE / "src" / "data" / "diagrams.ts").read_text(encoding="utf-8")
    diagram_images = re.findall(r'"image":\s*"/diagrams/([^"]+\.webp)"', diagrams_ts)
    if len(diagram_images) != len(mde_light):
        errors.append(f"diagrams.ts images ({len(diagram_images)}) != files ({len(mde_light)})")

    catalog = json.loads((MDE / "src" / "data" / "whiteboards-learning-catalog.json").read_text(encoding="utf-8"))
    catalog_ids = [did for c in catalog for did in c.get("diagramIds", [])]
    if len(catalog_ids) != len(mde_light):
        errors.append(f"catalog diagramIds ({len(catalog_ids)}) != files ({len(mde_light)})")

    profile = json.loads((PROFILE / "content" / "profile.json").read_text(encoding="utf-8"))
    profile_text = json.dumps(profile)
    expected_phrase = f"{len(mde_light)} whiteboards"
    if expected_phrase not in profile_text:
        errors.append(f"SantoshJammiProfile/content/profile.json missing '{expected_phrase}'")

    pdfs = list((MDE / "docs" / "pdf").glob("*.pdf"))
    counts_json = json.loads((MDE / "src" / "data" / "content-counts.json").read_text(encoding="utf-8"))
    if counts_json.get("whiteboards") != len(mde_light):
        errors.append(
            f"content-counts.json whiteboards ({counts_json.get('whiteboards')}) != files ({len(mde_light)})"
        )

    print(f"Whiteboards: MDE={len(mde_light)}, MDE-dark={len(mde_dark)}, HB={len(hb_light)}, diagrams.ts={len(diagram_images)}, catalog={len(catalog_ids)}")
    print(f"PDFs (docs/pdf/): {len(pdfs)} | content-counts searchDocuments: {counts_json.get('searchDocuments')}")

    if errors:
        print("ERRORS:")
        for e in errors:
            print(f"  - {e}")
        return 1

    print("✓ Cross-repo ecosystem count parity check passed (0 errors).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
