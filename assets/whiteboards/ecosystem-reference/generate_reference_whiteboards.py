"""Generate 3 mandatory ecosystem reference whiteboards (Light + Dark).

Produces editable SVG sources (1920x1080 viewBox), renders to 3840x2160 PNG
via headless Google Chrome (--force-device-scale-factor=2), converts to WebP
via cwebp, validates RIFF/WEBP signature and exact 3840x2160 dimensions, and
writes manifest.json.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image

OUT_DIR = Path(__file__).resolve().parent
CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
CWEBP_BIN = shutil.which("cwebp") or "/opt/homebrew/bin/cwebp"

FONT_HAND = "'Kalam', 'Patrick Hand', 'Virgil', 'Chalkboard SE', 'Bradley Hand', cursive"
FONT_MONO = "'JetBrains Mono', 'SF Mono', 'Menlo', monospace"

PALETTES: dict[str, dict[str, str]] = {
    "light": {
        "bg": "#FFFEF8",
        "grid": "#EDEAE0",
        "surface": "#FFFFFF",
        "surface_alt": "#F7F5EE",
        "ink": "#18212F",
        "secondary": "#3F4C5E",
        "muted": "#64748B",
        "border": "#CBD5E1",
        "blue": "#2563EB",
        "blue_bg": "#EFF6FF",
        "purple": "#7C3AED",
        "purple_bg": "#F5F3FF",
        "teal": "#087F75",
        "teal_bg": "#F0FDFA",
        "green": "#16803C",
        "green_bg": "#F0FDF4",
        "orange": "#D97706",
        "orange_bg": "#FFFBEB",
        "red": "#DC2626",
        "red_bg": "#FEF2F2",
        "shadow": "rgba(24,33,47,0.08)",
    },
    "dark": {
        "bg": "#0C111B",
        "grid": "#182235",
        "surface": "#131B2A",
        "surface_alt": "#182236",
        "ink": "#E8EEF7",
        "secondary": "#B4C0D0",
        "muted": "#8B99AE",
        "border": "#2B3A55",
        "blue": "#60A5FA",
        "blue_bg": "#112240",
        "purple": "#C4B5FD",
        "purple_bg": "#21193D",
        "teal": "#2DD4BF",
        "teal_bg": "#0D2B2B",
        "green": "#4ADE80",
        "green_bg": "#0E291D",
        "orange": "#FBBF24",
        "orange_bg": "#2E200B",
        "red": "#FB7185",
        "red_bg": "#31141C",
        "shadow": "rgba(0,0,0,0.35)",
    },
}


def svg_header(p: dict[str, str], title: str) -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <title>{title}</title>
  <defs>
    <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="{p['grid']}" />
    </pattern>
    <filter id="cardShadow" x="-4%" y="-4%" width="108%" height="112%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="{p['shadow']}" />
    </filter>
    <marker id="arrowInk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5" fill="none" stroke="{p['secondary']}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5" fill="none" stroke="{p['blue']}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5" fill="none" stroke="{p['green']}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5" fill="none" stroke="{p['red']}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowOrange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5" fill="none" stroke="{p['orange']}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowPurple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5" fill="none" stroke="{p['purple']}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5" fill="none" stroke="{p['teal']}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <style>
      .hand {{ font-family: {FONT_HAND}; }}
      .mono {{ font-family: {FONT_MONO}; }}
    </style>
  </defs>
  <rect width="1920" height="1080" fill="{p['bg']}" />
  <rect width="1920" height="1080" fill="url(#dots)" opacity="0.85" />
"""


