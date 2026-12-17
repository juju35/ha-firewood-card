// ---------------------------------------------------------------------------
// Firewood seasoning, moisture & stock math
// ---------------------------------------------------------------------------
import { clamp, domainOf, num, t, toNum, valid } from "./helpers.js";

export const DAY_MS = 86400000;
export const MONTH_MS = 30.4375 * DAY_MS;
export const HISTORY_DAYS = 30;
export const DEFAULT_TARGET_MOISTURE = 20;
export const DEFAULT_STEP_VOLUME = 0.25;

export const SPECIES_MONTHS = {
  oak: 24,
  beech: 18,
  hornbeam: 18,
  ash: 15,
  birch: 12,
  pine: 12,
  mixed: 18,
};

export const isEntityId = (v) => typeof v === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(v.trim());

const rowMs = (r) => {
  if (typeof r?.lu === "number") return r.lu * 1000;
  if (typeof r?.last_updated === "string") return Date.parse(r.last_updated);
  return NaN;
};

const parseDateMs = (v) => {
  if (!v) return NaN;
  const ms = Date.parse(String(v).trim());
  return Number.isFinite(ms) ? ms : NaN;
};

const estimateMoistureFromAge = (ageMonths, targetMonths) => {
  if (!Number.isFinite(ageMonths) || ageMonths < 0) return null;
  const ratio = clamp(ageMonths / Math.max(6, targetMonths), 0, 1.5);
  // Fresh wood starts ~45 %, drops exponentially toward ~15 % at target seasoning time.
  return Math.round((15 + 30 * Math.exp(-1.79 * ratio)) * 10) / 10;
};

export const estimateMonthlyBurnFromHistory = (rows, nowMs = Date.now()) => {
  if (!Array.isArray(rows) || rows.length < 2) return null;
  const pts = [];
  for (const r of rows) {
    const ms = rowMs(r);
    const v = toNum(r?.s ?? r?.state);
    if (Number.isFinite(ms) && v !== null) pts.push({ ms, v });
  }
  if (pts.length < 2) return null;
  pts.sort((a, b) => a.ms - b.ms);
  let burned = 0;
  for (let i = 1; i < pts.length; i++) {
    const dv = pts[i - 1].v - pts[i].v;
    if (dv > 0) burned += dv;
  }
  const spanMonths = Math.max(0.25, (Math.min(nowMs, pts[pts.length - 1].ms) - pts[0].ms) / MONTH_MS);
  const rate = burned / spanMonths;
  return rate > 0.01 ? rate : null;
};

const readWritableField = (hass, entityId) => {
  if (!isEntityId(entityId)) return { entity: null, writable: false, value: null, min: 0, max: null };
  const s = hass?.states?.[entityId];
  return {
    entity: entityId,
    writable: domainOf(entityId) === "input_number",
    value: num(s),
    min: toNum(s?.attributes?.min) ?? 0,
    max: toNum(s?.attributes?.max),
  };
};

export const computeBatch = (raw, idx, hass, targetMoisture, nowMs) => {
  const states = hass?.states || {};
  const species = String(raw.species || "mixed").toLowerCase();
  const targetMonths = toNum(raw.seasoning_months) ?? SPECIES_MONTHS[species] ?? 18;

  const volId = isEntityId(raw.volume_entity) ? raw.volume_entity.trim() : null;
  const moistId = isEntityId(raw.moisture_entity) ? raw.moisture_entity.trim() : null;
  const cutId = isEntityId(raw.cut_date_entity) ? raw.cut_date_entity.trim() : null;

  const volField = readWritableField(hass, volId);
  const volume = volField.value ?? toNum(raw.volume);
  const initialVolume = toNum(raw.initial_volume) ?? (volume !== null ? Math.max(volume, toNum(raw.capacity) ?? volume) : null);

  const cutState = cutId && valid(states[cutId]) ? states[cutId].state : raw.cut_date;
  const cutMs = parseDateMs(cutState);
  const ageMonths = Number.isFinite(cutMs) ? Math.max(0, Math.round(((nowMs - cutMs) / MONTH_MS) * 10) / 10) : null;

  const measuredMoisture = moistId ? num(states[moistId]) : toNum(raw.moisture);
  const moisturePct = measuredMoisture !== null ? measuredMoisture : estimateMoistureFromAge(ageMonths, targetMonths);
  const isMeasured = measuredMoisture !== null;

  let status = "no_data";
  let monthsLeft = null;
  if (moisturePct !== null) {
    if (moisturePct <= targetMoisture) {
      status = "ready";
      monthsLeft = 0;
    } else {
      status = moisturePct > 28 ? "wet" : "drying";
      monthsLeft = ageMonths !== null ? Math.max(1, Math.ceil(targetMonths - ageMonths)) : null;
    }
  } else if (ageMonths !== null) {
    if (ageMonths >= targetMonths) {
      status = "ready";
      monthsLeft = 0;
    } else {
      status = "drying";
      monthsLeft = Math.max(1, Math.ceil(targetMonths - ageMonths));
    }
  }

  const seasoningPct =
    moisturePct !== null
      ? clamp(Math.round(((45 - moisturePct) / (45 - targetMoisture)) * 100), 0, 100)
      : ageMonths !== null
        ? clamp(Math.round((ageMonths / targetMonths) * 100), 0, 100)
        : null;

  return {
    key: raw.id || volId || `batch-${idx}`,
    name: raw.name || (volId ? states[volId]?.attributes?.friendly_name : null) || `Batch ${idx + 1}`,
    species,
    volume,
    initialVolume,
    volField,
    cutDateStr: Number.isFinite(cutMs) ? new Date(cutMs).toISOString().slice(0, 10) : null,
    ageMonths,
    targetMonths,
    monthsLeft,
    moisturePct,
    isMeasured,
    seasoningPct,
    status,
    ready: status === "ready",
    moreInfoEntity: volId || moistId || null,
  };
};

