// ---------------------------------------------------------------------------
// SVG illustrations: timber firewood shelter with realistic split & round logs
// ---------------------------------------------------------------------------
import { clamp } from "./helpers.js";

const logPalette = (status) => {
  if (status === "ready") return { bark: "#4a2a16", rim: "#7c4722", grad: "url(#fw-log-ready)", heart: "#8f5629" };
  if (status === "drying") return { bark: "#5c4223", rim: "#8b6331", grad: "url(#fw-log-dry)", heart: "#9c6d31" };
  if (status === "wet") return { bark: "#3a4526", rim: "#5b693c", grad: "url(#fw-log-wet)", heart: "#697947" };
  return { bark: "var(--fw-stroke)", rim: "var(--fw-stroke)", grad: "var(--fw-log-empty)", heart: "var(--fw-stroke)" };
};

const drawLogPiece = (cx, cy, r, idx, pal) => {
  // Deterministic natural variation across logs: whole rounds, half-split wedges & quarters
  const shape = idx % 3;
  const rot = ((idx * 37) % 44) - 22;
  const crackAngle = ((idx * 67) % 150) * (Math.PI / 180);
  const dx = (Math.cos(crackAngle) * (r - 1.4)).toFixed(1);
  const dy = (Math.sin(crackAngle) * (r - 1.4)).toFixed(1);

  if (shape === 1) {
    // Half-round split log wedge: dark craggy bark ONLY on curved crown, warm grain on flat split base
    const bY = r * 0.62;
    const innerR = r - 1.1;
    const inBY = bY - 0.5;
    return `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot * 0.35})">
      <path d="M${(-r).toFixed(1)} ${bY.toFixed(1)} A${r} ${r} 0 0 1 ${r.toFixed(1)} ${bY.toFixed(1)} Z" fill="${pal.bark}"/>
      <path d="M${(-innerR).toFixed(1)} ${inBY.toFixed(1)} A${innerR.toFixed(1)} ${innerR.toFixed(1)} 0 0 1 ${innerR.toFixed(1)} ${inBY.toFixed(1)} Z" fill="${pal.grad}" stroke="${pal.rim}" stroke-width="0.45"/>
      <path d="M${(-r * 0.48).toFixed(1)} ${(bY - 0.8).toFixed(1)} A${(r * 0.48).toFixed(1)} ${(r * 0.48).toFixed(1)} 0 0 1 ${(r * 0.48).toFixed(1)} ${(bY - 0.8).toFixed(1)}" fill="none" stroke="${pal.heart}" stroke-width="0.5" opacity="0.55"/>
      <circle cx="0" cy="${(bY - 0.9).toFixed(1)}" r="0.8" fill="${pal.heart}" opacity="0.7"/>
    </g>`;
  }

  if (shape === 2) {
    // Quarter-split wedge resting snugly between round logs
    const w = r * 0.96;
    const topY = -r * 0.88;
    const botY = r * 0.72;
    return `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot * 0.45})">
      <path d="M0 ${topY.toFixed(1)} Q${(w * 0.95).toFixed(1)} ${(topY * 0.25).toFixed(1)} ${w.toFixed(1)} ${botY.toFixed(1)} H${(-w).toFixed(1)} Q${(-w * 0.95).toFixed(1)} ${(topY * 0.25).toFixed(1)} 0 ${topY.toFixed(1)} Z" fill="${pal.bark}"/>
      <path d="M0 ${(topY + 1.2).toFixed(1)} Q${(w * 0.78).toFixed(1)} ${(topY * 0.2).toFixed(1)} ${(w - 1).toFixed(1)} ${(botY - 0.7).toFixed(1)} H${(-(w - 1)).toFixed(1)} Q${(-w * 0.78).toFixed(1)} ${(topY * 0.2).toFixed(1)} 0 ${(topY + 1.2).toFixed(1)} Z" fill="${pal.grad}" stroke="${pal.rim}" stroke-width="0.45"/>
      <line x1="0" y1="0" x2="0" y2="${(botY - 1.1).toFixed(1)}" stroke="${pal.heart}" stroke-width="0.55" opacity="0.65"/>
    </g>`;
  }

  // Whole round log end-grain with bark ring, growth ring, pith & drying check
  return `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})">
    <circle cx="0" cy="0" r="${r}" fill="${pal.bark}" stroke="#2f1a0d" stroke-width="0.45"/>
    <circle cx="0" cy="0" r="${(r - 1.1).toFixed(1)}" fill="${pal.grad}"/>
    <circle cx="0" cy="0" r="${(r * 0.52).toFixed(1)}" fill="none" stroke="${pal.heart}" stroke-width="0.45" opacity="0.5"/>
    <circle cx="0" cy="0" r="0.8" fill="${pal.heart}" opacity="0.72"/>
    <line x1="0" y1="0" x2="${dx}" y2="${dy}" stroke="${pal.bark}" stroke-width="0.65" opacity="0.68" stroke-linecap="round"/>
  </g>`;
};

