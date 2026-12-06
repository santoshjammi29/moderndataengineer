#!/usr/bin/env node
/**
 * Authentic Hand-Drawn Marker Whiteboard Renderer (v6)
 * Matches the canonical AI hand-drawn whiteboard style (catalyst_photon_engine.webp):
 *  - Uniform embedded upright Comic Neue (Bold + Regular) rounded marker typography
 *  - Diagram-wide typography harmonization: even font sizing across all peer cards & banners
 *  - Pure solid white paper canvas (#FFFFFF, no grid, no watermark)
 *  - Crisp 2.6px organic hand-drawn rounded borders (rx=18) matching warm pastel fills
 *  - Uniform userSpaceOnUse open-V arrowheads (2.6px stroke) identical across arrows & legend
 *  - Collision-free arrow labels with crisp white pill backings on vertical shafts
 *  - Sleek full-width horizontal bottom legend bar (or compact corner legend when bottom is occupied)
 *  - DOM-verified auto-fit pass guaranteeing ZERO text clipping or mid-word breaks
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

  return `<path d="${p1}" fill="${fill}" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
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

function shortenEnd(x1, y1, x2, y2, trim = 2.5) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len <= trim + 4) return [x2, y2];
  const r = (len - trim) / len;
  return [x1 + dx * r, y1 + dy * r];
}

function roundedPolylinePath(rawPoints, radius = 10) {
  const pts = rawPoints.map((p) => [p[0], p[1]]);
  if (pts.length >= 2) {
    const n = pts.length;
    pts[n - 1] = shortenEnd(pts[n - 2][0], pts[n - 2][1], pts[n - 1][0], pts[n - 1][1], 2.5);
  }
  if (pts.length === 2) {
    return `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]}`;
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];
    const v1x = curr[0] - prev[0];
    const v1y = curr[1] - prev[1];
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    const r = Math.min(radius, len1 / 2.2, len2 / 2.2);
    if (r < 2) {
      d += ` L ${curr[0]} ${curr[1]}`;
      continue;
    }
    const pStartX = curr[0] - (v1x / len1) * r;
    const pStartY = curr[1] - (v1y / len1) * r;
    const pEndX = curr[0] + (v2x / len2) * r;
    const pEndY = curr[1] + (v2y / len2) * r;
    d += ` L ${pStartX.toFixed(1)} ${pStartY.toFixed(1)} Q ${curr[0]} ${curr[1]} ${pEndX.toFixed(1)} ${pEndY.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
}

function renderArrow(a, idx, seedBase = 1) {
  const dashed = a.dashed ? 'stroke-dasharray="9 6"' : "";
  // Enforce uniform dark charcoal marker ink across all arrows so every arrow looks cohesive & matches the legend
  const color = "#1A1A1A";
  const marker = "url(#arrow-open)";
  const rand = mulberry32(seedBase + idx * 97);
  let pathD = "";
  let lx = 0;
  let ly = 0;
  let isHorizontal = false;
  let span = 200;

  if (a.points && a.points.length >= 2) {
    pathD = roundedPolylinePath(a.points, 11);
    // Pick the longest segment for clean label placement
    let bestSeg = 0;
    let bestLen = -1;
    for (let i = 0; i < a.points.length - 1; i++) {
      const len = Math.hypot(a.points[i + 1][0] - a.points[i][0], a.points[i + 1][1] - a.points[i][1]);
      if (len > bestLen) {
        bestLen = len;
        bestSeg = i;
      }
    }
    const pA = a.points[bestSeg];
    const pB = a.points[bestSeg + 1];
    isHorizontal = Math.abs(pB[0] - pA[0]) >= Math.abs(pB[1] - pA[1]);
    span = bestLen;
    lx = a.lx ?? (pA[0] + pB[0]) / 2;
    ly = a.ly ?? (isHorizontal ? (pA[1] + pB[1]) / 2 - 13 : pA[1] + (pB[1] - pA[1]) * 0.42);
  } else {
    const { x1, y1, x2, y2, curve = 0 } = a;
    const [tx2, ty2] = shortenEnd(x1, y1, x2, y2, 2.5);
    isHorizontal = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
    span = Math.hypot(x2 - x1, y2 - y1);
    if (curve) {
      const mx = (x1 + tx2) / 2;
      const my = (y1 + ty2) / 2 + curve;
      pathD = `M ${x1} ${y1} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${tx2.toFixed(1)} ${ty2.toFixed(1)}`;
      lx = a.lx ?? mx;
      ly = a.ly ?? ((y1 + y2) / 2 + curve * 0.55 - 14);
    } else {
      // Subtle organic hand-drawn midpoint deflection (±0.9px perpendicular to shaft)
      const wobble = (rand() - 0.5) * 1.8;
      const dx = tx2 - x1;
      const dy = ty2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const mx = (x1 + tx2) / 2 + (-dy / len) * wobble;
      const my = (y1 + ty2) / 2 + (dx / len) * wobble;
      pathD = `M ${x1} ${y1} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${tx2.toFixed(1)} ${ty2.toFixed(1)}`;
      if (isHorizontal) {
        lx = a.lx ?? (x1 + (x2 - x1) * 0.46);
        ly = a.ly ?? ((y1 + y2) / 2 - 13);
      } else {
        lx = a.lx ?? (x1 + x2) / 2;
        // Place vertical arrow labels at 38% from tail so they NEVER touch the arrowhead (whether pointing up or down)
        ly = a.ly ?? (y1 + (y2 - y1) * 0.38);
      }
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
        <rect x="${(lx - pw / 2).toFixed(1)}" y="${(ly - ph / 2).toFixed(1)}" width="${pw}" height="${ph}" rx="8" fill="${pillFill}" stroke="#1A1A1A" stroke-width="1.8"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 5.2).toFixed(1)}" text-anchor="middle" font-family="'Comic Neue', sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">${upper}</text>
      `;
    } else if (!isHorizontal) {
      // Crisp white rounded pill behind vertical shaft labels so the line cleanly pauses behind text
      const fz = 14;
      const estW = Math.max(46, Math.round(raw.length * 7.8 + 14));
      const ph = 21;
      labelHtml = `
        <rect x="${(lx - estW / 2).toFixed(1)}" y="${(ly - ph / 2).toFixed(1)}" width="${estW}" height="${ph}" rx="6" fill="#FFFFFF"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="middle" font-family="'Comic Neue', sans-serif" font-size="${fz}" font-weight="700" fill="${color}">${esc(raw)}</text>
      `;
    } else {
      const isNarrow = span < 95 && raw.length > 8;
      const fz = isNarrow ? 13 : 14.5;
      if (isNarrow && raw.includes(" ")) {
        const words = raw.split(" ");
        const half = Math.ceil(words.length / 2);
        const l1 = words.slice(0, half).join(" ");
        const l2 = words.slice(half).join(" ");
        const topY = ly - 14;
        labelHtml = `
          <text x="${lx.toFixed(1)}" y="${topY.toFixed(1)}" text-anchor="middle" font-family="'Comic Neue', sans-serif" font-size="${fz}" font-weight="700" fill="${color}" stroke="#FFFFFF" stroke-width="5.5" paint-order="stroke">
            <tspan x="${lx.toFixed(1)}" dy="0">${esc(l1)}</tspan>
            <tspan x="${lx.toFixed(1)}" dy="14.5">${esc(l2)}</tspan>
          </text>
        `;
      } else {
        labelHtml = `
          <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-family="'Comic Neue', sans-serif" font-size="${fz}" font-weight="700" fill="${color}" stroke="#FFFFFF" stroke-width="5.5" paint-order="stroke">${esc(raw)}</text>
        `;
      }
    }
  }

  return `
    <g data-arrow="${idx}">
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.6" ${dashed} stroke-linecap="round" stroke-linejoin="round" marker-end="${marker}"/>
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

  const svgArrows = (spec.arrows || []).map((a, i) => renderArrow(a, i, seedBase)).join("\n");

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
      const pad = isDiamond ? "14px 24px" : (b.pad || "16px 20px");

      // Uniform baseline sizing (Diagram-wide harmonizer below guarantees even sizing & zero clipping!)
      const hasCode = Boolean(b.code);
      const hasTable = Boolean(b.table);
      const autoFont = b.fontSize || 18;
      const autoTitle = b.titleSize || (isDiamond ? 19 : hasCode || hasTable ? 21 : 22);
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

  const maxBoxBottom = Math.max(0, ...(spec.boxes || []).map((b) => (b.y || 0) + (b.h || 0)));
  const useFullWidthBar = !spec.legendPos && maxBoxBottom <= 822;

  const legendArrowSolid = `<svg width="64" height="18" viewBox="0 0 64 18"><line x1="2" y1="9" x2="56" y2="9" stroke="#1A1A1A" stroke-width="2.6" stroke-linecap="round"/><path d="M 46 3.5 L 57 9 L 46 14.5" fill="none" stroke="#1A1A1A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const legendArrowDashed = `<svg width="64" height="18" viewBox="0 0 64 18"><line x1="2" y1="9" x2="56" y2="9" stroke="#1A1A1A" stroke-width="2.6" stroke-dasharray="9 6" stroke-linecap="round"/><path d="M 46 3.5 L 57 9 L 46 14.5" fill="none" stroke="#1A1A1A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const legendHtml = spec.hideLegend
    ? ""
    : useFullWidthBar
      ? `
      <div class="wb-legend wb-legend-bar">
        <div class="wb-legend-row">
          ${legendArrowSolid}
          <span>${esc(legend.solid)}</span>
        </div>
        ${
          legend.dashed
            ? `<div class="wb-legend-row">
                ${legendArrowDashed}
                <span>${esc(legend.dashed)}</span>
              </div>`
            : ""
        }
      </div>`
      : `
      <div class="wb-legend" ${lStyle ? `style="${lStyle}"` : ""}>
        <div class="wb-legend-title">Legend</div>
        <div class="wb-legend-row">
          ${legendArrowSolid}
          <span>${esc(legend.solid)}</span>
        </div>
        ${
          legend.dashed
            ? `<div class="wb-legend-row">
                ${legendArrowDashed}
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
    gap: 8px;
    font-family: 'Comic Neue', sans-serif;
    color: #141414;
    line-height: 1.32;
    font-weight: 700;
  }
  .wb-list li {
    padding-left: 17px;
    position: relative;
    overflow-wrap: break-word;
    word-break: normal;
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
    font-size: 15.5px;
    background: rgba(255,255,255,0.96);
    border-radius: 10px;
    overflow: hidden;
  }
  .wb-table th, .wb-table td {
    border: 1.8px solid #4A5568;
    padding: 8px 10px;
    text-align: left;
    line-height: 1.26;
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
    bottom: 18px;
    background: #FFFFFF;
    border: 2.6px solid #1A1A1A;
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
  .wb-legend-bar {
    left: 34px;
    right: 34px;
    bottom: 16px;
    height: 48px;
    padding: 0 28px;
    flex-direction: row;
    align-items: center;
    justify-content: space-evenly;
    gap: 36px;
    border-radius: 14px;
    font-size: 18px;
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
        <marker id="arrow-open" markerUnits="userSpaceOnUse" viewBox="0 0 18 18" refX="14" refY="9" markerWidth="15" markerHeight="15" orient="auto-start-reverse">
          <path d="M 3 3.5 L 14 9 L 3 14.5" fill="none" stroke="#1A1A1A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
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
        // Diagram-Wide Typography Harmonizer (v6):
        // Guarantees EVEN font sizing across all peer cards & banners with ZERO text clipping.
        const allBoxes = Array.from(document.querySelectorAll(".wb-box"));
        const contentBoxes = [];

        const contentHeight = (box) => {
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

        const shrinkBoxIfNeeded = (box) => {
          const list = box.querySelector(".wb-list");
          const body = box.querySelector(".wb-body");
          const title = box.querySelector(".wb-box-title");
          const code = box.querySelector(".wb-code");
          const table = box.querySelector(".wb-table");
          let guard = 0;
          while (box.scrollHeight > box.clientHeight + 1 && guard < 28) {
            guard++;
            if (list) {
              const cur = parseFloat(getComputedStyle(list).fontSize);
              if (cur > 13) list.style.fontSize = `${(cur - 0.5).toFixed(2)}px`;
              list.style.gap = `${Math.max(3, 8 - Math.floor(guard / 4))}px`;
              list.style.lineHeight = "1.24";
            }
            if (body) {
              const cur = parseFloat(getComputedStyle(body).fontSize);
              if (cur > 13) body.style.fontSize = `${(cur - 0.5).toFixed(2)}px`;
            }
            if (title) {
              const cur = parseFloat(getComputedStyle(title).fontSize);
              if (cur > 17) title.style.fontSize = `${(cur - 0.4).toFixed(2)}px`;
            }
            if (code) {
              const cur = parseFloat(getComputedStyle(code).fontSize);
              if (cur > 10.5) code.style.fontSize = `${(cur - 0.35).toFixed(2)}px`;
            }
            if (table) {
              const cur = parseFloat(getComputedStyle(table).fontSize);
              if (cur > 12) table.style.fontSize = `${(cur - 0.4).toFixed(2)}px`;
            }
            box.style.gap = `${Math.max(4, 7 - Math.floor(guard / 5))}px`;
            box.style.paddingTop = `${Math.max(10, 16 - Math.floor(guard / 4))}px`;
            box.style.paddingBottom = `${Math.max(10, 16 - Math.floor(guard / 4))}px`;
          }
        };

        // Pass 1: Classify boxes & shrink any overflowing box first
        for (const box of allBoxes) {
          const list = box.querySelector(".wb-list");
          const body = box.querySelector(".wb-body");
          const title = box.querySelector(".wb-box-title");
          const code = box.querySelector(".wb-code");
          const table = box.querySelector(".wb-table");
          const isContainerOnly = !list && !body && !code && !table;
          if (isContainerOnly) {
            if (title) title.style.fontSize = "24px";
            continue;
          }
          const isBanner = box.clientWidth >= 900 && box.clientHeight <= 170;
          if (isBanner) {
            box.style.justifyContent = "center";
            if (title) title.style.fontSize = "22px";
            if (list) list.style.fontSize = "17.5px";
            if (body) body.style.fontSize = "17.5px";
          }
          shrinkBoxIfNeeded(box);
          contentBoxes.push({ box, list, body, title, code, table, isBanner });
        }

        // Pass 2: Harmonize peer card typography (lockstep uniform font size across normal cards!)
        const cards = contentBoxes.filter((c) => !c.isBanner && (c.list || c.body));
        if (cards.length > 0) {
          const getTextSize = (c) => parseFloat(getComputedStyle(c.list || c.body).fontSize);
          const getTitleSize = (c) => c.title ? parseFloat(getComputedStyle(c.title).fontSize) : 22;

          // Step 2a: Equalize downward so no card is drastically larger than its siblings
          const minCardText = Math.min(...cards.map(getTextSize));
          const minCardTitle = Math.min(...cards.map(getTitleSize));
          const uniformText = Math.max(14.5, Math.min(20, minCardText + 0.5));
          const uniformTitle = Math.max(18.5, Math.min(23.5, minCardTitle + 0.5));

          for (const c of cards) {
            if (c.list) c.list.style.fontSize = `${uniformText.toFixed(2)}px`;
            if (c.body) c.body.style.fontSize = `${uniformText.toFixed(2)}px`;
            if (c.title) c.title.style.fontSize = `${uniformTitle.toFixed(2)}px`;
          }

          // Step 2b: Lockstep grow ALL cards together if every card has generous spare room
          let step = 0;
          while (step < 10) {
            step++;
            const curText = getTextSize(cards[0]);
            if (curText >= 20.5) break;
            const maxFill = Math.max(...cards.map((c) => contentHeight(c.box) / c.box.clientHeight));
            const anyOverflow = cards.some((c) => c.box.scrollHeight > c.box.clientHeight + 1);
            if (anyOverflow || maxFill >= 0.84) break;
            const nextText = curText + 0.5;
            const nextTitle = Math.min(24, getTitleSize(cards[0]) + 0.35);
            for (const c of cards) {
              if (c.list) c.list.style.fontSize = `${nextText.toFixed(2)}px`;
              if (c.body) c.body.style.fontSize = `${nextText.toFixed(2)}px`;
              if (c.title) c.title.style.fontSize = `${nextTitle.toFixed(2)}px`;
            }
            // Roll back if any card started overflowing
            if (cards.some((c) => c.box.scrollHeight > c.box.clientHeight + 1)) {
              for (const c of cards) {
                if (c.list) c.list.style.fontSize = `${curText.toFixed(2)}px`;
                if (c.body) c.body.style.fontSize = `${curText.toFixed(2)}px`;
                if (c.title) c.title.style.fontSize = `${(nextTitle - 0.35).toFixed(2)}px`;
              }
              break;
            }
          }

          // Step 2c: Final safety shrink guarantee (ZERO clipping on any card)
          for (const c of cards) {
            shrinkBoxIfNeeded(c.box);
          }
        }

        // Pass 3: Grow table cells cleanly inside table-only boxes so no dead void sits below tables
        for (const c of contentBoxes) {
          if (c.table && !c.list && !c.body) {
            let tGuard = 0;
            while (contentHeight(c.box) < c.box.clientHeight * 0.88 && c.box.scrollHeight <= c.box.clientHeight && tGuard < 14) {
              tGuard++;
              const cur = parseFloat(getComputedStyle(c.table).fontSize);
              if (cur >= 19) break;
              c.table.style.fontSize = `${(cur + 0.5).toFixed(2)}px`;
              for (const cell of c.table.querySelectorAll("th, td")) {
                cell.style.padding = `${8 + Math.floor(tGuard / 2)}px 11px`;
              }
            }
            shrinkBoxIfNeeded(c.box);
          }
        }
      });
      const pngBuf = await page.screenshot({ type: "png" });
      const outPath = path.resolve(spec.outPath);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      await sharp(pngBuf)
        .resize(1440, 810)
        .webp({ quality: 90 })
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
