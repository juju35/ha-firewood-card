import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const {
  STRINGS,
  LANGUAGES,
  computeFirewoodModel,
  estimateMonthlyBurnFromHistory,
  woodshedArtSvg,
  ringGaugeSvg,
  FirewoodCard,
  FirewoodMiniCard,
  FirewoodCardEditor,
  FirewoodMiniCardEditor,
} = load();

const DAY = 86400000;
const NOW = Date.UTC(2026, 1, 18, 12, 0, 0);
const st = (state, attrs = {}) => ({ state: String(state), attributes: attrs, last_updated: new Date(NOW).toISOString() });
const hassOf = (states = {}, extra = {}) => ({
  states,
  language: "en",
  locale: { language: "en" },
  config: { currency: "€" },
  themes: { darkMode: false },
  ...extra,
});
const plain = (v) => JSON.parse(JSON.stringify(v));
const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("all 22 languages are present with identical keys and placeholders", () => {
  const langs = LANGUAGES.map(([code]) => code);
  assert.equal(langs.length, 22);
  const enKeys = Object.keys(STRINGS.en).sort();
  for (const code of langs) {
    assert.ok(STRINGS[code], `missing language ${code}`);
    assert.deepEqual(Object.keys(STRINGS[code]).sort(), enKeys, `key mismatch in ${code}`);
    for (const k of enKeys) {
      assert.deepEqual(placeholders(STRINGS[code][k]), placeholders(STRINGS.en[k]), `placeholder mismatch in ${code}.${k}`);
    }
  }
});

test("computes ready vs drying volumes, moisture and seasoning progress per batch", () => {
  const hass = hassOf({
    "input_number.oak_vol": st(3.5, { min: 0, max: 10 }),
    "sensor.oak_moist": st(17),
    "input_number.beech_vol": st(4.0, { min: 0, max: 10 }),
    "sensor.beech_moist": st(26),
  });
  const model = computeFirewoodModel(
    hass,
    {
      monthly_consumption: 0.7,
      batches: [
        { name: "Oak 2024", species: "oak", cut_date: "2024-01-15", volume_entity: "input_number.oak_vol", moisture_entity: "sensor.oak_moist" },
        { name: "Beech 2025", species: "beech", cut_date: "2025-05-01", volume_entity: "input_number.beech_vol", moisture_entity: "sensor.beech_moist" },
      ],
    },
    null,
    NOW,
  );
  assert.equal(model.readyVolume, 3.5);
  assert.equal(model.dryingVolume, 4.0);
  assert.equal(model.totalVolume, 7.5);
  assert.equal(model.bestMoisture, 17);
  assert.equal(model.autonomyMonths, 5);
  assert.equal(model.batches[0].ready, true);
  assert.equal(model.batches[1].ready, false);
  assert.equal(model.status, "ok");
});

test("estimates burn rate from 30-day history and logs burn with undo", () => {
  const rows = [
    { s: "5.0", lu: Math.floor((NOW - 30 * DAY) / 1000) },
    { s: "4.0", lu: Math.floor(NOW / 1000) },
  ];
  const rate = estimateMonthlyBurnFromHistory(rows, NOW);
  assert.ok(rate > 0.9 && rate < 1.1);

  const calls = [];
  const hass = hassOf(
    { "input_number.oak_vol": st(3.5, { min: 0, max: 10 }) },
    { callService: (d, s, data) => calls.push({ d, s, data }) },
  );
  const card = new FirewoodCard();
  card.setConfig({ volume_entity: "input_number.oak_vol", cut_date: "2024-01-15", species: "oak" });
  card.hass = hass;
  card._handleAct({ getAttribute: (k) => (k === "data-act" ? "open-burn" : null) });
  card._handleAct({ getAttribute: (k) => (k === "data-act" ? "burn-confirm" : null) });
  assert.deepEqual(plain(calls[0]), { d: "input_number", s: "set_value", data: { entity_id: "input_number.oak_vol", value: 3.25 } });
  card._handleAct({ getAttribute: (k) => (k === "data-act" ? "undo" : null) });
  assert.deepEqual(plain(calls[1]), { d: "input_number", s: "set_value", data: { entity_id: "input_number.oak_vol", value: 3.5 } });
});

test("renders artwork, mini zoom and visual editors cleanly", () => {
  const model = computeFirewoodModel(hassOf({}), { batches: [{ name: "Oak", species: "oak", cut_date: "2024-01-01", volume: 2 }, { name: "Ash", species: "ash", cut_date: "2026-01-01", volume: 2 }] }, null, NOW);
  const svg = woodshedArtSvg(model);
  assert.match(svg, /^<svg class="art-svg"/);
  assert.match(svg, /fw-vapor/);
  assert.match(ringGaugeSvg(model.readyPct), /stroke-dasharray="/);

  const mini = new FirewoodMiniCard();
  mini.setConfig({ batches: [{ name: "Oak", species: "oak", cut_date: "2024-01-01", volume: 2 }] });
  mini.hass = hassOf({});
  mini._handleAct({ getAttribute: (k) => (k === "data-act" ? "zoom" : null) });
  assert.match(mini.shadowRoot.innerHTML, /class="popup"/);

  const ed = new FirewoodCardEditor();
  ed.setConfig({ name: "Logs", unit: "st", target_moisture: 18 });
  assert.deepEqual(plain(ed._unflatten(ed._flatten(ed._config))), { name: "Logs", target_moisture: 18 });
  assert.equal(FirewoodMiniCardEditor.defaults().zoom, true);
});