const drawBayLogs = (batch, startX, bayW, baseY) => {
  const cols = 4;
  const rows = 4;
  const slots = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const r = 4.2 + ((row + col) % 2) * 0.3;
      const cx = startX + 6 + col * 9.3 + (row % 2 === 1 ? 1.9 : 0);
      const cy = baseY - 4.3 - row * 7.6;
      if (cx + r <= startX + bayW - 0.6) slots.push({ cx, cy, r });
    }
  }
  const fillRatio =
    !batch
      ? 0
      : batch.volume !== null && batch.initialVolume && batch.initialVolume > 0
        ? clamp(batch.volume / batch.initialVolume, 0, 1)
        : 0.9;
  const filled = batch ? clamp(Math.round(fillRatio * slots.length), 1, slots.length) : 0;
  const pal = logPalette(batch?.status);

  return slots
    .slice(0, filled)
    .map((s, idx) => drawLogPiece(s.cx, s.cy, s.r, idx, pal))
    .join("");
};

export const woodshedArtSvg = (model, { width = 128, height = 74, animate = true } = {}) => {
  const b0 = model.batches[0];
  const b1 = model.batches[1] || b0;
  const baseY = 67.5;

  const slats = [28, 34, 40, 46, 52, 58, 63]
    .map((y) => `<rect x="13" y="${y}" width="92" height="3.2" rx="0.5" fill="#78350f" opacity="0.16"/>`)
    .join("");

  const rafters = [14, 30, 46, 72, 88, 102]
    .map((rx) => `<rect x="${rx}" y="22.5" width="2.2" height="3" rx="0.5" fill="#5c2d16"/>`)
    .join("");

  const breeze = animate
    ? `<g class="fw-breeze" fill="none" stroke="var(--fw-vapor)" stroke-width="1.35" stroke-linecap="round" opacity="0.72">
         <path d="M 18 32 q 7 -2.2 14 0 t 14 0"/>
         <path d="M 65 32 q 7 -2.2 14 0 t 14 0"/>
         <path d="M 21 39 q 6 -1.8 12 0 t 12 0"/>
       </g>`
    : "";

  const hangingTag = `
    <g class="${animate ? "fw-sway" : ""}">
      <line x1="59" y1="25" x2="59" y2="30" stroke="#78350f" stroke-width="0.9"/>
      <rect x="56.5" y="30" width="5" height="6.5" rx="1" fill="#fde68a" stroke="#92400e" stroke-width="0.7"/>
      <circle cx="59" cy="34" r="1.1" fill="${model.hasDrying ? "var(--fw-warn)" : "var(--fw-ok)"}"/>
    </g>`;

  const sparks = animate
    ? `<g class="fw-spark" fill="#fffbeb">
         <path d="M22 50 l.7 1.8 1.8.7 -1.8.7 -.7 1.8 -.7-1.8 -1.8-.7 1.8-.7 Z"/>
         <path d="M40 44 l.6 1.5 1.5.6 -1.5.6 -.6 1.5 -.6-1.5 -1.5-.6 1.5-.6 Z"/>
         <path d="M84 48 l.7 1.8 1.8.7 -1.8.7 -.7 1.8 -.7-1.8 -1.8-.7 1.8-.7 Z"/>
       </g>`
    : "";

  const vapor =
    animate && model.hasDrying
      ? `
      <g class="fw-vapor">
        <path d="M 112 46 Q 119 38 112 30" fill="none" stroke="url(#fw-vapor-g)" stroke-width="2" stroke-linecap="round" class="fw-v1"/>
        <path d="M 118 53 Q 125 45 118 37" fill="none" stroke="url(#fw-vapor-g)" stroke-width="1.7" stroke-linecap="round" class="fw-v2"/>
        <path d="M 88 29 Q 94 22 88 15" fill="none" stroke="url(#fw-vapor-g)" stroke-width="1.6" stroke-linecap="round" class="fw-v3"/>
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
      <radialGradient id="fw-log-ready" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#f5e3c6"/>
        <stop offset="58%" stop-color="#d9a467"/>
        <stop offset="100%" stop-color="#a86e37"/>
      </radialGradient>
      <radialGradient id="fw-log-dry" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#f9edd2"/>
        <stop offset="58%" stop-color="#deb16b"/>
        <stop offset="100%" stop-color="#b37b3b"/>
      </radialGradient>
      <radialGradient id="fw-log-wet" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#e4ecd1"/>
        <stop offset="60%" stop-color="#a8b97c"/>
        <stop offset="100%" stop-color="#6f8048"/>
      </radialGradient>
      <linearGradient id="fw-vapor-g" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="var(--fw-vapor)" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="var(--fw-vapor)" stop-opacity="0.12"/>
      </linearGradient>
      <linearGradient id="fw-eave-sh" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <!-- Ground contact shadow beneath shed skids -->
    <ellipse cx="59" cy="73.2" rx="52" ry="1.8" fill="#000000" opacity="0.18"/>
    <!-- Shed recessed louvered timber interior -->
    <rect x="11" y="23.5" width="96" height="44" fill="var(--fw-shed-bg)" stroke="var(--fw-stroke)" stroke-width="1"/>
    ${slats}
    <rect x="12" y="23.5" width="94" height="7" fill="url(#fw-eave-sh)"/>
    <!-- Overhanging rafter tails & sloped slate roof with courses -->
    ${rafters}
    <polygon points="7,24 59,4.5 111,24" fill="url(#fw-roof-g)" stroke="var(--fw-stroke)" stroke-width="1.1" stroke-linejoin="round"/>
    <line x1="25" y1="17.5" x2="93" y2="17.5" stroke="#cbd5e1" stroke-width="0.6" stroke-dasharray="4 2" class="${animate ? "fw-glint" : ""}"/>
    <path d="M 3.5 25 L 59 3.8 L 114.5 25" fill="none" stroke="var(--fw-stroke)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Heavy timber posts & pegged diagonal knee braces -->
    <rect x="10.5" y="24" width="3" height="43.5" fill="url(#fw-timber)"/>
    <rect x="57.5" y="24" width="3" height="43.5" fill="url(#fw-timber)"/>
    <rect x="104.5" y="24" width="3" height="43.5" fill="url(#fw-timber)"/>
    <path d="M 13.5 31 L 20.5 24 M 104.5 31 L 97.5 24 M 51 24 L 59 31.5 L 67 24" fill="none" stroke="#78350f" stroke-width="1.6" opacity="0.75"/>
    ${breeze}
    ${hangingTag}
    ${sparks}
    <!-- Seasoned & drying firewood bays -->
    ${drawBayLogs(b0, 14.5, 42, baseY)}
    ${drawBayLogs(b1, 61.5, 42, baseY)}
    <!-- Ventilated slatted pallet deck & timber skids flush on ground -->
    <rect x="8.5" y="67.5" width="101" height="3.2" rx="0.9" fill="url(#fw-timber)" stroke="#451a03" stroke-width="0.6"/>
    <rect x="14" y="70.7" width="9" height="3.3" rx="0.7" fill="#5c2d16"/>
    <rect x="54.5" y="70.7" width="9" height="3.3" rx="0.7" fill="#5c2d16"/>
    <rect x="95" y="70.7" width="9" height="3.3" rx="0.7" fill="#5c2d16"/>
    <!-- Side chopping stump resting on floor next to shed -->
    <rect x="111.5" y="64" width="8.5" height="10" rx="1.2" fill="#7c4722" stroke="#451a03" stroke-width="0.6"/>
    <ellipse cx="115.75" cy="64" rx="4.25" ry="1.4" fill="url(#fw-log-ready)" stroke="#4a2a16" stroke-width="0.5"/>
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

// Full-width woodland clearing behind the title: hills, a pine treeline, a distant cottage
// whose chimney smokes once there is seasoned wood to burn, drifting clouds and night stars.
export const woodlandBackdropSvg = (model, { animate = true } = {}) => {
  const smoke = model.status === "ok" || model.status === "warn";
  const pine = (x, h) =>
    `<path d="M${x} ${76 - h}l${h * 0.32} ${h * 0.55}h-${h * 0.14}l${h * 0.22} ${h * 0.45}H${x - h * 0.4}l${h * 0.22}-${h * 0.45}h-${h * 0.14}Z"/>`;
  const pines = [
    [150, 20],
    [163, 15],
    [176, 23],
    [262, 17],
    [274, 22],
    [372, 19],
    [384, 14],
    [412, 22],
    [470, 18],
  ]
    .map(([x, h]) => pine(x, h))
    .join("");
  const stars = [
    [130, 5],
    [206, 9],
    [270, 3],
    [338, 8],
    [398, 4],
    [446, 10],
  ]
    .map(([x, y], i) => `<circle class="${animate ? `fw-star${i % 2 ? " d2" : ""}` : ""}" cx="${x}" cy="${y}" r="${i % 3 ? 0.8 : 1.1}"/>`)
    .join("");
  const puffs = smoke
    ? `<g fill="var(--fw-smoke)">${[0, 1, 2]
        .map((i) => `<circle class="${animate ? `fw-puff p${i}` : ""}" cx="436" cy="${52 - i * 6}" r="${2 + i}"/>`)
        .join("")}</g>`
    : "";
  return `<svg class="bg" viewBox="0 0 600 82" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <g class="fw-stars" fill="#fff">${stars}</g>
    <g fill="var(--fw-cloud)"><g transform="translate(300 3) scale(.6)"><path class="${animate ? "fw-cloud" : ""}" d="M0 10a6 6 0 0 1 5-9 9 9 0 0 1 16 1 6 6 0 0 1 7 8Z"/></g><g transform="translate(410 2) scale(.8)"><path class="${animate ? "fw-cloud d2" : ""}" d="M0 6a4 4 0 0 1 3-6 6 6 0 0 1 11 1 4 4 0 0 1 5 5Z"/></g></g>
    <path d="M0 68q80-18 170-6t170-8 150 4 110-2v26H0Z" fill="var(--fw-hill1)"/>
    <g fill="var(--fw-pine)">${pines}</g>
    ${puffs}
    <path d="M426 76V64l9-7 9 7v12Z" fill="var(--fw-pine)"/><path d="M438 60v-6h3v8" fill="var(--fw-pine)"/>
    <rect x="432" y="67" width="3.4" height="3.4" fill="var(--fw-lamp)"/>
    <path d="M0 74q100-8 200-1t200-3 200 2v10H0Z" fill="var(--fw-hill2)"/>
  </svg>`;
};