def build_ia_svg(theme: str) -> str:
    p = PALETTES[theme]
    parts = [svg_header(p, "Modern Data Engineer — From Learning to Production")]

    # Header
    parts.append(f"""
  <text x="960" y="64" text-anchor="middle" class="hand" font-size="44" font-weight="700" fill="{p['ink']}">Modern Data Engineer — From Learning to Production</text>
  <text x="960" y="100" text-anchor="middle" class="hand" font-size="21" fill="{p['secondary']}">Unified Information Architecture · 5 Core Pillars · One Shared Utility Bar</text>
  <line x1="220" y1="118" x2="1700" y2="118" stroke="{p['border']}" stroke-width="2" stroke-dasharray="8 6" />
""")

    # Progression bar at top
    stages = [
        ("Beginner", 380, p["blue"], p["blue_bg"]),
        ("Practitioner", 760, p["teal"], p["teal_bg"]),
        ("Senior Engineer", 1160, p["purple"], p["purple_bg"]),
        ("Architect", 1540, p["green"], p["green_bg"]),
    ]
    parts.append(f'  <text x="108" y="167" class="hand" font-size="17" font-weight="700" fill="{p["muted"]}">PROGRESSION</text>\n')
    for i, (label, cx, col, bg) in enumerate(stages):
        parts.append(f"""  <rect x="{cx - 120}" y="138" width="240" height="46" rx="23" fill="{bg}" stroke="{col}" stroke-width="2.5" filter="url(#cardShadow)" />
  <text x="{cx}" y="169" text-anchor="middle" class="hand" font-size="21" font-weight="700" fill="{col}">{label}</text>\n""")
        if i < len(stages) - 1:
            nx = stages[i + 1][1]
            parts.append(f'  <line x1="{cx + 128}" y1="161" x2="{nx - 128}" y2="161" stroke="{p["secondary"]}" stroke-width="2.5" marker-end="url(#arrowInk)" />\n')

    # Central Hub Node
    parts.append(f"""
  <rect x="740" y="218" width="440" height="106" rx="26" fill="{p['surface']}" stroke="{p['ink']}" stroke-width="3.5" filter="url(#cardShadow)" />
  <rect x="756" y="232" width="408" height="78" rx="18" fill="{p['purple_bg']}" stroke="{p['purple']}" stroke-width="1.8" stroke-dasharray="6 4" />
  <text x="960" y="269" text-anchor="middle" class="hand" font-size="29" font-weight="700" fill="{p['ink']}">Modern Data Engineer</text>
  <text x="960" y="297" text-anchor="middle" class="hand" font-size="18" fill="{p['secondary']}">Central Learning, Lab &amp; Production Hub</text>
""")

    # 5 Branches
    branches = [
        {
            "title": "LEARN",
            "color": p["blue"],
            "bg": p["blue_bg"],
            "arrow": "arrowBlue",
            "items": ["Foundations", "Technology guides", "Roadmaps", "Concepts", "Whiteboards"],
            "tag": "Mental Models",
        },
        {
            "title": "PRACTICE",
            "color": p["purple"],
            "bg": p["purple_bg"],
            "arrow": "arrowPurple",
            "items": ["SQL", "Python", "PySpark", "Spark SQL", "Interactive simulators"],
            "tag": "Hands-On Labs",
        },
        {
            "title": "BUILD",
            "color": p["teal"],
            "bg": p["teal_bg"],
            "arrow": "arrowTeal",
            "items": ["End-to-end projects", "System design", "Architecture blueprints", "Deployment", "Operations"],
            "tag": "Flagship Systems",
        },
        {
            "title": "TROUBLESHOOT",
            "color": p["orange"],
            "bg": p["orange_bg"],
            "arrow": "arrowOrange",
            "items": ["Incidents", "Performance", "Recovery", "Reconciliation", "Cost optimisation"],
            "tag": "Prod Readiness",
        },
        {
            "title": "INTERVIEW",
            "color": p["green"],
            "bg": p["green_bg"],
            "arrow": "arrowGreen",
            "items": ["Role-based preparation", "Coding assessments", "Architecture interviews", "Mock interviews", "Company research"],
            "tag": "Career Outcomes",
        },
    ]

    card_w = 332
    gap = 30
    total_w = 5 * card_w + 4 * gap
    start_x = (1920 - total_w) // 2
    card_y = 408
    card_h = 432

    for idx, b in enumerate(branches):
        x = start_x + idx * (card_w + gap)
        cx = x + card_w // 2
        # Curved connector from central hub
        src_x = 960 + (idx - 2) * 82
        parts.append(f'  <path d="M {src_x} 324 C {src_x} 368, {cx} 360, {cx} {card_y - 8}" fill="none" stroke="{b["color"]}" stroke-width="3" marker-end="url(#{b["arrow"]})" />\n')

        # Branch Card
        parts.append(f"""  <rect x="{x}" y="{card_y}" width="{card_w}" height="{card_h}" rx="20" fill="{p['surface']}" stroke="{b['color']}" stroke-width="3" filter="url(#cardShadow)" />
  <rect x="{x}" y="{card_y}" width="{card_w}" height="68" rx="18" fill="{b['bg']}" />
  <rect x="{x}" y="{card_y + 44}" width="{card_w}" height="24" fill="{b['bg']}" />
  <line x1="{x}" y1="{card_y + 68}" x2="{x + card_w}" y2="{card_y + 68}" stroke="{b['color']}" stroke-width="2" />
  <text x="{cx}" y="{card_y + 44}" text-anchor="middle" class="hand" font-size="27" font-weight="700" fill="{b['color']}">{b['title']}</text>
""")
        for j, item in enumerate(b["items"]):
            iy = card_y + 114 + j * 54
            parts.append(f"""  <rect x="{x + 22}" y="{iy - 28}" width="{card_w - 44}" height="42" rx="10" fill="{p['surface_alt']}" stroke="{p['border']}" stroke-width="1.5" />
  <circle cx="{x + 42}" cy="{iy - 7}" r="5.5" fill="{b['color']}" />
  <text x="{x + 60}" y="{iy}" class="hand" font-size="19" fill="{p['ink']}">{item}</text>\n""")

        parts.append(f"""  <rect x="{cx - 95}" y="{card_y + card_h - 46}" width="190" height="30" rx="15" fill="{b['bg']}" stroke="{b['color']}" stroke-width="1.5" />
  <text x="{cx}" y="{card_y + card_h - 25}" text-anchor="middle" class="mono" font-size="13" font-weight="600" fill="{b['color']}">{b['tag']}</text>\n""")

    # Bottom Utility Bar
    bar_y = 900
    bar_x = 180
    bar_w = 1560
    parts.append(f"""
  <rect x="{bar_x}" y="{bar_y}" width="{bar_w}" height="88" rx="22" fill="{p['surface']}" stroke="{p['teal']}" stroke-width="2.8" filter="url(#cardShadow)" />
  <text x="{bar_x + 40}" y="{bar_y + 52}" class="mono" font-size="14" font-weight="700" fill="{p['muted']}">UTILITY BAR</text>
""")
    utils = ["Search", "Bookmarks", "Progress", "Resources", "Settings"]
    ux_start = bar_x + 210
    uw = 250
    for i, u in enumerate(utils):
        ux = ux_start + i * 265
        parts.append(f"""  <rect x="{ux}" y="{bar_y + 20}" width="{uw - 24}" height="48" rx="14" fill="{p['teal_bg']}" stroke="{p['teal']}" stroke-width="2" />
  <text x="{ux + (uw - 24) // 2}" y="{bar_y + 51}" text-anchor="middle" class="hand" font-size="22" font-weight="700" fill="{p['ink']}">{u}</text>\n""")
        if i < len(utils) - 1:
            parts.append(f'  <line x1="{ux + uw - 9}" y1="{bar_y + 28}" x2="{ux + uw - 9}" y2="{bar_y + 60}" stroke="{p["border"]}" stroke-width="2" />\n')

    # Footer
    parts.append(f"""
  <text x="960" y="1038" text-anchor="middle" class="mono" font-size="14" fill="{p['muted']}">Reference Architecture · moderndataengineer.uk + data-engineering-handbook · Theme: {theme.upper()} · 3840×2160</text>
</svg>
""")
    return "".join(parts)


