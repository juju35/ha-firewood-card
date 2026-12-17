// ---------------------------------------------------------------------------
// SVG illustrations: detailed timber woodshed with split log stacks + ring gauge
// ---------------------------------------------------------------------------
import { clamp } from "./helpers.js";

const logPalette = (status) => {
  if (status === "ready") return { rim: "#78350f", core: "#f59e0b", heart: "#b45309" };
  if (status === "drying") return { rim: "#92400e", core: "#eab308", heart: "#a16207" };
  if (status === "wet") return { rim: "#3f6212", core: "#84cc16", heart: "#4d7c0f" };
  return { rim: "var(--fw-stroke)", core: "var(--fw-log-empty)", heart: "var(--fw-stroke)" };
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
        : 0.88;
  const filled = batch ? clamp(Math.round(fillRatio * total), 1, total) : 0;
  const pal = logPalette(batch?.status);
  const r = 4.6;
  const gapX = 10.2;
  const gapY = 9.0;
  let out = "";
  let idx = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = startX + 7.2 + col * gapX + (row % 2 === 1 ? 2.2 : 0);
      const cy = baseY - 5.8 - row * gapY;
      if (cx + r > startX + bayW - 1) continue;
      if (idx < filled) {
        const crackAngle = (idx * 47) % 180;
        const dx = (Math.cos((crackAngle * Math.PI) / 180) * (r - 1.6)).toFixed(1);
        const dy = (Math.sin((crackAngle * Math.PI) / 180) * (r - 1.6)).toFixed(1);
        out += `
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${pal.rim}" stroke="var(--fw-shed-wood)" stroke-width="0.7"/>
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r - 1.2).toFixed(1)}" fill="${pal.core}"/>
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r - 2.6).toFixed(1)}" fill="none" stroke="${pal.heart}" stroke-width="0.6" opacity="0.55"/>
          <line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + Number(dx)).toFixed(1)}" y2="${(cy + Number(dy)).toFixed(1)}" stroke="${pal.rim}" stroke-width="0.7" opacity="0.65"/>
        `;
      } else {
        out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r - 0.5).toFixed(1)}" fill="none" stroke="var(--secondary-text-color)" stroke-width="0.75" stroke-dasharray="1.8 1.8" opacity="0.26"/>`;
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

  const slats = [32, 41, 50, 59]
    .map((y) => `<line x1="14" y1="${y}" x2="106" y2="${y}" stroke="var(--fw-stroke)" stroke-width="0.8" opacity="0.22"/>`)
    .join("");

  const vapor =
    animate && model.hasDrying
      ? `
      <g class="fw-vapor">
        <path d="M 114 48 Q 119 41 114 34" fill="none" stroke="var(--fw-vapor)" stroke-width="1.6" stroke-linecap="round" class="fw-v1"/>
        <path d="M 120 55 Q 125 48 120 41" fill="none" stroke="var(--fw-vapor)" stroke-width="1.5" stroke-linecap="round" class="fw-v2"/>
      </g>
    `
      : "";

  return `<svg class="art-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">
    <defs>
      <linearGradient id="fw-roof-g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--fw-roof)"/>
        <stop offset="100%" stop-color="var(--fw-stroke)"/>
      </linearGradient>
    </defs>
    <!-- Shingle roof with overhang & ridge cap -->
    <polygon points="8,24 60,5 112,24" fill="url(#fw-roof-g)" stroke="var(--fw-stroke)" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M 4 25 L 60 4 L 116 25" fill="none" stroke="var(--fw-stroke)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Timber shed frame & ventilated slatted back wall -->
    <rect x="12" y="24" width="96" height="44" fill="var(--fw-shed-bg)" stroke="var(--fw-stroke)" stroke-width="1.4"/>
    ${slats}
    <!-- Corner braces & center divider post -->
    <path d="M 12 31 L 19 24 M 108 31 L 101 24 M 53 24 L 60 31 L 67 24" fill="none" stroke="var(--fw-shed-wood)" stroke-width="1.4" opacity="0.65"/>
    <rect x="58.5" y="24" width="3" height="44" fill="var(--fw-shed-wood)" stroke="var(--fw-stroke)" stroke-width="0.8"/>
    ${drawBayLogs(b0, 13, 44.5, baseY)}
    ${drawBayLogs(b1, 62.5, 44.5, baseY)}
    <!-- Raised wood base & skids flush on ground -->
    <rect x="10" y="67.5" width="100" height="3.2" rx="1" fill="var(--fw-shed-wood)" stroke="var(--fw-stroke)" stroke-width="0.8"/>
    <rect x="15" y="70.7" width="9" height="3.3" rx="0.8" fill="var(--fw-stroke)"/>
    <rect x="55.5" y="70.7" width="9" height="3.3" rx="0.8" fill="var(--fw-stroke)"/>
    <rect x="96" y="70.7" width="9" height="3.3" rx="0.8" fill="var(--fw-stroke)"/>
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
