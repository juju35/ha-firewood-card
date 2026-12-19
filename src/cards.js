// ---------------------------------------------------------------------------
// Cards: FirewoodCard and FirewoodMiniCard
// ---------------------------------------------------------------------------
import { ringGaugeSvg, woodlandBackdropSvg, woodshedArtSvg } from "./artwork.js";
import { fwPlacePill, ICONS } from "./core.js";
import { computeFirewoodModel, DAY_MS, HISTORY_DAYS, isEntityId } from "./firewood-math.js";
import { clamp, domainOf, esc, fmtNum, intlLocale, lang, svgIcon, t } from "./helpers.js";
import { rcMorph } from "./in-place-redraw.js";
import { STYLE } from "./styles.js";

const DIALOG_TAGS = new Set(["HA-MORE-INFO-DIALOG", "HA-DIALOG", "DIALOG"]);
const HISTORY_TTL = 5 * 60 * 1000;

const watchOutside = (card, handler) => {
  let downOutside = false;
  const outside = (ev) => {
    const path = ev.composedPath();
    return !path.includes(card) && !path.some((n) => DIALOG_TAGS.has(n.tagName));
  };
  const onDown = (ev) => {
    downOutside = outside(ev);
  };
  const onUp = (ev) => {
    if (downOutside && outside(ev)) handler(ev);
    downOutside = false;
  };
  const onClick = (ev) => {
    if (ev.detail === 0 && outside(ev)) handler(ev);
  };
  const onKey = (ev) => {
    if (ev.key === "Escape") handler(ev);
  };
  return {
    on() {
      document.addEventListener("pointerdown", onDown, true);
      document.addEventListener("pointerup", onUp, true);
      document.addEventListener("click", onClick, true);
      document.addEventListener("keydown", onKey, true);
    },
    off() {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
    },
  };
};