def build_race_svg(theme: str) -> str:
    p = PALETTES[theme]
    parts = [svg_header(p, "Why Search Results Become Incorrect")]

    parts.append(f"""
  <text x="960" y="60" text-anchor="middle" class="hand" font-size="44" font-weight="700" fill="{p['ink']}">Why Search Results Become Incorrect</text>
  <text x="960" y="95" text-anchor="middle" class="hand" font-size="21" fill="{p['secondary']}">Out-of-Order Async Responses · Race Condition vs Cancelled &amp; Request-ID Guarded Fetch</text>
""")

    # LEFT PANEL: INCORRECT
    parts.append(f"""
  <rect x="64" y="122" width="872" height="632" rx="22" fill="{p['surface']}" stroke="{p['red']}" stroke-width="3.2" filter="url(#cardShadow)" />
  <rect x="64" y="122" width="872" height="58" rx="20" fill="{p['red_bg']}" />
  <rect x="64" y="160" width="872" height="20" fill="{p['red_bg']}" />
  <line x1="64" y1="180" x2="936" y2="180" stroke="{p['red']}" stroke-width="2" />
  <text x="500" y="161" text-anchor="middle" class="hand" font-size="27" font-weight="700" fill="{p['red']}">INCORRECT — Unguarded Async Fetch (Stale Overwrite)</text>
""")

    # Sequence lifelines Left
    lifelines_l = [("User", 170, p["blue"]), ("Search UI", 470, p["purple"]), ("Search API", 790, p["teal"])]
    for label, lx, col in lifelines_l:
        parts.append(f"""  <rect x="{lx - 78}" y="198" width="156" height="42" rx="12" fill="{p['surface_alt']}" stroke="{col}" stroke-width="2.2" />
  <text x="{lx}" y="226" text-anchor="middle" class="hand" font-size="20" font-weight="700" fill="{col}">{label}</text>
  <line x1="{lx}" y1="242" x2="{lx}" y2="718" stroke="{p['border']}" stroke-width="2" stroke-dasharray="6 6" />\n""")

    left_steps = [
        (280, 170, 470, "1. User types 'Spark'", "arrowBlue", p["ink"], "start"),
        (332, 470, 790, "2. Request A starts (q='Spark')", "arrowPurple", p["purple"], "start"),
        (386, 170, 470, "3. User types 'Spark skew'", "arrowBlue", p["ink"], "start"),
        (438, 470, 790, "4. Request B starts (q='Spark skew')", "arrowPurple", p["purple"], "start"),
        (498, 790, 470, "5. Request B completes FIRST", "arrowGreen", p["green"], "end"),
        (548, 470, 170, "6. Correct results appear ✓", "arrowGreen", p["green"], "end"),
        (612, 790, 470, "7. Request A completes LATER (slow!)", "arrowRed", p["red"], "end"),
        (666, 470, 170, "8. STALE results overwrite correct! ✗", "arrowRed", p["red"], "end"),
    ]
    for y, x1, x2, label, arr, col, _ in left_steps:
        mid = (x1 + x2) // 2
        parts.append(f"""  <line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="{col}" stroke-width="2.8" marker-end="url(#{arr})" />
  <rect x="{mid - 145}" y="{y - 25}" width="290" height="22" rx="6" fill="{p['surface']}" />
  <text x="{mid}" y="{y - 9}" text-anchor="middle" class="hand" font-size="15.5" font-weight="700" fill="{col}">{label}</text>\n""")

    # Red warning badge on step 8
    parts.append(f"""  <rect x="112" y="692" width="776" height="42" rx="12" fill="{p['red_bg']}" stroke="{p['red']}" stroke-width="1.8" />
  <text x="500" y="719" text-anchor="middle" class="mono" font-size="14" font-weight="700" fill="{p['red']}">BUG: Last response to arrive wins, NOT the latest query typed by the user.</text>
""")

    # RIGHT PANEL: CORRECT
    parts.append(f"""
  <rect x="984" y="122" width="872" height="632" rx="22" fill="{p['surface']}" stroke="{p['green']}" stroke-width="3.2" filter="url(#cardShadow)" />
  <rect x="984" y="122" width="872" height="58" rx="20" fill="{p['green_bg']}" />
  <rect x="984" y="160" width="872" height="20" fill="{p['green_bg']}" />
  <line x1="984" y1="180" x2="1856" y2="180" stroke="{p['green']}" stroke-width="2" />
  <text x="1420" y="161" text-anchor="middle" class="hand" font-size="27" font-weight="700" fill="{p['green']}">CORRECT — AbortController + Latest Request ID</text>
""")

    lifelines_r = [("User", 1090, p["blue"]), ("Search UI", 1390, p["purple"]), ("Search API", 1710, p["teal"])]
    for label, lx, col in lifelines_r:
        parts.append(f"""  <rect x="{lx - 78}" y="198" width="156" height="42" rx="12" fill="{p['surface_alt']}" stroke="{col}" stroke-width="2.2" />
  <text x="{lx}" y="226" text-anchor="middle" class="hand" font-size="20" font-weight="700" fill="{col}">{label}</text>
  <line x1="{lx}" y1="242" x2="{lx}" y2="718" stroke="{p['border']}" stroke-width="2" stroke-dasharray="6 6" />\n""")

    right_steps = [
        (280, 1090, 1390, "1. User types 'Spark'", "arrowBlue", p["ink"]),
        (332, 1390, 1710, "2. Request #1 starts (signal A)", "arrowPurple", p["purple"]),
        (386, 1090, 1390, "3. User types 'Spark skew'", "arrowBlue", p["ink"]),
        (434, 1390, 1710, "4. AbortController.abort() cancels #1", "arrowOrange", p["orange"]),
        (488, 1390, 1710, "5. Request #2 starts (latestId = 2)", "arrowPurple", p["purple"]),
        (546, 1710, 1390, "6. Response #2 arrives (id === latestId)", "arrowGreen", p["green"]),
        (596, 1390, 1090, "7. Display correct results + stop spinner", "arrowGreen", p["green"]),
        (654, 1710, 1390, "8. Late #1 arrives → IGNORED (1 !== 2)", "arrowInk", p["muted"]),
    ]
    for y, x1, x2, label, arr, col in right_steps:
        mid = (x1 + x2) // 2
        dash = ' stroke-dasharray="7 5"' if "IGNORED" in label else ""
        parts.append(f"""  <line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="{col}" stroke-width="2.8"{dash} marker-end="url(#{arr})" />
  <rect x="{mid - 150}" y="{y - 25}" width="300" height="22" rx="6" fill="{p['surface']}" />
  <text x="{mid}" y="{y - 9}" text-anchor="middle" class="hand" font-size="15.5" font-weight="700" fill="{col}">{label}</text>\n""")

    parts.append(f"""  <rect x="1032" y="692" width="776" height="42" rx="12" fill="{p['green_bg']}" stroke="{p['green']}" stroke-width="1.8" />
  <text x="1420" y="719" text-anchor="middle" class="mono" font-size="13.5" font-weight="700" fill="{p['green']}">SAFE: Even if a proxy ignores abort(), requestId !== latestId drops stale data.</text>
""")

    # Five Control Roles Row
    roles = [
        ("Debounce", "120ms timer reduces\nrequest frequency while\nthe user is typing.", p["blue"], p["blue_bg"]),
        ("AbortController", "Cancels in-flight HTTP\nrequests &amp; frees browser\nnetwork sockets early.", p["orange"], p["orange_bg"]),
        ("Latest Request ID", "Monotonic ref counter\nblocks stale responses\nfrom overwriting state.", p["purple"], p["purple_bg"]),
        ("Loading State", "Only the active latest\nrequest may set or clear\nthe loading indicator.", p["teal"], p["teal_bg"]),
        ("Error Handling", "Ignore AbortError; clear\nstale results &amp; jump cards\non real API/500 errors.", p["green"], p["green_bg"]),
    ]
    rw, rg = 338, 25
    rx0 = (1920 - (5 * rw + 4 * rg)) // 2
    ry = 782
    for i, (rtitle, rdesc, col, bg) in enumerate(roles):
        x = rx0 + i * (rw + rg)
        parts.append(f"""  <rect x="{x}" y="{ry}" width="{rw}" height="142" rx="16" fill="{bg}" stroke="{col}" stroke-width="2.4" filter="url(#cardShadow)" />
  <text x="{x + rw // 2}" y="{ry + 36}" text-anchor="middle" class="hand" font-size="22" font-weight="700" fill="{col}">{rtitle}</text>\n""")
        for k, line in enumerate(rdesc.splitlines()):
            parts.append(f'  <text x="{x + rw // 2}" y="{ry + 68 + k * 24}" text-anchor="middle" class="hand" font-size="16" fill="{p["ink"]}">{line}</text>\n')

    # Bottom Takeaway
    parts.append(f"""
  <rect x="180" y="952" width="1560" height="72" rx="18" fill="{p['surface']}" stroke="{p['ink']}" stroke-width="2.8" filter="url(#cardShadow)" />
  <text x="960" y="997" text-anchor="middle" class="hand" font-size="26" font-weight="700" fill="{p['ink']}">“Debouncing reduces request frequency. Cancellation and request identity protect result correctness.”</text>
  <text x="960" y="1054" text-anchor="middle" class="mono" font-size="13.5" fill="{p['muted']}">Verified in moderndataengineer/src/components/command-palette-modal.tsx · Theme: {theme.upper()} · 3840×2160</text>
</svg>
""")
    return "".join(parts)


