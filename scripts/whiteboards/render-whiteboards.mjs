#!/usr/bin/env node
/**
 * Excalidraw / Hand-Drawn Sketchy Whiteboard Renderer
 * Renders verified architectural whiteboard specifications into crisp 1440x810 .webp
 * assets using deterministic sketchy double-stroke SVG paths + headless Chromium + sharp.
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";

export const PALETTE = {
  red:    { fill: "#FEE2E2", stroke: "#B91C1C", head: "#991B1B", badge: "#DC2626" },
  blue:   { fill: "#DBEAFE", stroke: "#1D4ED8", head: "#1E40AF", badge: "#2563EB" },
  yellow: { fill: "#FEF3C7", stroke: "#B45309", head: "#92400E", badge: "#D97706" },
  purple: { fill: "#F3E8FF", stroke: "#7E22CE", head: "#6B21A8", badge: "#9333EA" },
  green:  { fill: "#DCFCE7", stroke: "#15803D", head: "#166534", badge: "#16A34A" },
  slate:  { fill: "#F1F5F9", stroke: "#334155", head: "#0F172A", badge: "#475569" },
  orange: { fill: "#FFEDD5", stroke: "#C2410C", head: "#9A3412", badge: "#EA580C" },
  white:  { fill: "#FFFFFF", stroke: "#1E293B", head: "#0F172A", badge: "#334155" },
};

// Deterministic pseudo-random for authentic hand-drawn wobble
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
  const j = (amp = 1.4) => (rand() - 0.5) * 2 * amp;
  const rx = Math.min(r, w / 4, h / 4);
  const p1 = `M ${x + rx + j(0.8)} ${y + j(0.8)}
    Q ${x + w / 2 + j(1.2)} ${y + j(1.1)} ${x + w - rx + j(0.8)} ${y + j(0.8)}
    Q ${x + w + j(0.8)} ${y + j(0.8)} ${x + w + j(0.8)} ${y + rx + j(0.8)}
    Q ${x + w + j(1.1)} ${y + h / 2 + j(1.2)} ${x + w + j(0.8)} ${y + h - rx + j(0.8)}
    Q ${x + w + j(0.8)} ${y + h + j(0.8)} ${x + w - rx + j(0.8)} ${y + h + j(0.8)}
    Q ${x + w / 2 + j(1.2)} ${y + h + j(1.1)} ${x + rx + j(0.8)} ${y + h + j(0.8)}
    Q ${x + j(0.8)} ${y + h + j(0.8)} ${x + j(0.8)} ${y + h - rx + j(0.8)}
    Q ${x + j(1.1)} ${y + h / 2 + j(1.2)} ${x + j(0.8)} ${y + rx + j(0.8)}
    Q ${x + j(0.8)} ${y + j(0.8)} ${x + rx + j(0.8)} ${y + j(0.8)} Z`;

  const p2 = `M ${x + rx + j(1.3)} ${y + j(1.3)}
    L ${x + w - rx + j(1.3)} ${y + j(1.3)}
    Q ${x + w + j(1.2)} ${y + j(1.2)} ${x + w + j(1.2)} ${y + rx + j(1.2)}
    L ${x + w + j(1.3)} ${y + h - rx + j(1.3)}
    Q ${x + w + j(1.2)} ${y + h + j(1.2)} ${x + w - rx + j(1.2)} ${y + h + j(1.2)}
    L ${x + rx + j(1.3)} ${y + h + j(1.3)}
    Q ${x + j(1.2)} ${y + h + j(1.2)} ${x + j(1.2)} ${y + h - rx + j(1.2)}
    L ${x + j(1.3)} ${y + rx + j(1.3)}
    Q ${x + j(1.2)} ${y + j(1.2)} ${x + rx + j(1.2)} ${y + j(1.2)} Z`;

  return `
    <path d="${p1}" fill="${fill}" stroke="none"/>
    <path d="${p1}" fill="none" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${p2}" fill="none" stroke="${stroke}" stroke-width="1.2" stroke-opacity="0.65" stroke-linecap="round" stroke-linejoin="round"/>
  `;
}

function sketchyDiamond(cx, cy, w, h, stroke, fill, seed) {
  const rand = mulberry32(seed);
  const j = (amp = 1.2) => (rand() - 0.5) * 2 * amp;
  const pts = [
    [cx + j(), cy - h / 2 + j()],
    [cx + w / 2 + j(), cy + j()],
    [cx + j(), cy + h / 2 + j()],
    [cx - w / 2 + j(), cy + j()],
  ];
  const d = `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]} L ${pts[2][0]} ${pts[2][1]} L ${pts[3][0]} ${pts[3][1]} Z`;
  return `
    <path d="${d}" fill="${fill}" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.1" stroke-opacity="0.6" transform="translate(1,0.8)"/>
  `;
}

function renderArrow(a, idx) {
  const dashed = a.dashed ? 'stroke-dasharray="9 6"' : "";
  const color = a.color || "#1E293B";
  const marker = a.dashed ? "url(#arrow-dashed)" : "url(#arrow-solid)";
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
    const estW = Math.max(44, a.label.length * 7.6 + 16);
    labelHtml = `
      <rect x="${lx - estW / 2}" y="${ly - 12}" width="${estW}" height="22" rx="6" fill="#FFFFFF" fill-opacity="0.95" stroke="#CBD5E1" stroke-width="1.2"/>
      <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-family="'Avenir Next', 'Helvetica Neue', sans-serif" font-size="12.5" font-weight="700" fill="${color}">${esc(a.label)}</text>
    `;
  }

  return `
    <g data-arrow="${idx}">
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="${a.width || 2.6}" ${dashed} stroke-linecap="round" stroke-linejoin="round" marker-end="${marker}"/>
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
      return sketchyRoundedRect(b.x, b.y, b.w, b.h, b.r ?? 14, pal.stroke, pal.fill, seedBase + i * 37);
    })
    .join("\n");

  const svgArrows = (spec.arrows || []).map((a, i) => renderArrow(a, i)).join("\n");

  const htmlBoxes = (spec.boxes || [])
    .map((b) => {
      const pal = PALETTE[b.color || "slate"] || PALETTE.slate;
      const isDiamond = b.shape === "diamond";
      const pad = isDiamond ? "16px 26px" : (b.pad || "11px 14px");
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
              return `<span class="wb-badge" style="background:${bp.badge};color:#fff;">${esc(bg.text || bg)}</span>`;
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
                      const style = cColor ? `style="background:${cColor.fill};color:${cColor.head};font-weight:700;"` : "";
                      return `<td ${style}>${esc(val)}</td>`;
                    })
                    .join("")}</tr>`
              )
              .join("")}</tbody>
          </table>`
        : "";

      return `
        <div class="wb-box" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;padding:${pad};${align}">
          ${b.title ? `<div class="wb-box-title" style="color:${pal.head};font-size:${b.titleSize || (isDiamond ? 15 : 17)}px;">${esc(b.title)}</div>` : ""}
          ${b.subtitle ? `<div class="wb-box-sub">${esc(b.subtitle)}</div>` : ""}
          ${bulletsHtml ? `<ul class="wb-list" style="font-size:${b.fontSize || 13.5}px;">${bulletsHtml}</ul>` : ""}
          ${codeHtml}
          ${tableHtml}
          ${badgesHtml}
        </div>
      `;
    })
    .join("\n");

  const legend = spec.legend || {
    solid: "Data & Execution Flow",
    dashed: "Control, Governance & Metadata Flow",
  };

  const legendHtml =
    spec.hideLegend
      ? ""
      : `
      <div class="wb-legend">
        <div class="wb-legend-title">Legend</div>
        <div class="wb-legend-row">
          <svg width="42" height="14"><line x1="2" y1="7" x2="36" y2="7" stroke="#1E293B" stroke-width="2.6"/><polygon points="34,3 41,7 34,11" fill="#1E293B"/></svg>
          <span><strong>Solid Arrow:</strong> ${esc(legend.solid)}</span>
        </div>
        ${
          legend.dashed
            ? `<div class="wb-legend-row">
                <svg width="42" height="14"><line x1="2" y1="7" x2="36" y2="7" stroke="#1E293B" stroke-width="2.4" stroke-dasharray="6 4"/><polygon points="34,3 41,7 34,11" fill="#1E293B"/></svg>
                <span><strong>Dashed Arrow:</strong> ${esc(legend.dashed)}</span>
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
    background-image: radial-gradient(#E2E8F0 1.2px, transparent 1.2px);
    background-size: 24px 24px;
    font-family: 'Avenir Next', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif;
    color: #0F172A;
    -webkit-font-smoothing: antialiased;
  }
  .wb-canvas {
    position: relative;
    width: ${W}px;
    height: ${H}px;
  }
  .wb-header {
    position: absolute;
    top: 16px;
    left: 36px;
    right: 36px;
    text-align: center;
    z-index: 5;
  }
  .wb-title {
    font-family: 'Chalkboard SE', 'Marker Felt', 'Comic Sans MS', sans-serif;
    font-size: 34px;
    font-weight: 700;
    color: #0F172A;
    letter-spacing: -0.3px;
    line-height: 1.15;
  }
  .wb-subtitle {
    font-family: 'Chalkboard SE', 'Avenir Next', sans-serif;
    font-size: 16.5px;
    font-weight: 500;
    color: #334155;
    margin-top: 4px;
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
    gap: 5px;
    overflow: hidden;
    z-index: 3;
  }
  .wb-box-title {
    font-family: 'Chalkboard SE', 'Marker Felt', 'Avenir Next', sans-serif;
    font-weight: 700;
    line-height: 1.2;
  }
  .wb-box-sub {
    font-size: 12.5px;
    font-weight: 600;
    color: #475569;
    line-height: 1.25;
  }
  .wb-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4px;
    color: #1E293B;
    line-height: 1.3;
    font-weight: 500;
  }
  .wb-list li {
    padding-left: 14px;
    position: relative;
  }
  .wb-list li::before {
    content: "•";
    position: absolute;
    left: 2px;
    font-weight: 800;
    color: #334155;
  }
  .wb-code {
    background: rgba(255,255,255,0.88);
    border: 1.5px solid #94A3B8;
    border-radius: 7px;
    padding: 7px 9px;
    font-family: 'Menlo', 'SF Mono', 'Consolas', monospace;
    font-size: 12px;
    line-height: 1.38;
    color: #0F172A;
    white-space: pre-wrap;
    word-break: normal;
    overflow-wrap: break-word;
    font-variant-ligatures: none;
  }
  .wb-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: auto;
    padding-top: 3px;
  }
  .wb-badge {
    font-size: 11.5px;
    font-weight: 700;
    padding: 2.5px 8px;
    border-radius: 999px;
    letter-spacing: 0.1px;
  }
  .wb-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12.5px;
    background: rgba(255,255,255,0.92);
    border-radius: 6px;
    overflow: hidden;
  }
  .wb-table th, .wb-table td {
    border: 1.5px solid #94A3B8;
    padding: 5px 8px;
    text-align: left;
    line-height: 1.25;
  }
  .wb-table th {
    background: #E2E8F0;
    font-weight: 700;
    color: #0F172A;
  }
  .wb-legend {
    position: absolute;
    left: 34px;
    bottom: 20px;
    background: rgba(255,255,255,0.96);
    border: 2.2px solid #1E293B;
    border-radius: 12px;
    padding: 8px 14px;
    z-index: 6;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12.5px;
  }
  .wb-legend-title {
    font-family: 'Chalkboard SE', sans-serif;
    font-weight: 700;
    font-size: 13.5px;
    color: #0F172A;
  }
  .wb-legend-row {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #1E293B;
  }
  .wb-footer-tag {
    position: absolute;
    right: 34px;
    bottom: 22px;
    font-size: 12px;
    font-weight: 600;
    color: #64748B;
    z-index: 6;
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
        <marker id="arrow-solid" viewBox="0 0 12 12" refX="9.5" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M 1 1.5 L 10.5 6 L 1 10.5 z" fill="#1E293B"/>
        </marker>
        <marker id="arrow-dashed" viewBox="0 0 12 12" refX="9.5" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M 1 1.5 L 10.5 6 L 1 10.5 z" fill="#1E293B"/>
        </marker>
      </defs>
      ${svgArrows}
    </svg>
    ${legendHtml}
    <div class="wb-footer-tag">moderndataengineer.uk • Verified Architecture Blueprint</div>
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
