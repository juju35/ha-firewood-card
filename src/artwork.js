// ---------------------------------------------------------------------------
// SVG illustrations: rustic timber woodshed with split & round oak/beech logs
// ---------------------------------------------------------------------------
import { clamp } from "./helpers.js";

const logPalette = (status) => {
  if (status === "ready") return { rim: "#5c2d16", grad: "url(#fw-log-ready)", heart: "#92400e" };
  if (status === "drying") return { rim: "#713f12", grad: "url(#fw-log-dry)", heart: "#a16207" };
  if (status === "wet") return { rim: "#365314", grad: "url(#fw-log-wet)", heart: "#4d7c0f" };
  return { rim: "var(--fw-stroke)", grad: "var(--fw-log-empty)", heart: "var(--fw-stroke)" };
};

const drawLogShape = (cx, cy, r, idx, pal) => {
  // Alternate whole round logs and D-shaped split wedges for natural realism
  const isSplit = idx % 3 === 1;
  const angle = (idx * 53) % 180;
  const rad = (angle * Math.PI) / 180;
  const dx = (Math.cos(rad) * (r - 1.5)).toFixed(1);
  const dy = (Math.sin(rad) * (r - 1.5)).toFixed(1);
  if (isSplit) {
    const x0 = (cx - r).toFixed(1);
    const x1 = (cx + r).toFixed(1);
    const y0 = (cy + r * 0.72).toFixed(1);
    return `
      <path d="M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y0} Z" fill="${pal.rim}" stroke="#451a03" stroke-width="0.6"/>
      <path d="M${(cx - r + 1.1).toFixed(1)} ${(cy + r * 0.56).toFixed(1)} A${(r - 1.1).toFixed(1)} ${(r - 1.1).toFixed(1)} 0 0 1 ${(cx + r - 1.1).toFixed(1)} ${(cy + r * 0.56).toFixed(1)} Z" fill="${pal.grad}"/>
      <path d="M${(cx - r * 0.45).toFixed(1)} ${(cy + r * 0.35).toFixed(1)} Q${cx.toFixed(1)} ${(cy - r * 0.15).toFixed(1)} ${(cx + r * 0.45).toFixed(1)} ${(cy + r * 0.35).toFixed(1)}" fill="none" stroke="${pal.heart}" stroke-width="0.6" opacity="0.6"/>
    `;
  }
  return `
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${pal.rim}" stroke="#451a03" stroke-width="0.6"/>
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r - 1.15).toFixed(1)}" fill="${pal.grad}"/>
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r - 2.4).toFixed(1)}" fill="none" stroke="${pal.heart}" stroke-width="0.55" opacity="0.55"/>
    <line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + Number(dx)).toFixed(1)}" y2="${(cy + Number(dy)).toFixed(1)}" stroke="${pal.rim}" stroke-width="0.7" opacity="0.7"/>
  `;
};

const drawBayLogs = (batch, startX, bayW, baseY) => {
  const cols = 4;
  const rows = 4;
  const total = cols * rows;
  const fillRatio =
    !batch
      ? 0
      : batch.volume !== null && batch.initialVolume && batch.initialVolume > 0
        ? clamp(batch.volume / batch.initialVolume, 0, 1)
        : 0.9;
  const filled = batch ? clamp(Math.round(fillRatio * total), 1, total) : 0;
  const pal = logPalette(batch?.status);
  const r = 4.7;
  const gapX = 10.2;
  const gapY = 8.8;
  let out = "";
  let idx = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = startX + 7.2 + col * gapX + (row % 2 === 1 ? 2.1 : 0);
      const cy = baseY - 5.2 - row * gapY;
      if (cx + r > startX + bayW - 0.8) continue;
      if (idx < filled) {
        out += drawLogShape(cx, cy, r, idx, pal);
      } else {
        out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r - 0.6).toFixed(1)}" fill="none" stroke="var(--secondary-text-color)" stroke-width="0.7" stroke-dasharray="1.8 1.8" opacity="0.25"/>`;
      }
      idx++;
    }
  }
  return out;
};