export const computeFirewoodModel = (hass, config = {}, rowsByEntity = null, nowMs = Date.now()) => {
  const c = config || {};
  const targetMoisture = toNum(c.target_moisture) ?? DEFAULT_TARGET_MOISTURE;
  const unit = c.unit || "st";
  const stepVol = Math.max(0.05, toNum(c.step_volume) ?? DEFAULT_STEP_VOLUME);

  const rawBatches =
    Array.isArray(c.batches) && c.batches.length
      ? c.batches
      : c.volume_entity || c.moisture_entity || c.cut_date || c.volume !== undefined
        ? [
            {
              name: c.name || "Main stack",
              species: c.species || "oak",
              cut_date: c.cut_date,
              cut_date_entity: c.cut_date_entity,
              volume: c.volume,
              initial_volume: c.initial_volume,
              volume_entity: c.volume_entity,
              moisture: c.moisture,
              moisture_entity: c.moisture_entity,
              seasoning_months: c.seasoning_months,
            },
          ]
        : [];

  const batches = rawBatches.map((b, i) => computeBatch(b, i, hass, targetMoisture, nowMs));
  const withVol = batches.filter((b) => b.volume !== null);
  const readyBatches = batches.filter((b) => b.ready);
  const dryingBatches = batches.filter((b) => !b.ready && b.status !== "no_data");

  const totalVolume = withVol.length ? Math.round(withVol.reduce((s, b) => s + b.volume, 0) * 100) / 100 : null;
  const readyVolume = withVol.length
    ? Math.round(readyBatches.reduce((s, b) => s + (b.volume ?? 0), 0) * 100) / 100
    : null;
  const dryingVolume = withVol.length
    ? Math.round(dryingBatches.reduce((s, b) => s + (b.volume ?? 0), 0) * 100) / 100
    : null;

  const readyPct =
    totalVolume && totalVolume > 0 && readyVolume !== null
      ? clamp(Math.round((readyVolume / totalVolume) * 100), 0, 100)
      : batches.length
        ? Math.round((readyBatches.length / batches.length) * 100)
        : null;

  const moistList = batches.filter((b) => b.moisturePct !== null).map((b) => b.moisturePct);
  const bestMoisture = moistList.length ? Math.min(...moistList) : null;

  let monthlyBurn = toNum(c.monthly_consumption);
  if (monthlyBurn === null && rowsByEntity) {
    for (const b of batches) {
      if (b.volField.entity) {
        const est = estimateMonthlyBurnFromHistory(rowsByEntity[b.volField.entity], nowMs);
        if (est !== null) {
          monthlyBurn = est;
          break;
        }
      }
    }
  }
  const autonomyMonths =
    readyVolume !== null && monthlyBurn && monthlyBurn > 0
      ? Math.round((readyVolume / monthlyBurn) * 10) / 10
      : null;

  const activeVolField = readyBatches.find((b) => b.volField.writable)?.volField || batches.find((b) => b.volField.writable)?.volField || null;

  let status = "no_data";
  if (batches.length) {
    if ((readyVolume !== null && readyVolume > 0) || readyBatches.length) {
      status = readyVolume !== null && readyVolume < (toNum(c.low_stock) ?? 1) ? "warn" : "ok";
    } else if (dryingBatches.length) {
      status = "crit";
    }
  }

  const statusText =
    status === "ok"
      ? t(hass, c, "st_ready")
      : status === "warn"
        ? t(hass, c, "st_low_ready")
        : status === "crit"
          ? t(hass, c, "st_drying_only")
          : t(hass, c, "st_no_data");

  return {
    title: c.name || t(hass, c, "default_title"),
    customIcon: c.icon || "",
    unit,
    stepVol,
    targetMoisture,
    batches,
    totalVolume,
    readyVolume,
    dryingVolume,
    readyPct,
    bestMoisture,
    autonomyMonths,
    activeVolField,
    hasDrying: dryingBatches.length > 0,
    status,
    statusText,
    moreInfoEntity: batches.find((b) => b.moreInfoEntity)?.moreInfoEntity || null,
  };
};
