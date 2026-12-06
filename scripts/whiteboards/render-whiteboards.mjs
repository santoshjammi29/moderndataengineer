#!/usr/bin/env node
/**
 * Authentic Hand-Drawn Marker Whiteboard Renderer
 * Matches the platform's canonical whiteboard aesthetic:
 *  - Pure white paper canvas (no dot-grid, no footer watermark)
 *  - Colored 3px hand-drawn marker outlines matching each pastel fill
 *  - Black marker ink (#111111) centered titles & handwritten body bullets (Chalkboard SE)
 *  - Open-V hand-drawn marker arrowheads (solid & dashed)
 *  - Crisp bottom-left Legend box with rounded 22px corners
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";

export const PALETTE = {
  red:    { fill: "#FADAD8", stroke: "#C04848", head: "#111111", badge: "#B91C1C" },
  blue:   { fill: "#D4E9FC", stroke: "#3178C6", head: "#111111", badge: "#1D4ED8" },
  yellow: { fill: "#FDECC8", stroke: "#D49424", head: "#111111", badge: "#B45309" },
  purple: { fill: "#EAD7FA", stroke: "#7C4DBA", head: "#111111", badge: "#6B21A8" },
  green:  { fill: "#D3F0D9", stroke: "#2E8540", head: "#111111", badge: "#15803D" },
  slate:  { fill: "#EEF2F6", stroke: "#4A5568", head: "#111111", badge: "#334155" },
  orange: { fill: "#FDE2C8", stroke: "#C96A24", head: "#111111", badge: "#C2410C" },
  white:  { fill: "#FFFFFF", stroke: "#1E293B", head: "#111111", badge: "#334155" },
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
  const j = (amp = 1.6) => (rand() - 0.5) * 2 * amp;
  const rx = Math.min(r, w / 4, h / 4);
  const p1 = `M ${x + rx + j(0.9)} ${y + j(0.9)}
    Q ${x + w / 2 + j(1.5)} ${y + j(1.4)} ${x + w - rx + j(0.9)} ${y + j(0.9)}
    Q ${x + w + j(0.9)} ${y + j(0.9)} ${x + w + j(0.9)} ${y + rx + j(0.9)}
    Q ${x + w + j(1.4)} ${y + h / 2 + j(1.5)} ${x + w + j(0.9)} ${y + h - rx + j(0.9)}
    Q ${x + w + j(0.9)} ${y + h + j(0.9)} ${x + w - rx + j(0.9)} ${y + h + j(0.9)}
    Q ${x + w / 2 + j(1.5)} ${y + h + j(1.4)} ${x + rx + j(0.9)} ${y + h + j(0.9)}
    Q ${x + j(0.9)} ${y + h + j(0.9)} ${x + j(0.9)} ${y + h - rx + j(0.9)}
    Q ${x + j(1.4)} ${y + h / 2 + j(1.5)} ${x + j(0.9)} ${y + rx + j(0.9)}
    Q ${x + j(0.9)} ${y + j(0.9)} ${x + rx + j(0.9)} ${y + j(0.9)} Z`;

  return `
    <path d="${p1}" fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  `;
}

function sketchyDiamond(cx, cy, w, h, stroke, fill, seed) {
  const rand = mulberry32(seed);
  const j = (amp = 1.4) => (rand() - 0.5) * 2 * amp;
  const pts = [
    [cx + j(), cy - h / 2 + j()],
    [cx + w / 2 + j(), cy + j()],
    [cx + j(), cy + h / 2 + j()],
    [cx - w / 2 + j(), cy + j()],
  ];
  const d = `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]} L ${pts[2][0]} ${pts[2][1]} L ${pts[3][0]} ${pts[3][1]} Z`;
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>`;
}

function renderArrow(a, idx) {
  const dashed = a.dashed ? 'stroke-dasharray="10 7"' : "";
  const color = a.color || "#1A1A1A";
  const marker = "url(#arrow-open)";
  let pathD = "";
  let lx = 0;
  let ly = 0;

  if (a.points && a.points.length >= 2) {
    pathD = a.points.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt[0]} ${pt[1]}`).join(" ");
    const mid = a.points[Math.floor(a.points.length / 2)];
    const prev = a.points[Math.floor(a.points.length / 2) - 1] || mid;
    lx = a.lx ?? (mid[0] + prev[0]) / 2;
    ly = a.ly ?? (mid[1] + prev[1]) / 2;
  } else {
    const { x1, y1, x2, y2, curve = 0 } = a;
    if (curve) {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 + curve;
      pathD = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
      lx = a.lx ?? mx;
      ly = a.ly ?? (y1 + y2) / 2 + curve * 0.55;
    } else {
      pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
      lx = a.lx ?? (x1 + x2) / 2;
      ly = a.ly ?? (y1 + y2) / 2;
    }
  }

  let labelHtml = "";
  if (a.label) {
    const estW = Math.max(48, a.label.length * 8.2 + 16);
    labelHtml = `
      <rect x="${lx - estW / 2}" y="${ly - 13}" width="${estW}" height="24" rx="8" fill="#FFFFFF" fill-opacity="0.96"/>
      <text x="${lx}" y="${ly + 4}" text-anchor="middle" font-family="'Chalkboard SE', 'Comic Sans MS', sans-serif" font-size="14" font-weight="700" fill="${color}">${esc(a.label)}</text>
    `;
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
        return sketchyDiamond(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, pal.stroke, pal.fill, seedBase + i * 37);
      }
      return sketchyRoundedRect(b.x, b.y, b.w, b.h, b.r ?? 22, pal.stroke, pal.fill, seedBase + i * 37);
    })
    .join("\n");

  const svgArrows = (spec.arrows || []).map((a, i) => renderArrow(a, i)).join("\n");

  const htmlBoxes = (spec.boxes || [])
    .map((b) => {
      const pal = PALETTE[b.color || "slate"] || PALETTE.slate;
      const isDiamond = b.shape === "diamond";
      const pad = isDiamond ? "16px 26px" : (b.pad || "12px 16px");
      const align = isDiamond || b.center ? "text-align:center;align-items:center;justify-content:center;" : "";

      const bulletsHtml = (b.bullets || [])
        .map((line) => `<li>${esc(line)}</li>`)
        .join("");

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
          ${b.title ? `<div class="wb-box-title" style="color:${pal.head};font-size:${b.titleSize || (isDiamond ? 17 : 19)}px;">${esc(b.title)}</div>` : ""}
          ${b.subtitle ? `<div class="wb-box-sub">${esc(b.subtitle)}</div>` : ""}
          ${bulletsHtml ? `<ul class="wb-list" style="font-size:${b.fontSize || 15}px;">${bulletsHtml}</ul>` : ""}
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

  const legendHtml =
    spec.hideLegend
      ? ""
      : `
      <div class="wb-legend">
        <div class="wb-legend-title">Legend</div>
        <div class="wb-legend-row">
          <svg width="46" height="16"><line x1="2" y1="8" x2="39" y2="8" stroke="#1A1A1A" stroke-width="2.6" stroke-linecap="round"/><path d="M 32 3 L 41 8 L 32 13" fill="none" stroke="#1A1A1A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>${esc(legend.solid)}</span>
        </div>
        ${
          legend.dashed
            ? `<div class="wb-legend-row">
                <svg width="46" height="16"><line x1="2" y1="8" x2="39" y2="8" stroke="#1A1A1A" stroke-width="2.5" stroke-dasharray="7 5" stroke-linecap="round"/><path d="M 32 3 L 41 8 L 32 13" fill="none" stroke="#1A1A1A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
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
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${W}px;
    height: ${H}px;
    overflow: hidden;
    background: #FFFFFF;
    font-family: 'Chalkboard SE', 'Comic Sans MS', 'Marker Felt', sans-serif;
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
    font-family: 'Chalkboard SE', 'Comic Sans MS', sans-serif;
    font-size: 36px;
    font-weight: 700;
    color: #0D0D0D;
    letter-spacing: -0.2px;
    line-height: 1.15;
  }
  .wb-subtitle {
    font-family: 'Chalkboard SE', 'Comic Sans MS', sans-serif;
    font-size: 18px;
    font-weight: 400;
    color: #222222;
    margin-top: 2px;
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
    gap: 6px;
    overflow: hidden;
    z-index: 3;
  }
  .wb-box-title {
    font-family: 'Chalkboard SE', 'Comic Sans MS', sans-serif;
    font-weight: 700;
    text-align: center;
    line-height: 1.2;
  }
  .wb-box-sub {
    font-size: 13.5px;
    font-weight: 400;
    color: #333333;
    text-align: center;
    line-height: 1.2;
  }
  .wb-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 5px;
    color: #141414;
    line-height: 1.32;
    font-weight: 400;
  }
  .wb-list li {
    padding-left: 16px;
    position: relative;
  }
  .wb-list li::before {
    content: "•";
    position: absolute;
    left: 2px;
    font-weight: 900;
    color: #111111;
  }
  .wb-code {
    background: rgba(255,255,255,0.92);
    border: 2px solid #4A5568;
    border-radius: 10px;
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
    margin-top: auto;
    padding-top: 4px;
  }
  .wb-badge {
    font-size: 12.5px;
    font-weight: 700;
    padding: 2px 10px;
    border-radius: 999px;
  }
  .wb-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
    background: rgba(255,255,255,0.94);
    border-radius: 8px;
    overflow: hidden;
  }
  .wb-table th, .wb-table td {
    border: 1.8px solid #4A5568;
    padding: 5px 8px;
    text-align: left;
    line-height: 1.25;
  }
  .wb-table th {
    background: #E2E8F0;
    font-weight: 700;
    color: #111111;
  }
  .wb-legend {
    position: absolute;
    left: 34px;
    bottom: 20px;
    background: #FFFFFF;
    border: 2.8px solid #1A1A1A;
    border-radius: 18px;
    padding: 9px 16px;
    z-index: 6;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 14.5px;
  }
  .wb-legend-title {
    font-weight: 700;
    font-size: 16px;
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
    <svg class="wb-svg-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      ${svgBgBoxes}
    </svg>
    ${htmlBoxes}
    <svg class="wb-svg-arrows" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrow-open" viewBox="0 0 14 14" refX="11" refY="7" markerWidth="10" markerHeight="10" orient="auto-start-reverse">
          <path d="M 2 2 L 11 7 L 2 12" fill="none" stroke="#1A1A1A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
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
  const specFile = process.argv[2];
  if (!specFile) {
    console.error("Usage: node scripts/whiteboards/render-whiteboards.mjs <spec-module.mjs>");
    process.exit(1);
  }
  const mod = await import(path.resolve(specFile));
  const specs = mod.default || mod.SPECS;
  await renderSpecs(specs);
}