export const woodshedArtSvg = (model, { width = 128, height = 74, animate = true } = {}) => {
  const b0 = model.batches[0];
  const b1 = model.batches[1] || b0;
  const baseY = 67.5;

  const slats = [30, 37, 44, 51, 58, 64]
    .map((y) => `<line x1="13" y1="${y}" x2="107" y2="${y}" stroke="#78350f" stroke-width="0.9" opacity="0.22"/>`)
    .join("");

  const vapor =
    animate && model.hasDrying
      ? `
      <g class="fw-vapor">
        <path d="M 114 48 Q 119 41 114 34" fill="none" stroke="url(#fw-vapor-g)" stroke-width="1.8" stroke-linecap="round" class="fw-v1"/>
        <path d="M 120 55 Q 125 48 120 41" fill="none" stroke="url(#fw-vapor-g)" stroke-width="1.6" stroke-linecap="round" class="fw-v2"/>
      </g>
    `
      : "";

  return `<svg class="art-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">
    <defs>
      <linearGradient id="fw-roof-g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#64748b"/>
        <stop offset="100%" stop-color="#334155"/>
      </linearGradient>
      <linearGradient id="fw-timber" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#a16207"/>
        <stop offset="50%" stop-color="#b45309"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
      <radialGradient id="fw-log-ready" cx="42%" cy="38%" r="60%">
        <stop offset="0%" stop-color="#fde68a"/>
        <stop offset="55%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </radialGradient>
      <radialGradient id="fw-log-dry" cx="42%" cy="38%" r="60%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="60%" stop-color="#eab308"/>
        <stop offset="100%" stop-color="#a16207"/>
      </radialGradient>
      <radialGradient id="fw-log-wet" cx="42%" cy="38%" r="60%">
        <stop offset="0%" stop-color="#d9f99d"/>
        <stop offset="60%" stop-color="#84cc16"/>
        <stop offset="100%" stop-color="#4d7c0f"/>
      </radialGradient>
      <linearGradient id="fw-vapor-g" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="var(--fw-vapor)" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="var(--fw-vapor)" stop-opacity="0.15"/>
      </linearGradient>
      <linearGradient id="fw-eave-sh" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <!-- Sloped shingle roof with course lines -->
    <polygon points="8,24 60,5 112,24" fill="url(#fw-roof-g)" stroke="var(--fw-stroke)" stroke-width="1.2" stroke-linejoin="round"/>
    <line x1="25" y1="18" x2="95" y2="18" stroke="#94a3b8" stroke-width="0.6" opacity="0.45"/>
    <path d="M 4 25 L 60 4 L 116 25" fill="none" stroke="var(--fw-stroke)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Shed back & slatted timber walls -->
    <rect x="12" y="24" width="96" height="43.5" fill="var(--fw-shed-bg)" stroke="var(--fw-stroke)" stroke-width="1.1"/>
    ${slats}
    <rect x="13" y="24" width="94" height="5" fill="url(#fw-eave-sh)"/>
    <!-- Timber posts & knee braces -->
    <rect x="11" y="24" width="2.8" height="43.5" fill="url(#fw-timber)"/>
    <rect x="106.2" y="24" width="2.8" height="43.5" fill="url(#fw-timber)"/>
    <rect x="58.5" y="24" width="3" height="43.5" fill="url(#fw-timber)"/>
    <path d="M 13.5 31 L 20.5 24 M 106.5 31 L 99.5 24 M 53 24 L 60 31 L 67 24" fill="none" stroke="#78350f" stroke-width="1.6" opacity="0.72"/>
    ${drawBayLogs(b0, 14, 44, baseY)}
    ${drawBayLogs(b1, 62.5, 44, baseY)}
    <!-- Pallet floor & skids flush on ground -->
    <rect x="9" y="67.5" width="102" height="3.2" rx="1" fill="url(#fw-timber)" stroke="#451a03" stroke-width="0.6"/>
    <rect x="15" y="70.7" width="9" height="3.3" rx="0.8" fill="#5c2d16"/>
    <rect x="55.5" y="70.7" width="9" height="3.3" rx="0.8" fill="#5c2d16"/>
    <rect x="96" y="70.7" width="9" height="3.3" rx="0.8" fill="#5c2d16"/>
    ${vapor}
  </svg>`;
};

export const ringGaugeSvg = (pct) => {
  const r = 15;
  const circ = 2 * Math.PI * r;
  const val = pct === null ? 0 : clamp(pct, 0, 100);
  const dash = (val / 100) * circ;
  return `<svg width="40" height="40" viewBox="0 0 40 40" class="ring-svg" aria-hidden="true">
    <circle cx="20" cy="20" r="${r}" class="ring-track"/>
    <circle cx="20" cy="20" r="${r}" class="ring-val" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}"/>
  </svg>`;
};
