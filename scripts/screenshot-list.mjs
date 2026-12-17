// README screenshots (PNG) and animations (GIF) rendered by scripts/screenshots.mjs into screenshots/.
import { baseConfig, warnConfig } from "./mock-states.mjs";

const pair = (base, other = "dark") => [
  { ...base, theme: other === "dark" ? "light" : "dark" },
  { ...base, file: `${base.file}-${other}`, theme: other === "dark" ? "dark" : "light" },
];

export const shots = [
  ...pair({ file: "card", type: "firewood-card", width: 460, config: baseConfig }),
  ...pair({ file: "card-warn", type: "firewood-card", width: 460, config: warnConfig }),
  ...pair({ file: "card-narrow", type: "firewood-card", width: 238, config: baseConfig }),
  ...pair({ file: "mini-card", type: "firewood-mini-card", width: 380, config: baseConfig }),
  ...pair({ file: "mini-card-zoom", type: "firewood-mini-card", width: 460, config: baseConfig, clicks: ["[data-zoom]"] }),
];

export const gifs = [
  ...pair({ file: "drying", type: "firewood-card", width: 460, config: baseConfig, scene: true }),
];