def build_payment_svg(theme: str) -> str:
    p = PALETTES[theme]
    parts = [svg_header(p, "How a Successful Spark Job Overstated Payments by 90%")]

    # Title
    parts.append(f"""
  <text x="960" y="54" text-anchor="middle" class="hand" font-size="41" font-weight="700" fill="{p['ink']}">How a Successful Spark Job Overstated Payments by 90%</text>
  <text x="960" y="86" text-anchor="middle" class="hand" font-size="19.5" fill="{p['secondary']}">Join Fan-Out on Unbounded Dimension History · Why Correctness Precedes Performance Optimization</text>
""")

    # Top Input Banner
    parts.append(f"""
  <rect x="260" y="104" width="1400" height="62" rx="16" fill="{p['blue_bg']}" stroke="{p['blue']}" stroke-width="2.6" filter="url(#cardShadow)" />
  <text x="960" y="143" text-anchor="middle" class="mono" font-size="21" font-weight="700" fill="{p['blue']}">INPUT: 100,000 payments  ×  100 cents each  =  10,000,000 expected cents ($100,000.00)</text>
""")

    # THREE COLUMNS: LEFT (Incorrect), CENTRE (Investigation), RIGHT (Correct)
    col_y = 192
    col_h = 540

    # LEFT: INCORRECT
    parts.append(f"""
  <rect x="54" y="{col_y}" width="576" height="{col_h}" rx="20" fill="{p['surface']}" stroke="{p['red']}" stroke-width="3" filter="url(#cardShadow)" />
  <rect x="54" y="{col_y}" width="576" height="52" rx="18" fill="{p['red_bg']}" />
  <rect x="54" y="{col_y + 34}" width="576" height="18" fill="{p['red_bg']}" />
  <line x1="54" y1="{col_y + 52}" x2="630" y2="{col_y + 52}" stroke="{p['red']}" stroke-width="2" />
  <text x="342" y="{col_y + 35}" text-anchor="middle" class="hand" font-size="24" font-weight="700" fill="{p['red']}">INCORRECT — Equality-Only Join</text>
""")
    left_boxes = [
        (col_y + 72, "Payment fact table (100,000 rows)", "merchant_id, payment_ts, amount_cents", p["blue"], p["blue_bg"]),
        (col_y + 158, "Merchant history (SCD Type 2)", "Multiple rows per merchant_id over time", p["teal"], p["teal_bg"]),
        (col_y + 244, "Equality-only join (MISSING dates!)", "ON p.merchant_id = m.merchant_id", p["red"], p["red_bg"]),
        (col_y + 330, "Multiple matching dimension records", "1 payment × 2 (or N) active/expired versions", p["orange"], p["orange_bg"]),
        (col_y + 416, "190,000 joined rows → 19,000,000 cents", "+90% overstatement · fan-out · wrong grain!", p["red"], p["red_bg"]),
    ]
    for i, (by, title, sub, col, bg) in enumerate(left_boxes):
        parts.append(f"""  <rect x="86" y="{by}" width="512" height="62" rx="12" fill="{bg}" stroke="{col}" stroke-width="2.2" />
  <text x="342" y="{by + 27}" text-anchor="middle" class="hand" font-size="18.5" font-weight="700" fill="{col}">{title}</text>
  <text x="342" y="{by + 49}" text-anchor="middle" class="mono" font-size="13.5" fill="{p['ink']}">{sub}</text>\n""")
        if i < len(left_boxes) - 1:
            parts.append(f'  <line x1="342" y1="{by + 64}" x2="342" y2="{by + 84}" stroke="{p["red"]}" stroke-width="2.5" marker-end="url(#arrowRed)" />\n')

    # CENTRE: INVESTIGATION
    parts.append(f"""
  <rect x="656" y="{col_y}" width="608" height="{col_h}" rx="20" fill="{p['surface']}" stroke="{p['orange']}" stroke-width="3" filter="url(#cardShadow)" />
  <rect x="656" y="{col_y}" width="608" height="52" rx="18" fill="{p['orange_bg']}" />
  <rect x="656" y="{col_y + 34}" width="608" height="18" fill="{p['orange_bg']}" />
  <line x1="656" y1="{col_y + 52}" x2="1264" y2="{col_y + 52}" stroke="{p['orange']}" stroke-width="2" />
  <text x="960" y="{col_y + 35}" text-anchor="middle" class="hand" font-size="24" font-weight="700" fill="{p['orange']}">INVESTIGATION — 7-Step Root-Cause Check</text>
""")
    inv_steps = [
        "1. Verify payment grain (1 row per payment_id)",
        "2. Compare row counts (before join vs after join)",
        "3. Inspect dimension history (SCD-2 versions)",
        "4. Identify duplicate matches (GROUP BY merchant_id)",
        "5. Inspect temporal validity (effective_from / to)",
        "6. Reconcile cents (SUM(amount_cents) delta = 0)",
        "7. Investigate Spark skew SEPARATELY (don't hide bug)",
    ]
    for i, step in enumerate(inv_steps):
        sy = col_y + 74 + i * 52
        parts.append(f"""  <rect x="688" y="{sy}" width="544" height="40" rx="10" fill="{p['surface_alt']}" stroke="{p['orange']}" stroke-width="1.6" />
  <text x="708" y="{sy + 26}" class="hand" font-size="18" font-weight="700" fill="{p['ink']}">{step}</text>\n""")

    # Miniature temporal-history boundary example inside centre bottom
    tx, ty = 688, col_y + 446
    parts.append(f"""  <rect x="{tx}" y="{ty}" width="544" height="78" rx="10" fill="{p['purple_bg']}" stroke="{p['purple']}" stroke-width="1.8" />
  <text x="{tx + 14}" y="{ty + 22}" class="mono" font-size="12.5" font-weight="700" fill="{p['purple']}">TEMPORAL BOUNDARY [effective_from, effective_to)</text>
  <text x="{tx + 14}" y="{ty + 45}" class="mono" font-size="12" fill="{p['ink']}">M1 v1: [2026-01-01, 2026-06-01)  tier=STANDARD</text>
  <text x="{tx + 14}" y="{ty + 65}" class="mono" font-size="12" fill="{p['green']}">M1 v2: [2026-06-01, 9999-12-31)  tier=ENTERPRISE  ← tx=2026-06-01</text>
""")

    # RIGHT: CORRECT
    parts.append(f"""
  <rect x="1290" y="{col_y}" width="576" height="{col_h}" rx="20" fill="{p['surface']}" stroke="{p['green']}" stroke-width="3" filter="url(#cardShadow)" />
  <rect x="1290" y="{col_y}" width="576" height="52" rx="18" fill="{p['green_bg']}" />
  <rect x="1290" y="{col_y + 34}" width="576" height="18" fill="{p['green_bg']}" />
  <line x1="1290" y1="{col_y + 52}" x2="1866" y2="{col_y + 52}" stroke="{p['green']}" stroke-width="2" />
  <text x="1578" y="{col_y + 35}" text-anchor="middle" class="hand" font-size="24" font-weight="700" fill="{p['green']}">CORRECT — Effective-Date Join</text>
""")
    right_boxes = [
        (col_y + 72, "Payment fact table (100,000 rows)", "merchant_id, payment_ts, amount_cents", p["blue"], p["blue_bg"]),
        (col_y + 158, "Merchant history (non-overlapping)", "[effective_from, effective_to) validated", p["teal"], p["teal_bg"]),
        (col_y + 244, "Effective-date join (half-open range)", "ts &gt;= effective_from AND ts &lt; effective_to", p["green"], p["green_bg"]),
        (col_y + 330, "One valid historical match per payment", "COUNT(output) == COUNT(input) enforced", p["purple"], p["purple_bg"]),
        (col_y + 416, "100,000 output rows → 10,000,000 cents", "Exact financial reconciliation · 0% variance ✓", p["green"], p["green_bg"]),
    ]
    for i, (by, title, sub, col, bg) in enumerate(right_boxes):
        parts.append(f"""  <rect x="1322" y="{by}" width="512" height="62" rx="12" fill="{bg}" stroke="{col}" stroke-width="2.2" />
  <text x="1578" y="{by + 27}" text-anchor="middle" class="hand" font-size="18.5" font-weight="700" fill="{col}">{title}</text>
  <text x="1578" y="{by + 49}" text-anchor="middle" class="mono" font-size="13.5" fill="{p['ink']}">{sub}</text>\n""")
        if i < len(right_boxes) - 1:
            parts.append(f'  <line x1="1578" y1="{by + 64}" x2="1578" y2="{by + 84}" stroke="{p["green"]}" stroke-width="2.5" marker-end="url(#arrowGreen)" />\n')

    # Bottom Lifecycle Strip
    ly = 772
    parts.append(f"""
  <rect x="54" y="{ly}" width="1812" height="126" rx="20" fill="{p['surface']}" stroke="{p['border']}" stroke-width="2.4" filter="url(#cardShadow)" />
  <text x="960" y="{ly + 34}" text-anchor="middle" class="mono" font-size="15" font-weight="700" fill="{p['muted']}">INCIDENT &amp; REMEDIATION LIFECYCLE</text>
""")
    lifecycle = [
        ("Detect", p["red"], p["red_bg"]),
        ("Investigate", p["orange"], p["orange_bg"]),
        ("Correct", p["blue"], p["blue_bg"]),
        ("Reconcile", p["green"], p["green_bg"]),
        ("Optimise", p["purple"], p["purple_bg"]),
        ("Replay", p["teal"], p["teal_bg"]),
        ("Monitor", p["green"], p["green_bg"]),
    ]
    lw = 212
    lg = 38
    lx0 = (1920 - (7 * lw + 6 * lg)) // 2
    for i, (stage, col, bg) in enumerate(lifecycle):
        sx = lx0 + i * (lw + lg)
        parts.append(f"""  <rect x="{sx}" y="{ly + 50}" width="{lw}" height="56" rx="14" fill="{bg}" stroke="{col}" stroke-width="2.4" />
  <text x="{sx + lw // 2}" y="{ly + 86}" text-anchor="middle" class="hand" font-size="23" font-weight="700" fill="{col}">{stage}</text>\n""")
        if i < len(lifecycle) - 1:
            parts.append(f'  <line x1="{sx + lw + 4}" y1="{ly + 78}" x2="{sx + lw + lg - 6}" y2="{ly + 78}" stroke="{p["secondary"]}" stroke-width="2.5" marker-end="url(#arrowInk)" />\n')

    # Bottom Takeaway
    parts.append(f"""
  <rect x="260" y="928" width="1400" height="72" rx="18" fill="{p['surface']}" stroke="{p['ink']}" stroke-width="2.8" filter="url(#cardShadow)" />
  <text x="960" y="973" text-anchor="middle" class="hand" font-size="28" font-weight="700" fill="{p['ink']}">“A faster join can still return the wrong financial total.”</text>
  <text x="960" y="1044" text-anchor="middle" class="mono" font-size="13.5" fill="{p['muted']}">Reference Incident Diagram · data-engineering-handbook · Theme: {theme.upper()} · 3840×2160</text>
</svg>
""")
    return "".join(parts)