export class FirewoodBase extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._outside = watchOutside(this, () => this._onOutside());
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    this.shadowRoot.addEventListener("keydown", (ev) => this._onKeydown(ev));
    this._history = { rowsByEntity: null, fetchedAt: 0, key: null, stateSig: null, pending: false };
    this._burnOpen = false;
    this._burnAmt = null;
    this._undo = null;
    this._undoTick = null;
    this._expanded = false;
  }

  setConfig(config) {
    this._config = { ...(config || {}) };
    this._sig = undefined;
    this._history.key = null;
    this._burnAmt = null;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const sig = this._signature();
    if (sig === this._sig) return;
    this._sig = sig;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    if (this._hass) this._render();
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      const w = entries[entries.length - 1].contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
    document.fonts?.ready?.then(() => this.isConnected && this._fitPill());
  }

  disconnectedCallback() {
    this._outside.off();
    this._clearUndo();
    this._expanded = false;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  _tr(k, vars) {
    return t(this._hass, this._config, k, vars);
  }

  _watchedIds() {
    const c = this._config || {};
    const ids = [c.volume_entity, c.moisture_entity, c.cut_date_entity].filter(isEntityId);
    for (const b of Array.isArray(c.batches) ? c.batches : []) {
      for (const k of ["volume_entity", "moisture_entity", "cut_date_entity"]) {
        if (isEntityId(b?.[k])) ids.push(b[k].trim());
      }
    }
    return [...new Set(ids)];
  }

  _signature() {
    const h = this._hass;
    const c = this._config || {};
    const states = this._watchedIds()
      .map((id) => {
        const s = h?.states?.[id];
        return s ? `${id}=${s.state}:${s.last_updated}` : `${id}=`;
      })
      .join("|");
    return `${lang(h, c)}|${h?.themes?.darkMode ? 1 : 0}|${states}`;
  }

  _maybeFetchHistory() {
    const entities = this._watchedIds();
    if (!entities.length || typeof this._hass?.callWS !== "function") return;
    const key = entities.join(",");
    const stateSig = entities.map((id) => this._hass?.states?.[id]?.last_updated || "").join("|");
    const stale = Date.now() - this._history.fetchedAt > HISTORY_TTL;
    const changed = this._history.key !== key || this._history.stateSig !== stateSig;
    if (this._history.pending || (!stale && !changed && this._history.rowsByEntity !== null)) return;

    this._history.pending = true;
    const now = Date.now();
    const start = new Date(now - HISTORY_DAYS * DAY_MS).toISOString();
    const end = new Date(now).toISOString();
    this._hass
      .callWS({
        type: "history/history_during_period",
        start_time: start,
        end_time: end,
        entity_ids: entities,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      })
      .then((res) => {
        this._history = { rowsByEntity: res || {}, fetchedAt: Date.now(), key, stateSig, pending: false };
        this._render();
      })
      .catch(() => {
        this._history = { rowsByEntity: this._history.rowsByEntity || {}, fetchedAt: Date.now(), key, stateSig, pending: false };
      });
  }

  _isDark() {
    const mode = this._config?.illustration_theme || "auto";
    if (mode === "night") return true;
    if (mode === "day") return false;
    return !!this._hass?.themes?.darkMode;
  }

  _fitPill() {
    const heads = this.shadowRoot?.querySelectorAll(".hdr");
    if (!heads) return;
    for (const hdr of heads) {
      const head = hdr.querySelector(".head");
      const row = hdr.querySelector(".trow");
      const ground = hdr.querySelector(".ground");
      if (head && row) fwPlacePill(head, row, ground);
    }
  }

  _onOutside() {
    if (this._expanded) {
      this._expanded = false;
      this._outside.off();
      this._render();
    }
  }

  _openMoreInfo(entityId) {
    if (!isEntityId(entityId)) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  _clearUndo() {
    if (this._undoTick) {
      clearInterval(this._undoTick);
      this._undoTick = null;
    }
    this._undo = null;
  }

  _startUndo(label, entity, prevValue) {
    this._clearUndo();
    this._undo = { label, entity, prevValue, left: 5 };
    this._undoTick = setInterval(() => {
      if (!this._undo) return this._clearUndo();
      this._undo.left -= 1;
      if (this._undo.left <= 0) this._clearUndo();
      this._render();
    }, 1000);
  }

  _setNumber(field, value) {
    if (!field?.writable || !field.entity || !this._hass?.callService) return false;
    const min = field.min ?? 0;
    const max = field.max !== null && field.max !== undefined ? field.max : Infinity;
    const clamped = clamp(Math.round(value * 100) / 100, min, max);
    this._hass.callService("input_number", "set_value", { entity_id: field.entity, value: clamped });
    return true;
  }

  _confirmBurn() {
    const model = computeFirewoodModel(this._hass, this._config, this._history.rowsByEntity);
    const amount = Math.max(0.05, this._burnAmt ?? model.stepVol);
    if (this._config?.burn_action && this._hass?.callService) {
      const act = String(this._config.burn_action?.action || this._config.burn_action || "").trim();
      if (isEntityId(act)) {
        const dom = domainOf(act);
        if (dom === "script") this._hass.callService("script", "turn_on", { entity_id: act, variables: { amount } });
        else if (dom === "input_button" || dom === "button") this._hass.callService(dom, "press", { entity_id: act });
      }
    } else if (model.activeVolField?.writable) {
      const prev = model.activeVolField.value ?? 0;
      if (this._setNumber(model.activeVolField, Math.max(0, prev - amount))) {
        this._startUndo(this._tr("undo_burn", { v: amount, u: model.unit }), model.activeVolField.entity, prev);
      }
    }
    this._burnOpen = false;
    this._render();
  }

  _undoLast() {
    if (!this._undo || !this._hass?.callService) return;
    this._hass.callService("input_number", "set_value", { entity_id: this._undo.entity, value: this._undo.prevValue });
    this._clearUndo();
    this._render();
  }

  _onKeydown(ev) {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const btn = ev.target?.closest?.("[data-act]");
    if (!btn || btn.tagName === "BUTTON") return;
    ev.preventDefault();
    this._handleAct(btn);
  }

  _onClick(ev) {
    const btn = ev.target?.closest?.("[data-act]");
    if (!btn) return;
    this._handleAct(btn);
  }

  _handleAct(btn) {
    const act = btn.getAttribute("data-act");
    if (act === "more-info") {
      this._openMoreInfo(btn.getAttribute("data-entity"));
    } else if (act === "open-burn") {
      const model = computeFirewoodModel(this._hass, this._config, this._history.rowsByEntity);
      this._burnOpen = !this._burnOpen;
      if (this._burnOpen && !this._burnAmt) this._burnAmt = model.stepVol;
      this._render();
    } else if (act === "burn-step") {
      const dir = Number(btn.getAttribute("data-dir") || 0);
      const step = Number(btn.getAttribute("data-step") || 0.25);
      this._burnAmt = clamp(Math.round(((this._burnAmt ?? 0.25) + dir * step) * 100) / 100, 0.05, 50);
      this._render();
    } else if (act === "burn-set") {
      this._burnAmt = clamp(Number(btn.getAttribute("data-v") || 0.25), 0.05, 50);
      this._render();
    } else if (act === "burn-confirm") {
      this._confirmBurn();
    } else if (act === "burn-cancel") {
      this._burnOpen = false;
      this._render();
    } else if (act === "undo") {
      this._undoLast();
    } else if (act === "zoom") {
      this._expanded = true;
      this._outside.on();
      this._render();
    } else if (act === "close") {
      this._expanded = false;
      this._outside.off();
      this._render();
    }
  }

  _badgeIconHtml(model) {
    if (model.customIcon) return `<ha-icon icon="${esc(model.customIcon)}"></ha-icon>`;
    return svgIcon(ICONS.firewood);
  }

  _renderHeader(model, locale, closeBtn = false) {
    const night = this._isDark() ? " night" : "";
    const parts = [];
    if (model.readyVolume !== null) parts.push(`${fmtNum(model.readyVolume, 1, locale)} ${model.unit} ${this._tr("ready_short")}`);
    if (model.bestMoisture !== null) parts.push(`${fmtNum(model.bestMoisture, 0, locale)} %`);
    const sub = parts.length ? parts.join(" · ") : this._tr("st_no_data");
    const entityAttr = model.moreInfoEntity ? ` data-act="more-info" data-entity="${esc(model.moreInfoEntity)}" role="button" tabindex="0"` : "";
    const animate = this._config?.animations !== false;

    return `
      <div class="hdr${night}${closeBtn ? " has-btn" : ""}">
        ${woodlandBackdropSvg(model, { animate })}
        <div class="scene${model.moreInfoEntity ? " clickable" : ""}"${entityAttr}>${woodshedArtSvg(model, { animate })}</div>
        <div class="ground"></div>
        <div class="head">
          <div class="badge-icon${model.moreInfoEntity ? " clickable" : ""}"${entityAttr}>${this._badgeIconHtml(model)}</div>
          <div class="titles">
            <div class="trow">
              <div class="name">${esc(model.title)}</div>
              <div class="pill" data-rc-keep="data-wrap data-dot">
                <span class="dot"></span>
                <span class="ink">${esc(model.statusText)}</span>
              </div>
            </div>
            <div class="sub">${esc(sub)}</div>
          </div>
        </div>
        ${closeBtn ? `<button class="rbtn" data-act="close" aria-label="${esc(this._tr("close"))}">${svgIcon(ICONS.close)}</button>` : ""}
      </div>
    `;
  }

  _renderTiles(model, locale) {
    const readyVal = model.readyVolume !== null ? `${fmtNum(model.readyVolume, 1, locale)} ${model.unit}` : "—";
    const readyNote = model.totalVolume !== null ? this._tr("of_total", { t: fmtNum(model.totalVolume, 1, locale), u: model.unit }) : "—";

    const dryingVal = model.dryingVolume !== null ? `${fmtNum(model.dryingVolume, 1, locale)} ${model.unit}` : "—";
    const dryingNote = this._tr("batches_count", { n: model.batches.length });

    const moistVal = model.bestMoisture !== null ? `${fmtNum(model.bestMoisture, 0, locale)} %` : "—";
    const moistNote = this._tr("target_moisture", { m: model.targetMoisture });

    const autoVal = model.autonomyMonths !== null ? `${fmtNum(model.autonomyMonths, 1, locale)} ${this._tr("months_unit")}` : "—";
    const autoNote = model.readyPct !== null ? `${model.readyPct} % ${this._tr("ready_short")}` : "—";

    const hlReady = model.status === "warn" || model.status === "crit" ? " hl" : "";

    return `
      <div class="grid">
        <div class="tile${hlReady}">
          <div class="lbl">${esc(this._tr("ready_stock"))}</div>
          <div class="val">${esc(readyVal)}</div>
          <div class="note">${esc(readyNote)}</div>
        </div>
        <div class="tile">
          <div class="lbl">${esc(this._tr("drying_stock"))}</div>
          <div class="val">${esc(dryingVal)}</div>
          <div class="note">${esc(dryingNote)}</div>
        </div>
        <div class="tile">
          <div class="lbl">${esc(this._tr("moisture"))}</div>
          <div class="val">${esc(moistVal)}</div>
          <div class="note">${esc(moistNote)}</div>
        </div>
        <div class="tile">
          <div class="lbl">${esc(this._tr("autonomy"))}</div>
          <div class="val">${esc(autoVal)}</div>
          <div class="note">${esc(autoNote)}</div>
        </div>
      </div>
    `;
  }

  _renderBatches(model, locale) {
    if (!model.batches.length) return "";
    const rows = model.batches.slice(0, this._config?.compact ? 3 : 6).map((b) => {
      const volTxt = b.volume !== null ? `${fmtNum(b.volume, 1, locale)} ${model.unit}` : "—";
      const moistTxt = b.moisturePct !== null ? `${fmtNum(b.moisturePct, 0, locale)}%${b.isMeasured ? "" : " ~"}` : "—";
      const seasonTxt =
        b.monthsLeft === 0
          ? this._tr("st_ready")
          : b.monthsLeft !== null
            ? this._tr("months_left", { m: b.monthsLeft })
            : "—";
      const fillPct = b.seasoningPct !== null ? b.seasoningPct : 0;
      const speciesLbl = this._tr(`sp_${b.species}`) !== `sp_${b.species}` ? this._tr(`sp_${b.species}`) : b.species;

      return `
        <div class="batch-card">
          <div class="batch-top">
            <span class="batch-name">${esc(b.name)} · ${esc(speciesLbl)}</span>
            <strong>${esc(volTxt)}</strong>
          </div>
          <div class="batch-bar"><div class="batch-fill ${b.status}" style="width:${fillPct}%"></div></div>
          <div class="batch-meta">
            <span>${b.cutDateStr ? `${this._tr("cut")}: ${esc(b.cutDateStr)}` : "—"}</span>
            <span>${esc(moistTxt)} · ${esc(seasonTxt)}</span>
          </div>
        </div>
      `;
    });

    return `
      <div class="list-box">
        <div class="sec-head"><span>${esc(this._tr("batches"))}</span><strong>${esc(this._tr("target_moisture", { m: model.targetMoisture }))}</strong></div>
        ${rows.join("")}
      </div>
    `;
  }

  _renderActions(model) {
    if (!this._config?.burn_action && !model.activeVolField?.writable) return "";
    return `
      <div class="actions">
        <button class="btn primary" data-act="open-burn">${svgIcon(ICONS.firewood)}${esc(this._tr("log_burn_btn"))}</button>
      </div>
    `;
  }

  _renderBurnDrawer(model, locale) {
    if (!this._burnOpen) return "";
    const amt = this._burnAmt ?? model.stepVol;
    return `
      <div class="burn-box">
        <div class="burn-row">
          <strong>${esc(this._tr("burn_title"))}</strong>
          <div class="qstep">
            <button class="qbtn" data-act="burn-step" data-dir="-1" data-step="${model.stepVol}" aria-label="${esc(this._tr("decrease"))}">−</button>
            <span class="qval">${esc(`${fmtNum(amt, 2, locale)} ${model.unit}`)}</span>
            <button class="qbtn" data-act="burn-step" data-dir="1" data-step="${model.stepVol}" aria-label="${esc(this._tr("increase"))}">+</button>
          </div>
        </div>
        <div class="burn-row">
          <div class="actions">
            <button class="btn sm" data-act="burn-set" data-v="${model.stepVol}">−${model.stepVol} ${esc(model.unit)}</button>
            <button class="btn sm" data-act="burn-set" data-v="${model.stepVol * 2}">−${model.stepVol * 2} ${esc(model.unit)}</button>
          </div>
          <div class="burn-acts">
            <button class="btn sm" data-act="burn-cancel">${esc(this._tr("cancel"))}</button>
            <button class="btn sm primary" data-act="burn-confirm">${svgIcon(ICONS.check)}${esc(this._tr("confirm"))}</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderUndoBar() {
    if (!this._undo) return "";
    return `
      <div class="bar-msg">
        <span>${esc(this._undo.label)}</span>
        <button class="btn sm primary" data-act="undo">${svgIcon(ICONS.undo)}${esc(this._tr("undo", { s: this._undo.left }))}</button>
      </div>
    `;
  }

  _renderFullCard(model, locale, { closeBtn = false } = {}) {
    return `
      <ha-card class="full ${model.status}">
        ${this._renderHeader(model, locale, closeBtn)}
        <div class="body">
          ${this._renderTiles(model, locale)}
          ${this._renderBatches(model, locale)}
          ${this._renderActions(model)}
          ${this._renderBurnDrawer(model, locale)}
          ${this._renderUndoBar()}
        </div>
      </ha-card>
    `;
  }

  _applyHtml(html) {
    rcMorph(this.shadowRoot, `<style>${STYLE}</style>${html}`);
    this._fitPill();
  }

  _render() {
    if (!this._config) return;
    this._maybeFetchHistory();
    const locale = intlLocale(this._hass, this._config);
    const model = computeFirewoodModel(this._hass, this._config, this._history.rowsByEntity);
    this._applyHtml(this._view(model, locale));
  }
}

export class FirewoodCard extends FirewoodBase {
  static getConfigElement() {
    return document.createElement("firewood-card-editor");
  }

  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {});
    const vol = ids.find((id) => /(firewood|bois|wood).*?(stock|volume|stere)/.test(id));
    const moist = ids.find((id) => /(firewood|bois|wood).*?moist|humid/.test(id));
    return {
      name: "Firewood stock",
      ...(vol ? { volume_entity: vol } : { volume: 4.5 }),
      ...(moist ? { moisture_entity: moist } : {}),
      species: "oak",
    };
  }

  _view(model, locale) {
    return this._renderFullCard(model, locale);
  }
}

export class FirewoodMiniCard extends FirewoodBase {
  static getConfigElement() {
    return document.createElement("firewood-mini-card-editor");
  }

  static getStubConfig(hass) {
    return FirewoodCard.getStubConfig(hass);
  }

  _view(model, locale) {
    const pctText = model.readyPct !== null ? `${model.readyPct}%` : "—";
    const badgeText =
      model.readyVolume !== null ? `${fmtNum(model.readyVolume, 1, locale)} ${model.unit}` : model.statusText;
    const subParts = [];
    if (model.bestMoisture !== null) subParts.push(`${fmtNum(model.bestMoisture, 0, locale)}%`);
    if (model.dryingVolume !== null && model.dryingVolume > 0) subParts.push(`${fmtNum(model.dryingVolume, 1, locale)} ${model.unit} ${this._tr("drying_short")}`);

    const canBurn = !!this._config?.burn_action || !!model.activeVolField?.writable;
    const showZoom = this._config?.zoom !== false;
    const ringAttr = model.moreInfoEntity ? ` data-act="more-info" data-entity="${esc(model.moreInfoEntity)}" role="button" tabindex="0"` : "";

    const miniCard = `
      <ha-card class="mini ${model.status}">
        <div class="mini-row">
          <div class="ring-wrap${model.moreInfoEntity ? " clickable" : ""}"${ringAttr}>
            ${ringGaugeSvg(model.readyPct)}
            <span class="ring-pct">${esc(pctText)}</span>
          </div>
          <div class="mini-info">
            <div class="mini-top">
              <span class="mini-name">${esc(model.title)}</span>
              <span class="pill"><span class="dot"></span><span class="ink">${esc(badgeText)}</span></span>
            </div>
            <div class="mini-sub">${esc(subParts.join(" · ") || model.statusText)}</div>
          </div>
          <div class="mini-acts">
            ${canBurn ? `<button class="btn sm primary" data-act="open-burn">−${model.stepVol}</button>` : ""}
            ${showZoom ? `<button class="rbtn" data-act="zoom" data-zoom aria-label="${esc(this._tr("expand"))}">${svgIcon(ICONS.expand)}</button>` : ""}
          </div>
        </div>
        ${this._burnOpen || this._undo ? `<div class="mini-extra">${this._burnOpen ? this._renderBurnDrawer(model, locale) : ""}${this._renderUndoBar()}</div>` : ""}
      </ha-card>
    `;

    if (!this._expanded) return miniCard;
    return `
      <div class="stack">
        ${miniCard}
        <div class="veil" data-act="close"></div>
        <div class="popup">${this._renderFullCard(model, locale, { closeBtn: true })}</div>
      </div>
    `;
  }
}
