#!/usr/bin/env python3
"""Generate Group A (04-12) Ecosystem & Engineering Quality reference whiteboards.

Reuses palette, SVG header, Chrome headless renderer, and cwebp settings from
generate_reference_whiteboards.py. Produces Light + Dark editable SVGs (1920x1080
viewBox) and verified 3840x2160 WebP binaries, then merges entries into manifest.json.
"""

from __future__ import annotations

import html
import json
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image

OUT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(OUT_DIR))

from generate_reference_whiteboards import (  # noqa: E402
    CHROME_BIN,
    CWEBP_BIN,
    PALETTES,
    svg_header,
)
import subprocess  # noqa: E402


def esc(s: str) -> str:
    return html.escape(s, quote=False)


def render_svg_chrome(svg_path: Path, webp_path: Path) -> int:
    with tempfile.TemporaryDirectory() as td:
        html_path = Path(td) / "page.html"
        png_path = Path(td) / "out.png"
        svg_uri = svg_path.resolve().as_uri()
        html_path.write_text(
            f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
html,body{{margin:0;padding:0;width:1920px;height:1080px;overflow:hidden;background:transparent;}}
img{{display:block;width:1920px;height:1080px;}}
</style></head><body><img src="{svg_uri}" alt=""/></body></html>""",
            encoding="utf-8",
        )
        subprocess.run(
            [
                CHROME_BIN,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--force-device-scale-factor=2",
                "--window-size=1920,1080",
                f"--screenshot={png_path}",
                html_path.resolve().as_uri(),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        subprocess.run(
            [CWEBP_BIN, "-q", "90", str(png_path), "-o", str(webp_path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    return webp_path.stat().st_size


def verify_webp(path: Path) -> tuple[int, int, str]:
    header = path.read_bytes()[:12]
    assert header[:4] == b"RIFF" and header[8:12] == b"WEBP", f"Invalid WebP header: {path}"
    with Image.open(path) as im:
        w, h = im.size
        fmt = im.format or ""
    assert (w, h) == (3840, 2160), f"Unexpected size {w}x{h} for {path}"
    assert fmt == "WEBP", f"Unexpected format {fmt} for {path}"
    return w, h, fmt


def card(
    x: float,
    y: float,
    w: float,
    h: float,
    title: str,
    lines: list[str],
    color: str,
    bg: str,
    ink: str,
    secondary: str,
    badge: str = "",
) -> str:
    parts = [
        f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="18" fill="{bg}" stroke="{color}" stroke-width="2.6" filter="url(#cardShadow)" />',
        f'  <rect x="{x}" y="{y}" width="{w}" height="10" rx="5" fill="{color}" opacity="0.88" />',
    ]
    tx = x + 22
    ty = y + 42
    if badge:
        bw = max(66, len(badge) * 10 + 22)
        parts.append(
            f'  <rect x="{x + w - bw - 16}" y="{y + 20}" width="{bw}" height="28" rx="14" fill="{color}" opacity="0.16" stroke="{color}" stroke-width="1.2" />'
        )
        parts.append(
            f'  <text x="{x + w - bw / 2 - 16}" y="{y + 39}" text-anchor="middle" class="mono" font-size="12" font-weight="700" fill="{color}">{esc(badge)}</text>'
        )
    parts.append(
        f'  <text x="{tx}" y="{ty}" class="hand" font-size="23" font-weight="700" fill="{ink}">{esc(title)}</text>'
    )
    ly = ty + 32
    for line in lines:
        parts.append(
            f'  <text x="{tx}" y="{ly}" class="hand" font-size="17" fill="{secondary}">• {esc(line)}</text>'
        )
        ly += 27
    return "\n".join(parts) + "\n"


def title_block(p: dict[str, str], number: str, title: str, subtitle: str) -> str:
    return f"""
  <rect x="70" y="34" width="90" height="38" rx="19" fill="{p['blue_bg']}" stroke="{p['blue']}" stroke-width="2" />
  <text x="115" y="59" text-anchor="middle" class="mono" font-size="16" font-weight="700" fill="{p['blue']}">REF-{number}</text>
  <text x="960" y="66" text-anchor="middle" class="hand" font-size="42" font-weight="700" fill="{p['ink']}">{esc(title)}</text>
  <text x="960" y="102" text-anchor="middle" class="hand" font-size="21" fill="{p['secondary']}">{esc(subtitle)}</text>
  <line x1="120" y1="122" x2="1800" y2="122" stroke="{p['border']}" stroke-width="2" stroke-dasharray="8 6" />
"""


def footer_note(p: dict[str, str], left: str, right: str) -> str:
    return f"""
  <line x1="90" y1="1008" x2="1830" y2="1008" stroke="{p['border']}" stroke-width="1.5" />
  <text x="90" y="1040" class="hand" font-size="17" fill="{p['muted']}">{esc(left)}</text>
  <text x="1830" y="1040" text-anchor="end" class="mono" font-size="14" fill="{p['muted']}">{esc(right)}</text>
</svg>
"""


def build_flow_grid(
    theme: str,
    number: str,
    title: str,
    subtitle: str,
    rows: list[list[tuple[str, list[str], str, str]]],
    bottom_callout: tuple[str, str, str],
    footer_left: str,
    footer_right: str,
) -> str:
    """Reusable crisp 2-row or 1-row architectural schematic builder."""
    p = PALETTES[theme]
    color_map = {
        "blue": (p["blue"], p["blue_bg"], "arrowBlue"),
        "teal": (p["teal"], p["teal_bg"], "arrowTeal"),
        "purple": (p["purple"], p["purple_bg"], "arrowPurple"),
        "green": (p["green"], p["green_bg"], "arrowGreen"),
        "orange": (p["orange"], p["orange_bg"], "arrowOrange"),
        "red": (p["red"], p["red_bg"], "arrowRed"),
    }
    parts = [svg_header(p, esc(title)), title_block(p, number, title, subtitle)]

    margin_x = 80
    usable_w = 1920 - 2 * margin_x
    num_rows = len(rows)
    if num_rows == 1:
        row_ys = [240]
        card_h = 490
    else:
        row_ys = [175, 515]
        card_h = 265

    for r_idx, row in enumerate(rows):
        n = len(row)
        gap = 46 if n <= 4 else 30
        cw = (usable_w - gap * (n - 1)) / n
        y = row_ys[r_idx]
        for c_idx, (ctitle, clines, cname, badge) in enumerate(row):
            cx = margin_x + c_idx * (cw + gap)
            col, bg, arrow = color_map[cname]
            parts.append(card(cx, y, cw, card_h, ctitle, clines, col, bg, p["ink"], p["secondary"], badge))
            if c_idx < n - 1:
                nx = cx + cw + gap
                ay = y + card_h / 2
                parts.append(
                    f'  <line x1="{cx + cw + 6}" y1="{ay}" x2="{nx - 8}" y2="{ay}" stroke="{col}" stroke-width="3" marker-end="url(#{arrow})" />\n'
                )
        if r_idx < num_rows - 1:
            mid_x = 960
            y1 = y + card_h + 6
            y2 = row_ys[r_idx + 1] - 10
            parts.append(
                f'  <line x1="{mid_x}" y1="{y1}" x2="{mid_x}" y2="{y2}" stroke="{p["secondary"]}" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#arrowInk)" />\n'
            )

    btitle, bbody, bcolor = bottom_callout
    bc, bbg, _ = color_map[bcolor]
    by = 835 if num_rows > 1 else 795
    import textwrap
    wrapped = textwrap.wrap(bbody, width=128) or [bbody]
    sec = p["secondary"]
    if len(wrapped) == 1:
        body_svg = f'  <text x="118" y="{by + 88}" class="hand" font-size="19" fill="{sec}">{esc(wrapped[0])}</text>'
    else:
        body_svg = "\n".join(
            f'  <text x="118" y="{by + 78 + i * 26}" class="hand" font-size="18" fill="{sec}">{esc(line)}</text>'
            for i, line in enumerate(wrapped[:2])
        )
    parts.append(
        f"""  <rect x="80" y="{by}" width="1760" height="126" rx="18" fill="{p['surface']}" stroke="{bc}" stroke-width="2.5" filter="url(#cardShadow)" />
  <rect x="80" y="{by}" width="12" height="126" rx="6" fill="{bc}" />
  <text x="118" y="{by + 44}" class="hand" font-size="24" font-weight="700" fill="{bc}">{esc(btitle)}</text>
{body_svg}
"""
    )
    parts.append(footer_note(p, footer_left, footer_right))
    return "".join(parts)


DIAGRAMS = [
    {
        "num": "04",
        "id": "github-ecosystem-dependency-map",
        "title": "GitHub Ecosystem Dependency Map",
        "subtitle": "How santoshjammi29 Repositories Connect, Feed Content, and Host Shared Visuals",
        "rows": [
            [
                ("SantoshJammiProfile", ["Public portfolio entry", "Pinned flagship repos", "Verified metrics only"], "purple", "ENTRY"),
                ("moderndataengineer", ["Next.js 16 hub site", "JSON banks + MiniSearch", "R2 artifacts & Workers"], "blue", "HUB"),
                ("data-engineering-handbook", ["Core Python/Spark labs", "pytest verified units", "Reference WebP atlas"], "teal", "CORE"),
                ("Domain Handbooks", ["databricks / pyspark", "sql / dbt / streaming", "security / dataops"], "orange", "TRACKS"),
            ],
            [
                ("Project Blueprints", ["azure-databricks-blueprints", "banking-risk-alm-lakehouse", "Idempotent egress tests"], "green", "APPS"),
                ("Sync Manifest", ["cross-repo-sync-manifest", "Explicit source links", "Zero blind binary copies"], "blue", "CONTRACT"),
                ("GitHub-Hosted Assets", ["3840x2160 WebP pairs", "Editable SVG sources", "manifest.json registry"], "teal", "ASSETS"),
                ("Audit & Evidence", ["reports/ecosystem-audit/", "content-review-queue", "19-validation-results"], "red", "QA"),
            ],
        ],
        "callout": (
            "Architectural Rule — Single Source of Truth",
            "Author diagrams and executable labs in data-engineering-handbook (or project repos), link explicitly from moderndataengineer, and avoid duplicating large binaries across repos.",
            "blue",
        ),
    },
    {
        "num": "05",
        "id": "technical-content-validation-pipeline",
        "title": "Technical Content Validation Pipeline",
        "subtitle": "Automated Static, AST-Aware Duplication, Schema, and Search-Index Quality Gates",
        "rows": [
            [
                ("1. Source JSON", ["data_architecture.json", "data_concepts.json", "Q&A & Extreme blocks"], "blue", "INPUT"),
                ("2. Schema & ID Gate", ["content:validate (Zod)", "O(N) duplicate ID check", "13,460 assets checked"], "teal", "GATE 1"),
                ("3. Duplication Scan", ["Exact + normalized hash", "Python AST structure", "Question keyword overlap"], "purple", "GATE 2"),
                ("4. Review Tagging", ["needs-correction (2,326)", "needs-review (356)", "verified (2 remediated)"], "orange", "TRIAGE"),
            ],
            [
                ("5. Content Sharding", ["npm run content:shard", "14,393 searchable items", "Atomic catalog write"], "blue", "BUILD"),
                ("6. MiniSearch Index", ["7.17 MB search catalog", "R2 shard artifacts", "Client race protection"], "teal", "INDEX"),
                ("7. Type & Unit Tests", ["npx tsc --noEmit", "Vitest 74/74 files", "pytest lab suites"], "green", "VERIFY"),
                ("8. Production Build", ["opennextjs-cloudflare", "check:no-pdfs guard", "Local pre-push gate"], "green", "SHIP"),
            ],
        ],
        "callout": (
            "Key Insight — Why AST Scanning Matters",
            "Whitespace/comment normalization flagged 2,296 records in clusters >=10, while Python AST structural hashing caught 30 additional clones (2,326 total) with renamed literals or docstrings.",
            "purple",
        ),
    },
    {
        "num": "06",
        "id": "engineering-evidence-maturity-levels",
        "title": "Engineering Evidence Maturity Levels",
        "subtitle": "Honest Classification of Every Code Snippet, Lab, and Architecture Claim",
        "rows": [
            [
                ("L0 · untested", ["Unverified snippet", "No CI or runtime run", "Flagged honestly"], "red", "L0"),
                ("L1 · static-reviewed", ["Human/AST checked", "Protocol abstractions", "Limitations documented"], "orange", "L1"),
                ("L2 · unit-tested", ["pytest / Vitest passing", "Edge cases covered", "Mocked external I/O"], "blue", "L2"),
                ("L3 · local-engine", ["PySpark 4.3.0 local[*]", "Reconciliation asserted", "Final AQE plan captured"], "teal", "L3"),
                ("L4 · cloud-verified", ["Live cluster/cloud run", "Real scale & FinOps", "Explicitly marked TBD"], "green", "L4"),
            ],
        ],
        "callout": (
            "Truthfulness Standard",
            "Never claim L4 cloud-verified performance from L2 unit tests or L3 local[*] runs. Attach executionLevel, reviewStatus, limitations, and verificationEvidence to remediated records.",
            "green",
        ),
    },
    {
        "num": "07",
        "id": "content-review-publishing-lifecycle",
        "title": "Content Review & Publishing Lifecycle",
        "subtitle": "Moving Flagged Boilerplate Safely to Verified Engineering Material Without Data Loss",
        "rows": [
            [
                ("Draft / Legacy", ["Existing JSON preserved", "Zero silent deletions", "Baseline hashed"], "orange", "STATE 1"),
                ("Automated Triage", ["content-review-queue", "Sorted by cluster size", "AST & overlap scores"], "red", "STATE 2"),
                ("Rewrite & Scope", ["Real domain logic", "Explicit StructType/SQL", "Document failure modes"], "blue", "STATE 3"),
            ],
            [
                ("Verify Evidence", ["Run pytest / PySpark", "Check primary docs", "Record limitations"], "teal", "STATE 4"),
                ("Mark Verified", ["reviewStatus: verified", "Remove dup cluster ID", "Add evidence summary"], "green", "STATE 5"),
                ("Shard & Publish", ["content:validate + shard", "tsc + Vitest + build", "Pre-push gate green"], "purple", "STATE 6"),
            ],
        ],
        "callout": (
            "No Fake Replacements Rule",
            "High-volume templated records stay visible and flagged as needs-correction until individually rewritten and reviewed — honesty beats generating thousands of unverified clones.",
            "orange",
        ),
    },
    {
        "num": "08",
        "id": "repository-to-website-synchronisation",
        "title": "Repository-to-Website Synchronisation",
        "subtitle": "Keeping Handbook Code, Whiteboards, JSON Knowledge Banks, and Next.js in Lockstep",
        "rows": [
            [
                ("Handbook Repos", ["Labs, SQL & notebooks", "pytest verified code", "Extended docs/ guides"], "teal", "SOURCE"),
                ("Sync Manifest", ["Repo URL + branch", "Asset paths & counts", "Owner mapping"], "blue", "MAP"),
                ("moderndataengineer", ["src/data/json/ banks", "validate & shard scripts", "Next.js App Router"], "purple", "APP"),
                ("Cloudflare Edge", ["OpenNext Worker build", "R2 search shards", "GitHub-hosted WebPs"], "green", "DEPLOY"),
            ],
        ],
        "callout": (
            "Visual Asset Guardrail",
            "Do not copy new WebP binaries into moderndataengineer/public/. Reference verified GitHub assets via manifest metadata so the Worker bundle stays lean.",
            "teal",
        ),
    },
    {
        "num": "09",
        "id": "github-portfolio-recruiter-journey",
        "title": "GitHub Portfolio Recruiter Journey",
        "subtitle": "Designing a 60-Second Scan From Profile README to Verified Production Engineering",
        "rows": [
            [
                ("0–10s · Profile", ["Concise positioning", "Core stack & niche", "2–3 flagship links"], "purple", "SCAN"),
                ("10–25s · Hub", ["Clear homepage CTAs", "5-pillar navigation", "Zero clutter or hype"], "blue", "EXPLORE"),
                ("25–45s · Visual", ["3840x2160 whiteboard", "Problem -> fix story", "Readable dark/light"], "teal", "GRASP"),
                ("45–60s · Proof", ["Passing pytest/Vitest", "Real Spark plan output", "Honest limitations"], "green", "TRUST"),
            ],
        ],
        "callout": (
            "Signal Over Volume",
            "Recruiters and Staff hiring panels trust one reproducible Spark skew benchmark with reconciliation assertions far more than 2,000 unverified boilerplate templates.",
            "green",
        ),
    },
    {
        "num": "10",
        "id": "learning-roadmap-beginner-to-architect",
        "title": "Learning Roadmap — Beginner to Architect",
        "subtitle": "Progressive 4-Tier Curriculum Across SQL, Distributed Compute, Governance, and Systems",
        "rows": [
            [
                ("Tier 1 · Beginner", ["ANSI SQL & window funcs", "Python & data modeling", "Git & basic testing"], "blue", "T1"),
                ("Tier 2 · Practitioner", ["PySpark DataFrames", "dbt & Airflow DAGs", "Delta / Iceberg basics"], "teal", "T2"),
                ("Tier 3 · Senior DE", ["Skew, AQE & shuffle math", "Kafka/CDC idempotency", "CI/CD & observability"], "purple", "T3"),
                ("Tier 4 · Architect", ["Unity Catalog & FinOps", "Multi-region DR & SLAs", "Audit, SIEM & trade-offs"], "green", "T4"),
            ],
        ],
        "callout": (
            "Prerequisite Principle",
            "Advance only after verifying each tier with an executable lab — e.g., CDC order-invariance tests before streaming architecture, and Spark reconciliation before cluster tuning.",
            "blue",
        ),
    },
    {
        "num": "11",
        "id": "technical-article-anatomy",
        "title": "Technical Article Anatomy",
        "subtitle": "Required Structure for High-Trust, Production-Ready Engineering Documentation",
        "rows": [
            [
                ("1. Scenario & Risk", ["Real production context", "Operational failure risk", "Explicit assumptions"], "blue", "WHY"),
                ("2. Minimal Code", ["Runnable or protocol", "Explicit schema/types", "Zero hidden globals"], "teal", "HOW"),
                ("3. Failure Modes", ["Table of failure + fix", "Retry & DLQ behavior", "Backpressure limits"], "orange", "BREAK"),
                ("4. Limitations", ["What was NOT tested", "Scale & memory bounds", "External prerequisites"], "red", "HONEST"),
                ("5. Validation", ["Exact verify commands", "Expected assertions", "Primary doc links"], "green", "PROOF"),
            ],
        ],
        "callout": (
            "Quality Bar (Exemplified by arch-p2-t25-010 & arch-p3-t60-010)",
            "Every remediated architecture entry documents exact limitations (driver collect bounds, Protocol abstractions, external metastore) alongside concrete validation steps.",
            "teal",
        ),
    },
    {
        "num": "12",
        "id": "engineering-project-lifecycle",
        "title": "Engineering Project Lifecycle",
        "subtitle": "End-to-End Delivery Workflow for Labs, Blueprints, and Platform Fixes",
        "rows": [
            [
                ("1. Scope & Branch", ["Read original task", "Isolated feature branch", "Smallest working diff"], "blue", "PLAN"),
                ("2. Core Logic", ["Pure-Python estimator", "Idempotent contracts", "Schema safety"], "teal", "BUILD"),
                ("3. Tests & Edge Cases", ["Order invariance", "Null/empty/replay", "PySpark local[*] run"], "purple", "TEST"),
                ("4. Docs & Extraction", ["Concise README", "Deep guides in docs/", "Accurate status badges"], "orange", "DOCS"),
                ("5. Verify & Record", ["Run full CI checks", "Update audit JSON", "No unverified claims"], "green", "AUDIT"),
            ],
        ],
        "callout": (
            "Safety & Reproducibility Gate",
            "Never push or deploy blindly, never weaken existing tests to pass, and record exact command outputs plus unverified cloud/cluster boundaries before handoff.",
            "green",
        ),
    },
]


def main() -> int:
    manifest_path = OUT_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    # Preserve insertion order for prior entries
    ordered_assets = list(manifest.get("assets", []))
    idx_map = {(a["id"], a["theme"]): i for i, a in enumerate(ordered_assets)}

    for d in DIAGRAMS:
        for theme in ("light", "dark"):
            suffix = "" if theme == "light" else "-dark"
            stem = f"{d['id']}{suffix}"
            svg_path = OUT_DIR / f"{stem}.svg"
            webp_path = OUT_DIR / f"{stem}.webp"
            svg_content = build_flow_grid(
                theme=theme,
                number=d["num"],
                title=d["title"],
                subtitle=d["subtitle"],
                rows=d["rows"],
                bottom_callout=d["callout"],
                footer_left=f"Modern Data Engineer Ecosystem · Group A Reference Diagram {d['num']}/12",
                footer_right=f"3840x2160 WebP · {theme.upper()} · Editable SVG Source",
            )
            ET.fromstring(svg_content)  # XML well-formedness guard
            svg_path.write_text(svg_content, encoding="utf-8")
            size_bytes = render_svg_chrome(svg_path, webp_path)
            w, h, fmt = verify_webp(webp_path)
            entry = {
                "file": webp_path.name,
                "svg": svg_path.name,
                "width": w,
                "height": h,
                "format": fmt,
                "bytes": size_bytes,
                "riff_webp_verified": True,
                "id": d["id"],
                "ref": d["num"],
                "group": "A-ecosystem-quality",
                "title": d["title"],
                "theme": theme,
                "palette": {
                    "bg": PALETTES[theme]["bg"],
                    "ink": PALETTES[theme]["ink"],
                },
            }
            key = (d["id"], theme)
            if key in idx_map:
                ordered_assets[idx_map[key]] = entry
            else:
                idx_map[key] = len(ordered_assets)
                ordered_assets.append(entry)
            print(f"OK {webp_path.name}: {w}x{h} {fmt} ({size_bytes // 1024} KB)")

    manifest["assets"] = ordered_assets
    manifest["total_webp_files"] = len(ordered_assets)
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Updated manifest.json with {len(ordered_assets)} total WebP assets.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
