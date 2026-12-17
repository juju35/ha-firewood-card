// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------
import { pickerDefine } from "./card-picker.js";
import { FirewoodCard, FirewoodMiniCard } from "./cards.js";
import { VERSION } from "./core.js";
import { FirewoodCardEditor, FirewoodMiniCardEditor } from "./visual-editors.js";

export const define = (name, cls) => {
  if (!customElements.get(name)) pickerDefine(name, cls);
};

define("firewood-card", FirewoodCard);
define("firewood-mini-card", FirewoodMiniCard);
define("firewood-card-editor", FirewoodCardEditor);
define("firewood-mini-card-editor", FirewoodMiniCardEditor);

window.customCards = window.customCards || [];
for (const card of [
  {
    type: "firewood-card",
    name: "Firewood Card",
    description: "Illustrated firewood stack card by batch: cut date, moisture, seasoning countdown and ready-to-burn stock.",
  },
  {
    type: "firewood-mini-card",
    name: "Firewood Mini Card",
    description: "Compact ready-to-burn ring gauge, moisture, burn logging and zoom to the full card.",
  },
]) {
  if (!window.customCards.some((c) => c.type === card.type)) {
    window.customCards.push({ ...card, preview: true, documentationURL: "https://github.com/juju35/ha-firewood-card" });
  }
}

console.info(`%c FIREWOOD-CARD %c v${VERSION} `, "color: white; background: #d97706; font-weight: 700;", "color: #d97706; background: white; font-weight: 700;");
