// ---------------------------------------------------------------------------
// SVG illustrations: two-bay woodshed with proportional log stacks + ring gauge
// ---------------------------------------------------------------------------
import { clamp } from "./helpers.js";

const logPalette = (status) => {
  if (status === "ready") return { rim: "#78350f", core: "#f59e0b", inner: "#b45309" };
  if (status === "drying") return { rim: "#92400e", core: "#eab308", inner: "#a16207" };
  if (status === "wet") return { rim: "#3f6212", core: "#84cc16", inner: "#4d7c0f" };
  return { rim: "var(--fw-stroke)", core: "var(--fw-log-empty)", inner: "var(--fw-stroke)" };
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
        : 0.85;
  const filled = batch ? clamp(Math.round(fillRatio * total), 1, total) : 0;
  const pal = logPalette(batch?.status);
  const r = 4.3;
  const gapX = 9.4;
  const gapY = 8.4;
  let out = "";
  let idx = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = startX + 6.5 + col * gapX + (row % 2 === 1 ? 2.1 : 0);
      const cy = baseY - 5.5 - row * gapY;
      if (cx + r > startX + bayW - 1) continue;
      if (idx < filled) {
        out += `
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${pal.rim}" stroke="var(--fw-shed-wood)" stroke-width="0.8"/>
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r - 1.2).toFixed(1)}" fill="${pal.core}"/>
          <circle cx="${(cx - 0.3).toFixed(1)}" cy="${cy.toFixed(1)}" r="1.2" fill="${pal.inner}" opacity="0.55"/>
        `;
      } else {
        out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r - 0.5).toFixed(1)}" fill="none" stroke="var(--secondary-text-color)" stroke-width="0.7" stroke-dasharray="1.8 1.8" opacity="0.28"/>`;
      }
      idx++;
    }
  }
  return out;
};

export const woodshedArtSvg = (model, { width = 114, height = 68, animate = true } = {}) => {
  const b0 = model.batches[0];
  const b1 = model.batches[1] || b0;
  const baseY = 63;

  const vapor =
    animate && model.hasDrying
      ? `
      <g class="fw-vapor">
        <path d="M 103 44 Q 107 38 103 32" fill="none" stroke="var(--fw-vapor)" stroke-width="1.5" stroke-linecap="round" class="fw-v1"/>
        <path d="M 108 51 Q 112 45 108 39" fill="none" stroke="var(--fw-vapor)" stroke-width="1.4" stroke-linecap="round" class="fw-v2"/>
      </g>
    `
      : "";

  return `<svg class="art-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">
    <!-- Shed roof with eaves -->
    <polygon points="8,23 54,5 100,23" fill="var(--fw-roof)" stroke="var(--fw-stroke)" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M 4 24 L 54 4 L 104 24" fill="none" stroke="var(--fw-stroke)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Shed interior & bays -->
    <rect x="11" y="23" width="86" height="40" fill="var(--fw-shed-bg)" stroke="var(--fw-stroke)" stroke-width="1.4"/>
    <line x1="54" y1="23" x2="54" y2="63" stroke="var(--fw-stroke)" stroke-width="2"/>
    ${drawBayLogs(b0, 12, 41, baseY)}
    ${drawBayLogs(b1, 55, 41, baseY)}
    <!-- Shed base plank & skids flush on ground -->
    <rect x="9" y="62.5" width="90" height="3" rx="1" fill="var(--fw-shed-wood)" opacity="0.85"/>
    <rect x="14" y="65.5" width="9" height="2.5" fill="var(--fw-stroke)"/>
    <rect x="49.5" y="65.5" width="9" height="2.5" fill="var(--fw-stroke)"/>
    <rect x="85" y="65.5" width="9" height="2.5" fill="var(--fw-stroke)"/>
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