DIAGRAMS = [
    ("modern-data-engineer-information-architecture", "Modern Data Engineer — From Learning to Production", build_ia_svg),
    ("search-request-race-condition", "Why Search Results Become Incorrect", build_race_svg),
    ("payment-settlement-90-percent-overstatement", "How a Successful Spark Job Overstated Payments by 90%", build_payment_svg),
]


def render_svg_to_webp(svg_path: Path, webp_path: Path) -> dict[str, object]:
    with tempfile.TemporaryDirectory() as tmp:
        html_path = Path(tmp) / "render.html"
        png_path = Path(tmp) / "render.png"
        html = f"""<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  html, body {{ margin: 0; padding: 0; width: 1920px; height: 1080px; overflow: hidden; background: transparent; }}
  img {{ display: block; width: 1920px; height: 1080px; }}
</style>
</head>
<body>
  <img src="file://{svg_path}" width="1920" height="1080" />
</body>
</html>"""
        html_path.write_text(html, encoding="utf-8")

        subprocess.run(
            [
                CHROME_BIN,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--force-device-scale-factor=2",
                "--window-size=1920,1080",
                f"--screenshot={png_path}",
                f"file://{html_path}",
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

        subprocess.run(
            [CWEBP_BIN, "-q", "90", "-m", "4", str(png_path), "-o", str(webp_path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    raw_head = webp_path.read_bytes()[:12]
    assert raw_head[:4] == b"RIFF" and raw_head[8:12] == b"WEBP", f"Invalid WebP header for {webp_path}"
    with Image.open(webp_path) as im:
        width, height = im.size
        fmt = im.format
    assert (width, height) == (3840, 2160), f"Expected 3840x2160, got {width}x{height} for {webp_path}"
    assert fmt == "WEBP", f"Expected WEBP format, got {fmt}"
    return {
        "file": webp_path.name,
        "svg": svg_path.name,
        "width": width,
        "height": height,
        "format": fmt,
        "bytes": webp_path.stat().st_size,
        "riff_webp_verified": True,
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = {
        "schema_version": "1.0",
        "generator": "generate_reference_whiteboards.py",
        "renderer": "Google Chrome headless (--force-device-scale-factor=2) + cwebp -q 90",
        "target_resolution": "3840x2160",
        "aspect_ratio": "16:9",
        "assets": [],
    }
    for base, title, builder in DIAGRAMS:
        for theme in ("light", "dark"):
            suffix = "" if theme == "light" else "-dark"
            svg_path = OUT_DIR / f"{base}{suffix}.svg"
            webp_path = OUT_DIR / f"{base}{suffix}.webp"
            svg_text = builder(theme)
            ET.fromstring(svg_text)  # Fail fast on malformed XML
            svg_path.write_text(svg_text, encoding="utf-8")
            meta = render_svg_to_webp(svg_path, webp_path)
            meta["id"] = base
            meta["title"] = title
            meta["theme"] = theme
            meta["palette"] = {"bg": PALETTES[theme]["bg"], "ink": PALETTES[theme]["ink"]}
            manifest["assets"].append(meta)
            print(f"OK {webp_path.name}: {meta['width']}x{meta['height']} ({meta['bytes']:,} bytes)")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {manifest_path}")


if __name__ == "__main__":
    main()
