#!/usr/bin/env node
/**
 * Authentic Hand-Drawn Marker Whiteboard Renderer (v7)
 * Built to match canonical AI hand-drawn whiteboards (catalyst_photon_engine.webp):
 *  - Thick upright rounded whiteboard marker typography ('Chalkboard SE', 'Comic Neue')
 *  - Large, bold, EVEN font sizing across all peer cards (20–24px body, 24–28px titles, 18–20px subtitles)
 *  - Zero dead whitespace: balanced vertical distribution, generous code/table sizing, tight legend placement
 *  - Authentic hand-drawn sketchy rounded boxes (rx=26, bowed organic edges, double-pass felt-tip marker ink + SVG ink filter)
 *  - Uniform thick 3.0px hand-drawn open-V arrowheads identical across all connectors & legend
 *  - Large readable 17–18px bold arrow labels with clean white pill backings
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

function buildHandDrawnRectPath(x, y, w, h, r, seed, amp = 2.0) {
  const rand = mulberry32(seed);
  const j = (scale = 1) => (rand() - 0.5) * 2 * amp * scale;
  const rx = Math.min(r, w / 3.4, h / 3.4);

  // Subtle multi-point bowed edges for genuine freehand whiteboard feel (no sharp geometric lines)
  const topMidX = x + w * (0.48 + (rand() - 0.5) * 0.08);
  const botMidX = x + w * (0.52 + (rand() - 0.5) * 0.08);
  const rightMidY = y + h * (0.5 + (rand() - 0.5) * 0.08);
  const leftMidY = y + h * (0.5 + (rand() - 0.5) * 0.08);

  return `M ${(x + rx + j(0.5)).toFixed(1)} ${(y + j(0.6)).toFixed(1)}
    Q ${topMidX.toFixed(1)} ${(y + j(1.15)).toFixed(1)} ${(x + w - rx + j(0.5)).toFixed(1)} ${(y + j(0.6)).toFixed(1)}
    C ${(x + w - rx * 0.35 + j(0.4)).toFixed(1)} ${(y + j(0.5)).toFixed(1)}, ${(x + w + j(0.5)).toFixed(1)} ${(y + rx * 0.35 + j(0.4)).toFixed(1)}, ${(x + w + j(0.6)).toFixed(1)} ${(y + rx + j(0.5)).toFixed(1)}
    Q ${(x + w + j(1.15)).toFixed(1)} ${rightMidY.toFixed(1)} ${(x + w + j(0.6)).toFixed(1)} ${(y + h - rx + j(0.5)).toFixed(1)}
    C ${(x + w + j(0.5)).toFixed(1)} ${(y + h - rx * 0.35 + j(0.4)).toFixed(1)}, ${(x + w - rx * 0.35 + j(0.4)).toFixed(1)} ${(y + h + j(0.5)).toFixed(1)}, ${(x + w - rx + j(0.5)).toFixed(1)} ${(y + h + j(0.6)).toFixed(1)}
    Q ${botMidX.toFixed(1)} ${(y + h + j(1.15)).toFixed(1)} ${(x + rx + j(0.5)).toFixed(1)} ${(y + h + j(0.6)).toFixed(1)}
    C ${(x + rx * 0.35 + j(0.4)).toFixed(1)} ${(y + h + j(0.5)).toFixed(1)}, ${(x + j(0.5)).toFixed(1)} ${(y + h - rx * 0.35 + j(0.4)).toFixed(1)}, ${(x + j(0.6)).toFixed(1)} ${(y + h - rx + j(0.5)).toFixed(1)}
    Q ${(x + j(1.15)).toFixed(1)} ${leftMidY.toFixed(1)} ${(x + j(0.6)).toFixed(1)} ${(y + rx + j(0.5)).toFixed(1)}
    C ${(x + j(0.5)).toFixed(1)} ${(y + rx * 0.35 + j(0.4)).toFixed(1)}, ${(x + rx * 0.35 + j(0.4)).toFixed(1)} ${(y + j(0.5)).toFixed(1)}, ${(x + rx + j(0.5)).toFixed(1)} ${(y + j(0.6)).toFixed(1)} Z`;
}

function sketchyRoundedRect(x, y, w, h, r, stroke, fill, seed) {
  const softR = Math.max(r, 24);
  const pPrimary = buildHandDrawnRectPath(x, y, w, h, softR, seed, 2.2);
  const pOverstroke = buildHandDrawnRectPath(x, y, w, h, softR, seed + 7919, 2.8);
  return `
    <g filter="url(#marker-ink)">
      <path d="${pPrimary}" fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${pOverstroke}" fill="none" stroke="${stroke}" stroke-width="1.35" stroke-opacity="0.48" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `;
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
      const pw = upper === "YES" ? 56 : 48;
      const ph = 28;
      labelHtml = `
        <rect x="${(lx - pw / 2).toFixed(1)}" y="${(ly - ph / 2).toFixed(1)}" width="${pw}" height="${ph}" rx="10" fill="${pillFill}" stroke="#1A1A1A" stroke-width="2.2"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 6).toFixed(1)}" text-anchor="middle" font-family="'Chalkboard SE', 'Comic Neue', sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">${upper}</text>
      `;
    } else if (!isHorizontal) {
      // Crisp white rounded pill behind vertical shaft labels so the line cleanly pauses behind text
      const fz = 17;
      const estW = Math.max(58, Math.round(raw.length * 9.6 + 18));
      const ph = 25;
      labelHtml = `
        <rect x="${(lx - estW / 2).toFixed(1)}" y="${(ly - ph / 2).toFixed(1)}" width="${estW}" height="${ph}" rx="8" fill="#FFFFFF"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 6).toFixed(1)}" text-anchor="middle" font-family="'Chalkboard SE', 'Comic Neue', sans-serif" font-size="${fz}" font-weight="700" fill="${color}">${esc(raw)}</text>
      `;
    } else {
      const isNarrow = span < 95 && raw.length > 7;
      const fz = span < 75 ? 14.5 : isNarrow ? 15.5 : 17.5;
      if (isNarrow && raw.includes(" ")) {
        const words = raw.split(" ");
        const half = Math.ceil(words.length / 2);
        const l1 = words.slice(0, half).join(" ");
        const l2 = words.slice(half).join(" ");
        const topY = ly - 17;
        labelHtml = `
          <text x="${lx.toFixed(1)}" y="${topY.toFixed(1)}" text-anchor="middle" font-family="'Chalkboard SE', 'Comic Neue', sans-serif" font-size="${fz}" font-weight="700" fill="${color}" stroke="#FFFFFF" stroke-width="6.5" paint-order="stroke">
            <tspan x="${lx.toFixed(1)}" dy="0">${esc(l1)}</tspan>
            <tspan x="${lx.toFixed(1)}" dy="17.5">${esc(l2)}</tspan>
          </text>
        `;
      } else {
        labelHtml = `
          <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-family="'Chalkboard SE', 'Comic Neue', sans-serif" font-size="${fz}" font-weight="700" fill="${color}" stroke="#FFFFFF" stroke-width="6.5" paint-order="stroke">${esc(raw)}</text>
        `;
      }
    }
  }

  return `
    <g data-arrow="${idx}">
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="3.0" ${dashed} stroke-linecap="round" stroke-linejoin="round" marker-end="${marker}"/>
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
      const pad = isDiamond ? "14px 24px" : (b.pad || "18px 22px");

      // Large, readable marker baseline (Harmonizer grows & balances across all peer cards!)
      const hasCode = Boolean(b.code);
      const hasTable = Boolean(b.table);
      const autoFont = b.fontSize || 21.5;
      const autoTitle = b.titleSize || (isDiamond ? 22 : hasCode || hasTable ? 24.5 : 26);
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
  // Pull the horizontal legend bar closer to the boxes when there's a large vertical gap, eliminating dead white voids
  const barTop = Math.min(826, Math.max(maxBoxBottom + 24, 792));

  const legendArrowSolid = `<svg width="72" height="22" viewBox="0 0 72 22"><line x1="2" y1="11" x2="62" y2="11" stroke="#1A1A1A" stroke-width="3.0" stroke-linecap="round"/><path d="M 50 4.5 L 63 11 L 50 17.5" fill="none" stroke="#1A1A1A" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const legendArrowDashed = `<svg width="72" height="22" viewBox="0 0 72 22"><line x1="2" y1="11" x2="62" y2="11" stroke="#1A1A1A" stroke-width="3.0" stroke-dasharray="9 6" stroke-linecap="round"/><path d="M 50 4.5 L 63 11 L 50 17.5" fill="none" stroke="#1A1A1A" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const legendBarBg = useFullWidthBar && !spec.hideLegend
    ? sketchyRoundedRect(34, barTop, W - 68, 54, 18, "#1A1A1A", "#FFFFFF", seedBase + 9999)
    : "";

  const legendHtml = spec.hideLegend
    ? ""
    : useFullWidthBar
      ? `
      <div class="wb-legend wb-legend-bar" style="top:${barTop}px;height:54px;">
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
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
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
    top: 10px;
    left: 36px;
    right: 36px;
    text-align: center;
    z-index: 5;
  }
  .wb-title {
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-size: 44px;
    font-weight: 700;
    color: #0D0D0D;
    letter-spacing: -0.3px;
    line-height: 1.08;
    white-space: nowrap;
  }
  .wb-subtitle {
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: #1F1F1F;
    margin-top: 2px;
    line-height: 1.15;
    white-space: nowrap;
  }
  .wb-section-head {
    position: absolute;
    text-align: center;
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-size: 24px;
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
    gap: 10px;
    overflow: hidden;
    z-index: 3;
  }
  .wb-box-title {
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-weight: 700;
    text-align: center;
    line-height: 1.14;
  }
  .wb-box-sub {
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-size: 18.5px;
    font-weight: 700;
    color: #1F1F1F;
    text-align: center;
    line-height: 1.16;
  }
  .wb-body {
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-weight: 400;
    color: #111111;
    line-height: 1.26;
    text-align: center;
  }
  .wb-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    color: #111111;
    line-height: 1.26;
    font-weight: 400;
  }
  .wb-list li {
    padding-left: 19px;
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
    background: rgba(255,255,255,0.95);
    border: 2.4px solid #1A1A1A;
    border-radius: 14px;
    padding: 10px 13px;
    font-family: 'SF Mono', 'Menlo', 'Consolas', monospace;
    font-size: 14.5px;
    font-weight: 600;
    line-height: 1.38;
    color: #111111;
    white-space: pre-wrap;
    word-break: normal;
    overflow-wrap: break-word;
    font-variant-ligatures: none;
    margin-top: auto;
  }
  .wb-badges {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    padding-top: 6px;
    margin-top: auto;
  }
  .wb-badge {
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-size: 16px;
    font-weight: 700;
    padding: 3px 13px;
    border-radius: 999px;
  }
  .wb-table {
    width: 100%;
    border-collapse: collapse;
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-weight: 400;
    font-size: 17px;
    background: rgba(255,255,255,0.96);
    border-radius: 12px;
    overflow: hidden;
  }
  .wb-table th, .wb-table td {
    border: 2px solid #2D3748;
    padding: 9px 12px;
    text-align: left;
    line-height: 1.25;
  }
  .wb-table th {
    background: #E2E8F0;
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-weight: 700;
    color: #111111;
  }
  .wb-legend {
    position: absolute;
    left: 34px;
    bottom: 18px;
    background: #FFFFFF;
    border: 3px solid #1A1A1A;
    border-radius: 20px;
    padding: 10px 20px;
    z-index: 6;
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-weight: 700;
    font-size: 18px;
  }
  .wb-legend-bar {
    left: 34px;
    right: 34px;
    bottom: auto;
    background: transparent;
    border: none;
    padding: 0 28px;
    flex-direction: row;
    align-items: center;
    justify-content: space-evenly;
    gap: 40px;
    font-size: 20.5px;
  }
  .wb-legend-title {
    font-family: 'Chalkboard SE', 'Comic Neue', sans-serif;
    font-weight: 700;
    font-size: 20px;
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
      <defs>
        <filter id="marker-ink" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.65" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
      ${svgBgBoxes}
      ${legendBarBg}
    </svg>
    ${htmlBoxes}
    <svg class="wb-svg-arrows" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="marker-ink-arrow" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="11" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.35" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <marker id="arrow-open" markerUnits="userSpaceOnUse" viewBox="0 0 22 22" refX="17" refY="11" markerWidth="18" markerHeight="18" orient="auto-start-reverse">
          <path d="M 4 4.5 L 17 11 L 4 17.5" fill="none" stroke="#1A1A1A" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round"/>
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
        // Pass 0: Guarantee single-line header title & subtitle NEVER wrap onto boxes!
        for (const sel of [".wb-title", ".wb-subtitle"]) {
          const el = document.querySelector(sel);
          if (!el) continue;
          let g = 0;
          while (el.scrollWidth > el.clientWidth + 1 && g < 30) {
            g++;
            const cur = parseFloat(getComputedStyle(el).fontSize);
            if (cur <= 15) break;
            el.style.fontSize = `${(cur - 1).toFixed(1)}px`;
          }
        }

        // Diagram-Wide Typography & Whitespace Harmonizer (v7):
        // 1. Keeps font sizes LARGE, BOLD & EVEN across all peer cards (target 20–24px)
        // 2. Eliminates dead internal whitespace by evenly distributing bullet spacing & centering banners
        // 3. Guarantees ZERO text clipping on any card
        const allBoxes = Array.from(document.querySelectorAll(".wb-box"));
        const contentBoxes = [];

        const contentHeight = (box) => {
          const boxRect = box.getBoundingClientRect();
          const cs = getComputedStyle(box);
          const padB = parseFloat(cs.paddingBottom) || 16;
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
          const sub = box.querySelector(".wb-box-sub");
          const code = box.querySelector(".wb-code");
          const table = box.querySelector(".wb-table");
          let guard = 0;
          while (box.scrollHeight > box.clientHeight + 1 && guard < 32) {
            guard++;
            if (list) {
              const cur = parseFloat(getComputedStyle(list).fontSize);
              if (cur > 15) list.style.fontSize = `${(cur - 0.5).toFixed(2)}px`;
              list.style.gap = `${Math.max(4, 10 - Math.floor(guard / 4))}px`;
              list.style.lineHeight = "1.22";
            }
            if (body) {
              const cur = parseFloat(getComputedStyle(body).fontSize);
              if (cur > 15) body.style.fontSize = `${(cur - 0.5).toFixed(2)}px`;
            }
            if (title) {
              const cur = parseFloat(getComputedStyle(title).fontSize);
              if (cur > 19.5) title.style.fontSize = `${(cur - 0.45).toFixed(2)}px`;
            }
            if (sub) {
              const cur = parseFloat(getComputedStyle(sub).fontSize);
              if (cur > 15.5) sub.style.fontSize = `${(cur - 0.3).toFixed(2)}px`;
            }
            if (code) {
              const cur = parseFloat(getComputedStyle(code).fontSize);
              if (cur > 12) code.style.fontSize = `${(cur - 0.35).toFixed(2)}px`;
              code.style.padding = `${Math.max(6, 10 - Math.floor(guard / 5))}px 11px`;
            }
            if (table) {
              const cur = parseFloat(getComputedStyle(table).fontSize);
              if (cur > 13) table.style.fontSize = `${(cur - 0.4).toFixed(2)}px`;
            }
            box.style.gap = `${Math.max(5, 10 - Math.floor(guard / 5))}px`;
            box.style.paddingTop = `${Math.max(11, 18 - Math.floor(guard / 4))}px`;
            box.style.paddingBottom = `${Math.max(11, 18 - Math.floor(guard / 4))}px`;
          }
        };

        // Pass 1: Classify boxes & shrink any overflowing box first
        for (const box of allBoxes) {
          const list = box.querySelector(".wb-list");
          const body = box.querySelector(".wb-body");
          const title = box.querySelector(".wb-box-title");
          const sub = box.querySelector(".wb-box-sub");
          const code = box.querySelector(".wb-code");
          const table = box.querySelector(".wb-table");
          const isContainerOnly = !list && !body && !code && !table;
          if (isContainerOnly) {
            if (title) title.style.fontSize = "26px";
            continue;
          }
          const isBanner = box.clientWidth >= 850 && box.clientHeight <= 235;
          if (isBanner) {
            box.style.justifyContent = "center";
            box.style.gap = "12px";
            if (title) title.style.fontSize = "24.5px";
            if (list) list.style.fontSize = "20.5px";
            if (body) body.style.fontSize = "20.5px";
            if (code) {
              code.style.marginTop = "4px";
              code.style.fontSize = "16.5px";
            }
          }
          shrinkBoxIfNeeded(box);
          contentBoxes.push({ box, list, body, title, sub, code, table, isBanner });
        }

        // Pass 2: Harmonize peer card typography (lockstep LARGE & EVEN font size across normal cards!)
        const cards = contentBoxes.filter((c) => !c.isBanner && (c.list || c.body));
        if (cards.length > 0) {
          const getTextSize = (c) => parseFloat(getComputedStyle(c.list || c.body).fontSize);
          const getTitleSize = (c) => c.title ? parseFloat(getComputedStyle(c.title).fontSize) : 25;

          const minCardText = Math.min(...cards.map(getTextSize));
          const minCardTitle = Math.min(...cards.map(getTitleSize));
          const uniformText = Math.max(17.5, Math.min(23.5, minCardText + 0.6));
          const uniformTitle = Math.max(21, Math.min(27, minCardTitle + 0.6));

          for (const c of cards) {
            if (c.list) c.list.style.fontSize = `${uniformText.toFixed(2)}px`;
            if (c.body) c.body.style.fontSize = `${uniformText.toFixed(2)}px`;
            if (c.title) c.title.style.fontSize = `${uniformTitle.toFixed(2)}px`;
          }

          // Lockstep grow ALL cards together if every card has spare room
          let step = 0;
          while (step < 14) {
            step++;
            const curText = getTextSize(cards[0]);
            if (curText >= 24.5) break;
            const maxFill = Math.max(...cards.map((c) => contentHeight(c.box) / c.box.clientHeight));
            const anyOverflow = cards.some((c) => c.box.scrollHeight > c.box.clientHeight + 1);
            if (anyOverflow || maxFill >= 0.88) break;
            const nextText = curText + 0.5;
            const nextTitle = Math.min(28, getTitleSize(cards[0]) + 0.4);
            for (const c of cards) {
              if (c.list) c.list.style.fontSize = `${nextText.toFixed(2)}px`;
              if (c.body) c.body.style.fontSize = `${nextText.toFixed(2)}px`;
              if (c.title) c.title.style.fontSize = `${nextTitle.toFixed(2)}px`;
            }
            if (cards.some((c) => c.box.scrollHeight > c.box.clientHeight + 1)) {
              for (const c of cards) {
                if (c.list) c.list.style.fontSize = `${curText.toFixed(2)}px`;
                if (c.body) c.body.style.fontSize = `${curText.toFixed(2)}px`;
                if (c.title) c.title.style.fontSize = `${(nextTitle - 0.4).toFixed(2)}px`;
              }
              break;
            }
          }

          // Final safety shrink guarantee (ZERO clipping on any card)
          for (const c of cards) {
            shrinkBoxIfNeeded(c.box);
          }

          // Pass 2d: Eliminate dead bottom whitespace inside cards while keeping ALL card titles top-aligned!
          // Gently distribute spare vertical space across bullet gaps (max 26px gap) without shifting card titles down
          for (const c of cards) {
            if (c.box.scrollHeight > c.box.clientHeight) continue;
            const spare = c.box.clientHeight - contentHeight(c.box);
            if (spare > 36 && c.list && c.list.children.length >= 2) {
              const items = c.list.children.length;
              const curGap = parseFloat(getComputedStyle(c.list).gap) || 10;
              const extraPerGap = Math.min(18, Math.floor((spare * 0.65) / (items - 1)));
              if (extraPerGap > 1) {
                c.list.style.gap = `${curGap + extraPerGap}px`;
              }
              shrinkBoxIfNeeded(c.box);
            } else if (spare > 36 && c.body && !c.list && !c.code) {
              c.box.style.justifyContent = "center";
            }
          }
        }

        // Pass 3: Grow table cells cleanly inside table-only boxes so no dead void sits below tables
        for (const c of contentBoxes) {
          if (c.table && !c.list && !c.body) {
            let tGuard = 0;
            while (contentHeight(c.box) < c.box.clientHeight * 0.90 && c.box.scrollHeight <= c.box.clientHeight && tGuard < 16) {
              tGuard++;
              const cur = parseFloat(getComputedStyle(c.table).fontSize);
              if (cur >= 20.5) break;
              c.table.style.fontSize = `${(cur + 0.5).toFixed(2)}px`;
              for (const cell of c.table.querySelectorAll("th, td")) {
                cell.style.padding = `${9 + Math.floor(tGuard / 2)}px 12px`;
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
