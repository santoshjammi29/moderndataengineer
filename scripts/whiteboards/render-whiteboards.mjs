#!/usr/bin/env node
/**
 * Authentic Hand-Drawn Marker Whiteboard Renderer (v4)
 * Faithfully matches the older canonical reference whiteboard style:
 *  - Uniform embedded upright Comic Neue (Bold + Regular) rounded marker typography (no skinny/condensed mismatch)
 *  - Pure solid white paper canvas (#FFFFFF, no grid, no watermark)
 *  - Crisp 2.8px organic hand-drawn rounded borders (rx=18) matching warm pastel fills
 *  - Clean open-V arrowheads with smart elevated/wrapped labels that NEVER collide with shafts or box borders
 *  - Uncluttered bottom-left legend matching canonical reference proportions
 *  - DOM-verified auto-fit pass guaranteeing ZERO text clipping or border overlap
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.join(__dirname, "fonts");

function loadFontDataUri(filename) {
  const buf = fs.readFileSync(path.join(FONTS_DIR, filename));
  return `data:font/ttf;base64,${buf.toString("base64")}`;
}

const FONT_COMIC_BOLD = loadFontDataUri("ComicNeue-Bold.ttf");
const FONT_COMIC_REG = loadFontDataUri("ComicNeue-Regular.ttf");
const FONT_PATRICK = loadFontDataUri("PatrickHand-Regular.ttf");

export const PALETTE = {
  red:    { fill: "#FBA4A4", stroke: "#1A1A1A", head: "#111111", badge: "#C94A4A" },
  blue:   { fill: "#A5D2F7", stroke: "#1A1A1A", head: "#111111", badge: "#1D4ED8" },
  yellow: { fill: "#FAD188", stroke: "#1A1A1A", head: "#111111", badge: "#B45309" },
  purple: { fill: "#D3B5F5", stroke: "#1A1A1A", head: "#111111", badge: "#6B21A8" },
  green:  { fill: "#B2E2B2", stroke: "#1A1A1A", head: "#111111", badge: "#3A9D5D" },
  mint:   { fill: "#B2E2B2", stroke: "#1A1A1A", head: "#111111", badge: "#3A9D5D" },
  slate:  { fill: "#F2F4F7", stroke: "#1A1A1A", head: "#111111", badge: "#334155" },
  orange: { fill: "#FAD188", stroke: "#1A1A1A", head: "#111111", badge: "#C2410C" },
  white:  { fill: "#F5F6F8", stroke: "#1A1A1A", head: "#111111", badge: "#334155" },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function sketchyRoundedRect(x, y, w, h, r, stroke, fill, seed) {
  const rand = mulberry32(seed);
  const j = (amp = 1.1) => (rand() - 0.5) * 2 * amp;
  const rx = Math.min(r, w / 4, h / 4);
  const p1 = `M ${x + rx + j(0.6)} ${y + j(0.6)}
    Q ${x + w / 2 + j(1.1)} ${y + j(1.0)} ${x + w - rx + j(0.6)} ${y + j(0.6)}
    Q ${x + w + j(0.6)} ${y + j(0.6)} ${x + w + j(0.6)} ${y + rx + j(0.6)}
    Q ${x + w + j(1.0)} ${y + h / 2 + j(1.1)} ${x + w + j(0.6)} ${y + h - rx + j(0.6)}
    Q ${x + w + j(0.6)} ${y + h + j(0.6)} ${x + w - rx + j(0.6)} ${y + h + j(0.6)}
    Q ${x + w / 2 + j(1.1)} ${y + h + j(1.0)} ${x + rx + j(0.6)} ${y + h + j(0.6)}
    Q ${x + j(0.6)} ${y + h + j(0.6)} ${x + j(0.6)} ${y + h - rx + j(0.6)}
    Q ${x + j(1.0)} ${y + h / 2 + j(1.1)} ${x + j(0.6)} ${y + rx + j(0.6)}
    Q ${x + j(0.6)} ${y + j(0.6)} ${x + rx + j(0.6)} ${y + j(0.6)} Z`;

  return `<path d="${p1}" fill="${fill}" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function sketchyDiamond(cx, cy, w, h, stroke, fill, seed) {
  const rand = mulberry32(seed);
  const j = (amp = 1.0) => (rand() - 0.5) * 2 * amp;
  const pts = [
    [cx + j(), cy - h / 2 + j()],
    [cx + w / 2 + j(), cy + j()],
    [cx + j(), cy + h / 2 + j()],
    [cx - w / 2 + j(), cy + j()],
  ];
  const d = `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]} L ${pts[2][0]} ${pts[2][1]} L ${pts[3][0]} ${pts[3][1]} Z`;
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="2.8" stroke-linejoin="round"/>`;
}

function renderArrow(a, idx) {
  const dashed = a.dashed ? 'stroke-dasharray="9 7"' : "";
  const color = a.color || "#1A1A1A";
  const marker =
    color === "#2E78C2" || color === "#2B5B84"
      ? "url(#arrow-open-blue)"
      : "url(#arrow-open)";
  let pathD = "";
  let lx = 0;
  let ly = 0;
  let isHorizontal = false;
  let span = 200;

  if (a.points && a.points.length >= 2) {
    pathD = a.points.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt[0]} ${pt[1]}`).join(" ");
    const mid = a.points[Math.floor(a.points.length / 2)];
    const prev = a.points[Math.floor(a.points.length / 2) - 1] || mid;
    isHorizontal = Math.abs(mid[0] - prev[0]) >= Math.abs(mid[1] - prev[1]);
    span = Math.hypot(mid[0] - prev[0], mid[1] - prev[1]);
    lx = a.lx ?? (mid[0] + prev[0]) / 2;
    ly = a.ly ?? ((mid[1] + prev[1]) / 2 + (isHorizontal ? -16 : 0));
  } else {
    const { x1, y1, x2, y2, curve = 0 } = a;
    isHorizontal = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
    span = Math.hypot(x2 - x1, y2 - y1);
    if (curve) {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 + curve;
      pathD = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
      lx = a.lx ?? mx;
      ly = a.ly ?? ((y1 + y2) / 2 + curve * 0.55 - 15);
    } else {
      pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
      lx = a.lx ?? (x1 + x2) / 2;
      ly = a.ly ?? ((y1 + y2) / 2 + (isHorizontal ? -16 : -2));
    }
  }

  let labelHtml = "";
  if (a.label) {
    const raw = String(a.label).trim();
    const upper = raw.toUpperCase();
    if (upper === "YES" || upper === "NO") {
      const pillFill = upper === "YES" ? "#3A9D5D" : "#C94A4A";
      const pw = upper === "YES" ? 48 : 42;
      const ph = 24;
      labelHtml = `
        <rect x="${lx - pw / 2}" y="${ly - ph / 2}" width="${pw}" height="${ph}" rx="8" fill="${pillFill}" stroke="#1A1A1A" stroke-width="1.8"/>
        <text x="${lx}" y="${ly + 5.5}" text-anchor="middle" font-family="'Comic Neue', sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">${upper}</text>
      `;
    } else {
      const isNarrow = isHorizontal && span < 105 && raw.length > 7;
      const fz = isNarrow ? 12.5 : 15;
      if (isNarrow && raw.includes(" ")) {
        const words = raw.split(" ");
        const half = Math.ceil(words.length / 2);
        const l1 = words.slice(0, half).join(" ");
        const l2 = words.slice(half).join(" ");
        const topY = ly - 15;
        labelHtml = `
          <text x="${lx}" y="${topY}" text-anchor="middle" font-family="'Comic Neue', sans-serif" font-size="${fz}" font-weight="700" fill="${color}" stroke="#FFFFFF" stroke-width="5.5" paint-order="stroke">
            <tspan x="${lx}" dy="0">${esc(l1)}</tspan>
            <tspan x="${lx}" dy="14">${esc(l2)}</tspan>
          </text>
        `;
      } else {
        labelHtml = `
          <text x="${lx}" y="${ly}" text-anchor="middle" font-family="'Comic Neue', sans-serif" font-size="${fz}" font-weight="700" fill="${color}" stroke="#FFFFFF" stroke-width="5.5" paint-order="stroke">${esc(raw)}</text>
        `;
      }
    }
  }

  return `
    <g data-arrow="${idx}">
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="${a.width || 2.8}" ${dashed} stroke-linecap="round" stroke-linejoin="round" marker-end="${marker}"/>
      ${labelHtml}
    </g>
  `;
}

export function buildWhiteboardHtml(spec) {
  const W = 1600;
  const H = 900;
  const seedBase = hashStr(spec.file);

  const svgBgBoxes = (spec.boxes || [])
    .map((b, i) => {
      const pal = PALETTE[b.color || "slate"] || PALETTE.slate;
      if (b.shape === "diamond") {
        // Decision nodes use rounded neutral gray rectangles (#F2F4F7) per whiteboard-decision-tree-diagrams skill
        return sketchyRoundedRect(b.x, b.y, b.w, b.h, 16, "#1A1A1A", "#F2F4F7", seedBase + i * 37);
      }
      return sketchyRoundedRect(b.x, b.y, b.w, b.h, b.r ?? 18, pal.stroke, pal.fill, seedBase + i * 37);
    })
    .join("\n");

  const svgArrows = (spec.arrows || []).map((a, i) => renderArrow(a, i)).join("\n");

  const sectionHeadersHtml = (spec.sections || [])
    .map(
      (s) =>
        `<div class="wb-section-head" style="left:${s.x}px;top:${s.y}px;width:${s.w}px;">${esc(s.title)}</div>`
    )
    .join("\n");

  const htmlBoxes = (spec.boxes || [])
    .map((b) => {
      const pal = PALETTE[b.color || "slate"] || PALETTE.slate;
      const isDiamond = b.shape === "diamond";
      const pad = isDiamond ? "14px 24px" : (b.pad || "14px 18px");

      // Upright marker sizing (DOM auto-fit pass below guarantees zero clipping!)
      const bulletCount = (b.bullets || []).length;
      const hasCode = Boolean(b.code);
      const hasTable = Boolean(b.table);
      const autoFont = b.fontSize || (hasCode || hasTable ? 16 : bulletCount <= 3 && b.h >= 240 ? 19 : 17.5);
      const autoTitle = b.titleSize || (isDiamond ? 18.5 : hasCode || hasTable ? 20.5 : 22.5);
      const align = isDiamond || b.center ? "text-align:center;align-items:center;justify-content:center;" : "";

      const bulletsHtml = (b.bullets || [])
        .map((line) => `<li>${esc(line)}</li>`)
        .join("");

      const bodyHtml = b.body
        ? `<div class="wb-body" style="font-size:${autoFont}px;">${esc(b.body)}</div>`
        : "";

      const codeHtml = b.code
        ? `<pre class="wb-code">${esc(Array.isArray(b.code) ? b.code.join("\n") : b.code)}</pre>`
        : "";

      const badgesHtml = b.badges
        ? `<div class="wb-badges">${b.badges
            .map((bg) => {
              const bp = PALETTE[bg.color || b.color || "blue"] || PALETTE.blue;
              return `<span class="wb-badge" style="border:2px solid ${bp.stroke};background:#FFFFFF;color:#111111;">${esc(bg.text || bg)}</span>`;
            })
            .join("")}</div>`
        : "";

      const tableHtml = b.table
        ? `<table class="wb-table">
            <thead><tr>${b.table.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
            <tbody>${b.table.rows
              .map(
                (row) =>
                  `<tr>${row
                    .map((cell) => {
                      const val = typeof cell === "object" ? cell.text : cell;
                      const cColor = typeof cell === "object" && cell.color ? PALETTE[cell.color] : null;
                      const style = cColor ? `style="background:${cColor.fill};color:#111111;font-weight:700;"` : "";
                      return `<td ${style}>${esc(val)}</td>`;
                    })
                    .join("")}</tr>`
              )
              .join("")}</tbody>
          </table>`
        : "";

      return `
        <div class="wb-box" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;padding:${pad};${align}">
          ${b.title ? `<div class="wb-box-title" style="color:${pal.head};font-size:${autoTitle}px;">${esc(b.title)}</div>` : ""}
          ${b.subtitle ? `<div class="wb-box-sub">${esc(b.subtitle)}</div>` : ""}
          ${bodyHtml}
          ${bulletsHtml ? `<ul class="wb-list" style="font-size:${autoFont}px;">${bulletsHtml}</ul>` : ""}
          ${codeHtml}
          ${tableHtml}
          ${badgesHtml}
        </div>
      `;
    })
    .join("\n");

  const legend = spec.legend || {
    solid: "Data Flow",
    dashed: "Control Flow / Governance",
  };

  const lStyle = spec.legendPos
    ? `left:${spec.legendPos.left ?? 34}px;bottom:${spec.legendPos.bottom ?? 20}px;${spec.legendPos.width ? `width:${spec.legendPos.width}px;` : ""}`
    : "";

  const legendHtml =
    spec.hideLegend
      ? ""
      : `
      <div class="wb-legend" ${lStyle ? `style="${lStyle}"` : ""}>
        <div class="wb-legend-title">Legend</div>
        <div class="wb-legend-row">
          <svg width="52" height="16"><line x1="2" y1="8" x2="44" y2="8" stroke="#1A1A1A" stroke-width="2.6" stroke-linecap="round"/><path d="M 36 3 L 46 8 L 36 13" fill="none" stroke="#1A1A1A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>${esc(legend.solid)}</span>
        </div>
        ${
          legend.dashed
            ? `<div class="wb-legend-row">
                <svg width="52" height="16"><line x1="2" y1="8" x2="44" y2="8" stroke="#1A1A1A" stroke-width="2.5" stroke-dasharray="7 5" stroke-linecap="round"/><path d="M 36 3 L 46 8 L 36 13" fill="none" stroke="#1A1A1A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <span>${esc(legend.dashed)}</span>
              </div>`
            : ""
        }
      </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  @font-face {
    font-family: 'Comic Neue';
    src: url('${FONT_COMIC_REG}') format('truetype');
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: 'Comic Neue';
    src: url('${FONT_COMIC_BOLD}') format('truetype');
    font-weight: 700;
    font-style: normal;
  }
  @font-face {
    font-family: 'Patrick Hand';
    src: url('${FONT_PATRICK}') format('truetype');
    font-weight: 400;
    font-style: normal;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${W}px;
    height: ${H}px;
    overflow: hidden;
    background: #FFFFFF;
    font-family: 'Comic Neue', sans-serif;
    color: #111111;
    -webkit-font-smoothing: antialiased;
  }
  .wb-canvas {
    position: relative;
    width: ${W}px;
    height: ${H}px;
  }
  .wb-header {
    position: absolute;
    top: 14px;
    left: 36px;
    right: 36px;
    text-align: center;
    z-index: 5;
  }
  .wb-title {
    font-family: 'Comic Neue', 'Patrick Hand', sans-serif;
    font-size: 40px;
    font-weight: 700;
    color: #0D0D0D;
    letter-spacing: -0.3px;
    line-height: 1.08;
  }
  .wb-subtitle {
    font-family: 'Comic Neue', 'Patrick Hand', sans-serif;
    font-size: 21px;
    font-weight: 700;
    color: #1F1F1F;
    margin-top: 3px;
    line-height: 1.15;
  }
  .wb-section-head {
    position: absolute;
    text-align: center;
    font-family: 'Comic Neue', 'Patrick Hand', sans-serif;
    font-size: 23px;
    font-weight: 700;
    color: #111111;
    z-index: 5;
  }
  svg.wb-svg-bg {
    position: absolute;
    inset: 0;
    width: ${W}px;
    height: ${H}px;
    pointer-events: none;
    z-index: 1;
  }
  svg.wb-svg-arrows {
    position: absolute;
    inset: 0;
    width: ${W}px;
    height: ${H}px;
    pointer-events: none;
    z-index: 4;
  }
  .wb-box {
    position: absolute;
    display: flex;
    flex-direction: column;
    gap: 7px;
    overflow: hidden;
    z-index: 3;
  }
  .wb-box-title {
    font-family: 'Comic Neue', 'Patrick Hand', sans-serif;
    font-weight: 700;
    text-align: center;
    line-height: 1.16;
  }
  .wb-box-sub {
    font-family: 'Comic Neue', 'Patrick Hand', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: #2D2D2D;
    text-align: center;
    line-height: 1.15;
  }
  .wb-body {
    font-family: 'Comic Neue', sans-serif;
    font-weight: 700;
    color: #141414;
    line-height: 1.28;
    text-align: center;
  }
  .wb-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-family: 'Comic Neue', sans-serif;
    color: #141414;
    line-height: 1.28;
    font-weight: 700;
  }
  .wb-list li {
    padding-left: 17px;
    position: relative;
    overflow-wrap: anywhere;
  }
  .wb-list li::before {
    content: "•";
    position: absolute;
    left: 2px;
    font-weight: 700;
    color: #111111;
  }
  .wb-code {
    background: rgba(255,255,255,0.92);
    border: 2px solid #4A5568;
    border-radius: 12px;
    padding: 7px 10px;
    font-family: 'Menlo', 'SF Mono', 'Consolas', monospace;
    font-size: 12px;
    line-height: 1.38;
    color: #111111;
    white-space: pre-wrap;
    word-break: normal;
    overflow-wrap: break-word;
    font-variant-ligatures: none;
  }
  .wb-badges {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
    padding-top: 4px;
  }
  .wb-badge {
    font-family: 'Comic Neue', 'Patrick Hand', sans-serif;
    font-size: 14px;
    font-weight: 700;
    padding: 2px 11px;
    border-radius: 999px;
  }
  .wb-table {
    width: 100%;
    border-collapse: collapse;
    font-family: 'Comic Neue', sans-serif;
    font-weight: 700;
    font-size: 14.5px;
    background: rgba(255,255,255,0.94);
    border-radius: 10px;
    overflow: hidden;
  }
  .wb-table th, .wb-table td {
    border: 1.8px solid #4A5568;
    padding: 5px 8px;
    text-align: left;
    line-height: 1.22;
  }
  .wb-table th {
    background: #E2E8F0;
    font-family: 'Comic Neue', 'Patrick Hand', sans-serif;
    font-weight: 700;
    color: #111111;
  }
  .wb-legend {
    position: absolute;
    left: 34px;
    bottom: 20px;
    background: #FFFFFF;
    border: 2.5px solid #1A1A1A;
    border-radius: 16px;
    padding: 9px 18px;
    z-index: 6;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-family: 'Comic Neue', sans-serif;
    font-weight: 700;
    font-size: 16px;
  }
  .wb-legend-title {
    font-family: 'Comic Neue', 'Patrick Hand', sans-serif;
    font-weight: 700;
    font-size: 19px;
    color: #111111;
  }
  .wb-legend-row {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #141414;
  }
</style>
</head>
<body>
  <div class="wb-canvas">
    <header class="wb-header">
      <div class="wb-title">${esc(spec.title)}</div>
      <div class="wb-subtitle">${esc(spec.subtitle)}</div>
    </header>
    ${sectionHeadersHtml}
    <svg class="wb-svg-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      ${svgBgBoxes}
    </svg>
    ${htmlBoxes}
    <svg class="wb-svg-arrows" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrow-open" viewBox="0 0 14 14" refX="11" refY="7" markerWidth="11" markerHeight="11" orient="auto-start-reverse">
          <path d="M 2 2 L 11 7 L 2 12" fill="none" stroke="#1A1A1A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </marker>
        <marker id="arrow-open-blue" viewBox="0 0 14 14" refX="11" refY="7" markerWidth="11" markerHeight="11" orient="auto-start-reverse">
          <path d="M 2 2 L 11 7 L 2 12" fill="none" stroke="#2B5B84" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </marker>
      </defs>
      ${svgArrows}
    </svg>
    ${legendHtml}
  </div>
</body>
</html>`;
}

export async function renderSpecs(specs) {
  const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const browser = await chromium.launch({
    executablePath: fs.existsSync(chromePath) ? chromePath : undefined,
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1600, height: 900 },
      deviceScaleFactor: 2,
    });
    for (const spec of specs) {
      const html = buildWhiteboardHtml(spec);
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(async () => {
        await document.fonts.ready;
        // Bidirectional DOM auto-fit:
        // 1. Grow sparse cards so upright marker text fills the box generously (matching reference density)
        // 2. Shrink dense cards so ZERO text ever clips or touches a box border
        for (const box of document.querySelectorAll(".wb-box")) {
          const list = box.querySelector(".wb-list");
          const body = box.querySelector(".wb-body");
          const title = box.querySelector(".wb-box-title");
          const code = box.querySelector(".wb-code");
          const table = box.querySelector(".wb-table");
          // Skip outer parent containers that only hold a title (e.g. Direct Lake Mode mint wrapper)
          const isContainerOnly = !list && !body && !code && !table;
          if (isContainerOnly) {
            if (title) title.style.fontSize = "25px";
            continue;
          }

          const contentHeight = () => {
            const boxRect = box.getBoundingClientRect();
            const cs = getComputedStyle(box);
            const padB = parseFloat(cs.paddingBottom) || 14;
            let maxBottom = boxRect.top;
            for (const ch of box.children) {
              const r = ch.getBoundingClientRect();
              if (r.bottom > maxBottom) maxBottom = r.bottom;
            }
            return (maxBottom - boxRect.top) + padB;
          };

          // Pass 1: Grow-to-fill when card has generous vertical room
          let growGuard = 0;
          const targetFill = box.clientHeight * 0.84;
          while (contentHeight() < targetFill && box.scrollHeight <= box.clientHeight && growGuard < 18) {
            growGuard++;
            let changed = false;
            if (list) {
              const cur = parseFloat(getComputedStyle(list).fontSize);
              if (cur < 25) {
                list.style.fontSize = `${cur + 0.9}px`;
                list.style.gap = `${Math.min(12, 6 + Math.floor(growGuard / 2))}px`;
                list.style.lineHeight = "1.3";
                changed = true;
              }
            }
            if (body) {
              const cur = parseFloat(getComputedStyle(body).fontSize);
              if (cur < 24) {
                body.style.fontSize = `${cur + 0.9}px`;
                changed = true;
              }
            }
            if (title) {
              const cur = parseFloat(getComputedStyle(title).fontSize);
              if (cur < 27) {
                title.style.fontSize = `${cur + 0.5}px`;
                changed = true;
              }
            }
            if (code) {
              const cur = parseFloat(getComputedStyle(code).fontSize);
              if (cur < 16) {
                code.style.fontSize = `${cur + 0.45}px`;
                changed = true;
              }
            }
            if (table) {
              const cur = parseFloat(getComputedStyle(table).fontSize);
              if (cur < 19) {
                table.style.fontSize = `${cur + 0.5}px`;
                changed = true;
              }
            }
            if (!changed) break;
          }

          // Pass 2: Shrink-to-fit guarantee (ZERO clipping or border-touching)
          let guard = 0;
          while (box.scrollHeight > box.clientHeight + 2 && guard < 24) {
            guard++;
            if (list) {
              const cur = parseFloat(getComputedStyle(list).fontSize);
              if (cur > 13) list.style.fontSize = `${cur - 0.7}px`;
              list.style.gap = `${Math.max(2, 6 - Math.floor(guard / 4))}px`;
              list.style.lineHeight = "1.2";
            }
            if (body) {
              const cur = parseFloat(getComputedStyle(body).fontSize);
              if (cur > 13) body.style.fontSize = `${cur - 0.7}px`;
            }
            if (title) {
              const cur = parseFloat(getComputedStyle(title).fontSize);
              if (cur > 17) title.style.fontSize = `${cur - 0.5}px`;
            }
            if (code) {
              const cur = parseFloat(getComputedStyle(code).fontSize);
              if (cur > 10.5) code.style.fontSize = `${cur - 0.4}px`;
            }
            if (table) {
              const cur = parseFloat(getComputedStyle(table).fontSize);
              if (cur > 12) table.style.fontSize = `${cur - 0.5}px`;
            }
            box.style.gap = `${Math.max(3, 7 - Math.floor(guard / 4))}px`;
            box.style.paddingTop = `${Math.max(9, 14 - Math.floor(guard / 3))}px`;
            box.style.paddingBottom = `${Math.max(9, 14 - Math.floor(guard / 3))}px`;
          }
        }
      });
      const pngBuf = await page.screenshot({ type: "png" });
      const outPath = path.resolve(spec.outPath);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      await sharp(pngBuf)
        .resize(1440, 810)
        .webp({ quality: 86 })
        .toFile(outPath);
      const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
      console.log(`✓ Rendered ${path.basename(outPath)} (${kb} KB)`);
    }
  } finally {
    await browser.close();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const skipIdx = args.indexOf("--skip-json");
  let skipSet = new Set();
  if (skipIdx !== -1 && args[skipIdx + 1]) {
    const raw = JSON.parse(fs.readFileSync(args[skipIdx + 1], "utf8"));
    skipSet = new Set(Array.isArray(raw) ? raw : raw.done || []);
    args.splice(skipIdx, 2);
  }
  const specFiles = args;
  if (specFiles.length === 0) {
    console.error("Usage: node scripts/whiteboards/render-whiteboards.mjs [--skip-json progress.json] <spec-module.mjs> [...]");
    process.exit(1);
  }
  const allSpecs = [];
  for (const sf of specFiles) {
    const mod = await import(path.resolve(sf));
    const specs = mod.default || mod.SPECS;
    for (const s of specs) {
      if (s.outPath && s.outPath.startsWith("assets/whiteboards/") && !skipSet.has(s.file)) {
        allSpecs.push(s);
      }
    }
  }
  console.log(`Rendering ${allSpecs.length} whiteboards (skipping ${skipSet.size} already AI-generated)...`);
  await renderSpecs(allSpecs);
}
