// ---------------------------------------------------------------------------
// SVG illustrations: woodshed log stacks per batch + ring gauge
// ---------------------------------------------------------------------------
import { clamp } from "./helpers.js";

const logPalette = (status) => {
  if (status === "ready") return { rim: "#92400e", core: "#f59e0b" };
  if (status === "drying") return { rim: "#a16207", core: "#eab308" };
  if (status === "wet") return { rim: "#3f6212", core: "#84cc16" };
  return { rim: "var(--fw-stroke)", core: "var(--fw-log-empty)" };
};

export const woodshedArtSvg = (model, { width = 114, height = 68, animate = true } = {}) => {
  const b0 = model.batches[0];
  const b1 = model.batches[1] || b0;
  const rows = [
    // Left bay (batch 0)
    { cx: 24, cy: 56, b: b0 },
    { cx: 36, cy: 56, b: b0 },
    { cx: 48, cy: 56, b: b0 },
    { cx: 30, cy: 45, b: b0 },
    { cx: 42, cy: 45, b: b0 },
    { cx: 36, cy: 34, b: b0 },
    // Right bay (batch 1)
    { cx: 66, cy: 56, b: b1 },
    { cx: 78, cy: 56, b: b1 },
    { cx: 90, cy: 56, b: b1 },
    { cx: 72, cy: 45, b: b1 },
    { cx: 84, cy: 45, b: b1 },
    { cx: 78, cy: 34, b: b1 },
  ];

  const logsSvg = rows
    .map((l) => {
      const p = logPalette(l.b?.status);
      return `
        <circle cx="${l.cx}" cy="${l.cy}" r="5.6" fill="${p.rim}" stroke="var(--fw-shed-wood)" stroke-width="0.9"/>
        <circle cx="${l.cx}" cy="${l.cy}" r="4.0" fill="${p.core}" opacity="0.9"/>
        <circle cx="${l.cx}" cy="${l.cy}" r="1.4" fill="${p.rim}" opacity="0.45"/>
      `;
    })
    .join("");

  const vapor =
    animate && model.hasDrying
      ? `
      <g class="fw-vapor">
        <path d="M 74 27 Q 71 21 74 16" fill="none" stroke="var(--fw-vapor)" stroke-width="1.3" stroke-linecap="round" class="fw-v1"/>
        <path d="M 84 26 Q 87 20 84 15" fill="none" stroke="var(--fw-vapor)" stroke-width="1.3" stroke-linecap="round" class="fw-v2"/>
      </g>
    `
      : "";

  return `<svg class="art-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">
    <!-- Wood shed frame -->
    <polygon points="8,24 57,6 106,24" fill="var(--fw-roof)" stroke="var(--fw-stroke)" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="14" y="24" width="86" height="39" fill="var(--fw-shed-bg)" stroke="var(--fw-stroke)" stroke-width="1.4"/>
    <line x1="57" y1="24" x2="57" y2="63" stroke="var(--fw-stroke)" stroke-width="2"/>
    ${logsSvg}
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
