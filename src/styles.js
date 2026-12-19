// ---------------------------------------------------------------------------
// Styles (ha-* family charter: 90px illustrated header, outline buttons, tinted tiles)
// ---------------------------------------------------------------------------

export const STYLE = `
  :host {
    --fw-accent: #d97706;
    --fw-ok: var(--success-color, #2e9e5b);
    --fw-warn: var(--warning-color, #d97706);
    --fw-crit: var(--error-color, #dc2626);
    --fw-idle: var(--secondary-text-color, #9e9e9e);
    --fw-tile: var(--secondary-background-color, rgba(127,127,127,.08));
    --fw-track: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    --fw-wall: #cfe6f5;
    --fw-wall-b: #f3efe2;
    --fw-floor: #a3845f;
    --fw-hill1: #d3e3c0;
    --fw-hill2: #b7d29b;
    --fw-pine: #8fb48a;
    --fw-cloud: #ffffff;
    --fw-smoke: rgba(120,120,120,.28);
    --fw-lamp: #fff4c9;
    --fw-shed-bg: #fffaf2;
    --fw-shed-wood: #78350f;
    --fw-roof: #64748b;
    --fw-stroke: #57534e;
    --fw-log-empty: #d6d3d1;
    --fw-vapor: #38bdf8;
    display: block;
    min-width: 0;
  }
  ha-card { overflow: hidden; container-type: inline-size; container-name: fw-card; position: relative; }
  .icon { width: 18px; height: 18px; fill: currentColor; flex: none; }
  button:focus-visible, [role="button"]:focus-visible { outline: 2px solid var(--primary-color, var(--fw-accent)); outline-offset: 2px; }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }

  .ok { --c: var(--fw-ok); }
  .warn { --c: var(--fw-warn); }
  .crit { --c: var(--fw-crit); }
  .no_data { --c: var(--fw-idle); }
  .ink { color: color-mix(in srgb, var(--c) 68%, var(--primary-text-color)); }

  .hdr { position: relative; height: 90px; overflow: hidden; background: linear-gradient(180deg, var(--fw-wall) 0%, var(--fw-wall-b) 100%); }
  .hdr.night {
    --fw-wall: #141d2b;
    --fw-wall-b: #252a30;
    --fw-floor: #3f352b;
    --fw-hill1: #23302c;
    --fw-hill2: #1d2a22;
    --fw-pine: #18241f;
    --fw-cloud: #3c4a5a;
    --fw-smoke: rgba(200,200,210,.18);
    --fw-lamp: #ffcf6e;
    --fw-shed-bg: #26211c;
    --fw-roof: #334155;
    --fw-stroke: #78716c;
    --fw-halo: rgba(0,0,0,.65);
  }
  .hdr .bg { position: absolute; left: 0; top: 0; width: 100%; height: 82px; }
  .hdr .fw-stars { display: none; }
  .hdr.night .fw-stars { display: inline; }
  .hdr .ground {
    position: absolute; left: 0; right: 0; bottom: 0; height: 8px;
    background: linear-gradient(180deg, color-mix(in srgb, var(--fw-hill2) 70%, var(--fw-floor)) 0 2px, var(--fw-floor) 2px),
      repeating-linear-gradient(90deg, transparent 0 18px, rgba(0,0,0,.08) 18px 20px);
    background-blend-mode: multiply;
    box-shadow: inset 0 1.5px 0 rgba(255,255,255,.22);
  }
  .hdr .scene { position: absolute; right: 8px; bottom: 8px; filter: drop-shadow(0 2px 3px rgba(0,0,0,.2)); }
  .hdr .scene.clickable { cursor: pointer; }
  .hdr .art-svg { display: block; }
  .hdr .head { position: absolute; left: 14px; top: 10px; right: 144px; display: flex; align-items: flex-start; gap: 12px; min-width: 0; pointer-events: none; }
  .hdr.has-btn .scene { right: 48px; }
  .hdr.has-btn .head { right: 184px; }
  .hdr .head > .badge-icon { margin-top: 4px; pointer-events: auto; }
  .hdr .titles { flex: 1 1 auto; padding-top: 4px; }
  @container fw-card (max-width: 280px) { .hdr .scene { opacity: .35; right: -16px; } .hdr .head { right: 14px; } }

  .badge-icon {
    width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center;
    background: color-mix(in srgb, var(--c) 18%, var(--card-background-color, #fff));
  }
  .badge-icon.clickable { cursor: pointer; }
  .badge-icon .icon { width: 22px; height: 22px; fill: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); }
  .badge-icon ha-icon { --mdc-icon-size: 22px; color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color)); }
  .titles { min-width: 0; display: flex; flex-direction: column; }
  .name { font-size: 16px; font-weight: 700; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 0 6px var(--fw-halo, rgba(255,255,255,.75)); }
  .sub { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 0 6px var(--fw-halo, rgba(255,255,255,.75)); }

  .pill {
    flex: none; margin-left: auto; display: inline-flex; align-items: center; gap: 6px;
    padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 16px;
    background: color-mix(in srgb, var(--c) 15%, var(--card-background-color, #fff));
    border: 1px solid color-mix(in srgb, var(--c) 28%, transparent); white-space: nowrap;
  }
  .pill .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
  .crit .pill .dot { animation: fw-blink 1s ease-in-out infinite; }
  .trow { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
  .trow > .name { flex: 0 1 auto; min-width: 0; }
  .trow > .pill { margin-top: -2px; }
  .pill .ink { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  [data-wrap] .trow { display: contents; }
  [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; box-sizing: border-box; margin: 3px 0 0; }
  [data-dot] .pill .ink { display: none; }
  [data-dot] .pill { padding: 4px 6px; }
  @container fw-card (max-width: 200px) { .pill .ink { display: none; } .pill { padding: 4px 6px; } }

  .rbtn {
    position: absolute; top: 8px; right: 10px; width: 34px; height: 34px; border-radius: 50%;
    border: 1px solid var(--divider-color, rgba(127,127,127,.3));
    background: color-mix(in srgb, var(--card-background-color, #fff) 72%, transparent);
    color: var(--secondary-text-color); display: grid; place-items: center; cursor: pointer; padding: 0;
  }
  .rbtn .icon { width: 17px; height: 17px; }
  .rbtn:hover { color: var(--primary-text-color); }

  .fw-v1 { animation: fw-rise 2s ease-out infinite; }
  .fw-v2 { animation: fw-rise 2s ease-out -.65s infinite; }
  .fw-v3 { animation: fw-rise 2s ease-out -1.3s infinite; }
  .fw-breeze { animation: fw-sweep 2s ease-in-out infinite; }
  .fw-sway { transform-box: view-box; transform-origin: 59px 25px; animation: fw-sway 2s ease-in-out infinite; }
  .fw-spark path { transform-box: fill-box; transform-origin: center; animation: fw-twinkle 2s ease-in-out infinite; }
  .fw-spark path:nth-child(2) { animation-delay: -.65s; }
  .fw-spark path:nth-child(3) { animation-delay: -1.3s; }
  .fw-glint { animation: fw-glow 2s ease-in-out infinite; }
  .fw-cloud { animation: fw-drift 4s ease-in-out infinite; }
  .fw-cloud.d2 { animation-delay: -2s; }
  .fw-star { animation: fw-glow 2s ease-in-out infinite; }
  .fw-star.d2 { animation-delay: -1s; }
  .fw-puff { transform-box: fill-box; transform-origin: center; animation: fw-smoke 2s ease-out infinite; }
  .fw-puff.p1 { animation-delay: -.67s; }
  .fw-puff.p2 { animation-delay: -1.33s; }
  @keyframes fw-drift { 0%, 100% { transform: translateX(-12px); } 50% { transform: translateX(12px); } }
  @keyframes fw-smoke { 0% { opacity: 0; transform: translate(0, 6px) scale(.6); } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(5px, -14px) scale(1.5); } }
  @keyframes fw-rise { 0% { opacity: 0; transform: translate(0, 4px); } 35% { opacity: .95; } 100% { opacity: 0; transform: translate(3px, -9px); } }
  @keyframes fw-sweep { 0%, 100% { opacity: .2; transform: translateX(-6px); } 50% { opacity: .9; transform: translateX(6px); } }
  @keyframes fw-sway { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
  @keyframes fw-twinkle { 0%, 100% { opacity: .25; transform: scale(.45) rotate(0deg); } 50% { opacity: 1; transform: scale(1.1) rotate(45deg); } }
  @keyframes fw-glow { 0%, 100% { opacity: .28; } 50% { opacity: .78; } }
  @keyframes fw-blink { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }

  .body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  @container fw-card (max-width: 300px) { .grid { grid-template-columns: 1fr; } }

  .tile { padding: 10px 12px; border-radius: 10px; background: var(--fw-tile); min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .tile.clickable { cursor: pointer; }
  .tile.hl { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 45%, transparent); }
  .tile .lbl { font-size: 11px; font-weight: 600; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile.hl .lbl { color: var(--ink, color-mix(in srgb, var(--c) 72%, var(--primary-text-color))); }
  .tile .val { font-size: 18px; font-weight: 700; line-height: 22px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile .note { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .list-box { padding: 10px 12px; border-radius: 10px; background: var(--fw-tile); display: flex; flex-direction: column; gap: 8px; }
  .sec-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11px; font-weight: 600; color: var(--secondary-text-color); }
  .sec-head strong { color: var(--primary-text-color); }
  .batch-card { display: flex; flex-direction: column; gap: 4px; padding: 6px 0; border-top: 1px solid var(--divider-color, rgba(127,127,127,.14)); }
  .batch-card:first-of-type { border-top: none; padding-top: 0; }
  .batch-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; }
  .batch-name { font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .batch-meta { font-size: 11px; color: var(--secondary-text-color); display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .batch-bar { height: 6px; border-radius: 999px; background: var(--fw-track); overflow: hidden; }
  .batch-fill { height: 100%; border-radius: 999px; }
  .batch-fill.ready { background: var(--fw-ok); }
  .batch-fill.drying { background: var(--fw-warn); }
  .batch-fill.wet { background: var(--fw-crit); }
  .batch-fill.no_data { background: var(--fw-idle); }

  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .btn {
    font: inherit; font-size: 13px; font-weight: 600; line-height: 16px; padding: 7px 14px; border-radius: 18px; cursor: pointer;
    box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent);
    background: transparent; color: var(--primary-text-color); transition: background .15s ease, border-color .15s ease;
  }
  .btn .icon { width: 16px; height: 16px; }
  .btn:hover { background: color-mix(in srgb, var(--fw-accent) 10%, transparent); border-color: color-mix(in srgb, var(--fw-accent) 48%, transparent); }
  .btn.primary {
    flex: 1 1 140px;
    border-color: color-mix(in srgb, var(--fw-accent) 62%, transparent);
    background: color-mix(in srgb, var(--fw-accent) 8%, transparent);
    color: color-mix(in srgb, var(--fw-accent) 65%, var(--primary-text-color));
  }
  .btn.sm { padding: 4px 10px; font-size: 12px; }

  .burn-box, .bar-msg {
    display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border-radius: 10px; font-size: 12px;
    background: color-mix(in srgb, var(--fw-accent) 8%, var(--fw-tile));
    border: 1px solid color-mix(in srgb, var(--fw-accent) 32%, transparent);
  }
  .bar-msg { flex-direction: row; align-items: center; justify-content: space-between; }
  .burn-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
  .burn-acts { display: flex; justify-content: flex-end; gap: 6px; }
  .qstep { display: inline-flex; align-items: center; gap: 6px; }
  .qstep .qval { min-width: 64px; text-align: center; font-size: 13px; font-weight: 700; }
  .qbtn {
    width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--divider-color, rgba(127,127,127,.3));
    background: transparent; color: var(--primary-text-color); font: inherit; font-weight: 700; cursor: pointer; display: grid; place-items: center; padding: 0;
  }

  .mini-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; min-width: 0; }
  .ring-wrap { position: relative; width: 40px; height: 40px; flex: none; display: grid; place-items: center; }
  .ring-wrap.clickable { cursor: pointer; }
  .ring-svg { transform: rotate(-90deg); display: block; }
  .ring-track { fill: none; stroke: var(--fw-track); stroke-width: 4; }
  .ring-val { fill: none; stroke: var(--c); stroke-width: 4; stroke-linecap: round; transition: stroke-dasharray .3s ease; }
  .ring-pct { position: absolute; font-size: 10px; font-weight: 700; }
  .mini-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .mini-top { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .mini-name { font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mini-sub { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mini-acts { display: flex; align-items: center; gap: 6px; flex: none; }
  .mini-acts .btn.primary { flex: none; }
  .mini-acts .rbtn { position: static; width: 32px; height: 32px; flex: none; }
  .mini-extra { padding: 0 12px 10px; }

  .stack { display: grid; grid-template-rows: minmax(0, 1fr); }
  .stack > * { grid-area: 1 / 1; min-width: 0; }
  .veil { position: relative; background: color-mix(in srgb, var(--card-background-color, #fff) 55%, transparent); z-index: 2; }
  .popup { position: relative; align-self: start; z-index: 3; background: var(--card-background-color, #fff); border-radius: 12px; box-shadow: 0 8px 28px rgba(0,0,0,.18); overflow: hidden; }
`;
