# ha-firewood-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-firewood-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-firewood-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-firewood-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-firewood-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-firewood-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-firewood-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-firewood-card)](https://github.com/juju35/ha-firewood-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-firewood-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/images/icon.svg" alt="Firewood Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-firewood-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Illustrated Lovelace cards for Home Assistant **firewood management**: track wood piles batch by batch with cut date, wood species seasoning duration, measured or estimated moisture percentage, remaining drying time, ready-to-burn vs drying stock breakdown, and one-tap burn logging.

The cards work both with moisture sensors and `input_number` helpers **and standalone** — give them only a `cut_date`, `species` and `volume` (or `volume_entity`), and they estimate moisture curve, seasoning progress, ready-to-burn volume and season autonomy from Home Assistant history automatically.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-firewood-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Firewood](#firewood) | `custom:firewood-card` | Illustrated woodshed header, ready-to-burn vs drying stock, lowest moisture, season autonomy, per-batch seasoning progress and burn logging drawer. |
| [Firewood mini](#firewood-mini) | `custom:firewood-mini-card` | Two lines with a circular ready-stock ring, moisture level, quick `-step` burn button and zoom to the full card. |

| Firewood Card | Firewood Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card.png" alt="firewood card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card.png" alt="firewood mini card" width="380"><br><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card-zoom.png" alt="firewood mini card expanded" width="400"> |

## Features

- Two cards: **Firewood** (`custom:firewood-card`) and **Firewood mini** (`custom:firewood-mini-card`), the mini card opening the full card in place
- **Illustrated 90 px header**: a two-bay woodshed whose stacked log ends are colored by seasoning readiness (warm seasoned brown, amber drying, green fresh cut) with subtle drying moisture animation; follows Home Assistant's light and dark themes (`illustration_theme` forces day or night)
- **Batch-by-batch seasoning**: track one or more `batches` with `cut_date`, `species` (`oak`, `beech`, `hornbeam`, `ash`, `birch`, `pine`, `mixed`), measured `moisture_entity` (or exponential seasoning estimate) and remaining months until dry
- **Ready vs drying breakdown**: highlights ready-to-burn volume (`moisture ≤ target_moisture`, `20 %` by default), drying stock, lowest batch moisture and season autonomy
- **One-tap burn logging**: opens an inline step selector (`−0.25`, `−0.5`, `- / +`) and updates your writable `input_number` volume (with a 5-second **Undo** bar) or invokes a custom `burn_action` script/button
- Visual editor for both cards, compact mode (`compact: true` or `firewood-mini-card`), light and dark themes, 22 languages (see [Translations](#translations)), single bundle with no external dependency

## Supported integrations

The cards work with standard Home Assistant entities and helpers:

| Integration | What the cards use |
|---|---|
| [Input number](https://www.home-assistant.io/integrations/input_number/) (built in) | Remaining stack volume (`volume_entity`), updated directly by **Log wood burned** and the 5-second undo bar when `burn_action` is omitted |
| [Sensor](https://www.home-assistant.io/integrations/sensor/) / [Input datetime](https://www.home-assistant.io/integrations/input_datetime/) (built in) | Wood moisture probes (`moisture_entity`), volume sensors and dynamic `cut_date_entity` helpers |
| [Script](https://www.home-assistant.io/integrations/script/) / [Input button](https://www.home-assistant.io/integrations/input_button/) (built in) | Optional `burn_action` called when logging wood used (scripts receive `{ amount }`) |
| [History](https://www.home-assistant.io/integrations/history/) / [Recorder](https://www.home-assistant.io/integrations/recorder/) (built in) | 30-day volume decreases (`history/history_during_period`) to derive monthly burn rate and season autonomy automatically when `monthly_consumption` is omitted |

## Prerequisites

Home Assistant 2024.8 or later, at least one firewood stack (`batches` or top-level `volume_entity` / `cut_date`), and the built-in [Recorder](https://www.home-assistant.io/integrations/recorder/) / [History](https://www.home-assistant.io/integrations/history/) integration for autonomous burn-rate estimation.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-firewood-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-firewood-card` — Type: **Dashboard**
3. Open **Firewood Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers `/local/community/ha-firewood-card/firewood-card.js` for you.

### Manual

1. Download `firewood-card.js` and the `firewood-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-firewood-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/firewood-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Single-stack options are available in the visual editor; multi-batch `batches` arrays are configured in YAML. The mini card exposes the same options because its zoom view opens the full card.

```yaml
# Minimal (single pile)
type: custom:firewood-card
name: Firewood stock
volume_entity: input_number.firewood_oak_2024
cut_date: "2024-01-15"
species: oak
```

```yaml
# Full example (multiple batches by cut date & measured moisture)
type: custom:firewood-card
name: Firewood stock
unit: st
target_moisture: 20
monthly_consumption: 0.8
batches:
  - name: Lot 2024
    species: oak
    cut_date: "2024-01-15"
    volume_entity: input_number.firewood_oak_2024
    moisture_entity: sensor.firewood_oak_moisture
  - name: Lot 2025
    species: beech
    cut_date: "2025-03-10"
    volume_entity: input_number.firewood_beech_2025
    moisture_entity: sensor.firewood_beech_moisture
```

### Firewood

| Option | Default | Description |
|---|---|---|
| `name` | `"Firewood stock"` | Both: card title |
| `batches` | Single pile from top-level options | Both, YAML only: list of batches (`name`, `species`, `cut_date`, `cut_date_entity`, `volume`, `volume_entity`, `moisture`, `moisture_entity`, `seasoning_months`) |
| `volume_entity` | — | Both: `input_number` or `sensor` for single-pile stock volume |
| `moisture_entity` | — | Both: wood moisture `sensor` (%) for single-pile mode |
| `cut_date` | — | Both: `YYYY-MM-DD` cut date for single-pile seasoning estimation |
| `species` | `oak` | Both: `oak` (24 mo), `beech` (18 mo), `hornbeam` (18 mo), `ash` (15 mo), `birch` (12 mo), `pine` (12 mo), `mixed` (18 mo) |
| `unit` | `"st"` | Both: volume unit label (`st`, `m³`, `cord`) |
| `target_moisture` | `20` | Both: moisture percentage at or below which wood counts as ready to burn |
| `low_stock` | `1` | Both: ready-to-burn threshold below which the card warns |
| `monthly_consumption` | Auto from history | Both: optional monthly burn rate override |
| `step_volume` | `0.25` | Both: increment/preset step for **Log wood burned** |
| `burn_action` | Update `input_number` directly | Both: optional script or button invoked when logging burned wood |
| `icon` | Fire | Both: custom MDI icon (e.g. `mdi:pine-tree`) |
| `animations` | `true` | Both: animate drying vapor wisps when drying batches exist. `false` stops everything that moves in this card, its transitions too |
| `compact` | `false` | Full card: cap displayed batches to 3 |
| `illustration_theme` | `auto` | Both: `auto` (follow Home Assistant's theme), `day` or `night` |
| `language` | Home Assistant's | Both: override the card language (22 languages) |

### Firewood mini

`custom:firewood-mini-card` accepts all options above plus:

| Option | Default | Description |
|---|---|---|
| `zoom` | `true` | Show the expand button in the top right to open the full card in place |

## Screenshots

### Animations

| State | Light | Dark |
|---|---|---|
| Active seasoning — cross-ventilation breeze, swinging tag, sparkles, rising drying vapor, drifting clouds and a smoking cottage chimney | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/drying.gif" alt="drying animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/drying-dark.gif" alt="drying animation, dark" width="400"> |

### Firewood

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card.png" alt="firewood card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-dark.png" alt="firewood card, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-warn.png" alt="firewood card low dry stock" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-warn-dark.png" alt="firewood card low dry stock, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-narrow.png" alt="narrow card" width="240"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-narrow-dark.png" alt="narrow card, dark" width="240"> |

### Firewood mini

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card.png" alt="mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card-dark.png" alt="mini card, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card-zoom.png" alt="mini card expanded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card expanded, dark" width="400"> |

## How it works

- **Moisture & seasoning**: when `moisture_entity` (or `moisture`) is set, a batch is marked **Ready to burn** as soon as moisture ≤ `target_moisture` (`20 %`). Otherwise, an exponential drying curve (`15 + 30 * exp(-1.79 * age / targetMonths)`) estimates moisture and remaining seasoning months from `cut_date` and `species`.
- **Season autonomy**: divides `readyVolume` by `monthly_consumption`, or derives monthly consumption from 30-day downward changes on `volume_entity` (`history/history_during_period`, cached 5 minutes).
- **Burn logging & undo**: confirming the drawer either invokes `burn_action` or subtracts the amount from the active writable `input_number` volume and opens a 5-second **Undo** bar.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/firewood-card.js (+ one translation file per language)
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node --test)
npm run screenshots  # renders the cards (and GIF animations, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs it from. The screenshots are rendered by the **Screenshots** workflow on pull requests and committed to the pull request's branch as `juju35-screenshots[bot]`: do not edit or commit them by hand.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`, with `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-firewood-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `firewood-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings: the full locale when translated (`sr-Latn`), otherwise its base language (`fr-FR` → `fr`, `pt-BR` → `pt`, European Portuguese), otherwise English. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European; also used for `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

To force a specific language:

```yaml
type: custom:firewood-card
volume_entity: input_number.firewood_oak_2024
language: fr
```

Contributions for additional languages are welcome!

## Credits

Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/).

## License

[MIT](https://github.com/juju35/ha-firewood-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
