# ha-firewood-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-firewood-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-firewood-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-firewood-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-firewood-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-firewood-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-firewood-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-firewood-card)](https://github.com/juju35/ha-firewood-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-firewood-card/blob/main/LICENSE)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/images/icon.svg" alt="Firewood Card" width="120"></p>

Illustrated Lovelace cards for Home Assistant **firewood stock**: track wood piles batch by batch with cut date, species seasoning targets, measured or estimated moisture, remaining drying time, ready-to-burn volume, and one-tap burn logging.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-firewood-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Firewood](#firewood) | `custom:firewood-card` | Illustrated woodshed header, ready-to-burn vs drying stock, moisture, season autonomy, per-batch seasoning progress and burn logging drawer. |
| [Firewood mini](#firewood-mini) | `custom:firewood-mini-card` | Compact ready-to-burn ring gauge, moisture, quick burn button and zoom to the full card. |

| Firewood Card | Firewood Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card.png" alt="firewood card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card.png" alt="firewood mini card" width="380"><br><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card-zoom.png" alt="firewood mini card expanded" width="400"> |

## Features

- Two cards: **Firewood** (`custom:firewood-card`) and **Firewood mini** (`custom:firewood-mini-card`) with in-place zoom
- **Batch-by-batch seasoning**: track multiple wood stacks by `cut_date`, `species` (`oak`, `beech`, `hornbeam`, `ash`, `birch`, `pine`, `mixed`), measured `moisture_entity` (or estimated moisture curve), and remaining seasoning months
- **Ready vs drying breakdown**: highlights ready-to-burn volume (`moisture ≤ target_moisture`) alongside still-drying stacks and season autonomy
- **One-tap burn logging**: inline drawer deducts burned volume from a writable `input_number` (or calls `burn_action`) with a 5-second **Undo** bar
- **Illustrated 90 px header**: woodshed log stacks colored by readiness with drying vapor animation, adapting to day and night themes
- **Visual editor**, compact mode, 22 languages, zero external dependencies

## Configuration

```yaml
type: custom:firewood-card
name: Firewood stock
unit: st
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

## Screenshots

| Low dry stock (light / dark) | Narrow | Dark card & mini | Drying animation |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-warn.png" alt="card warn" width="300"><br><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-warn-dark.png" alt="card warn dark" width="300"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-narrow.png" alt="card narrow" width="220"><br><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-narrow-dark.png" alt="card narrow dark" width="220"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/card-dark.png" alt="card dark" width="340"><br><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card-dark.png" alt="mini card dark" width="340"><br><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card zoom dark" width="340"> | <img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/drying.gif" alt="drying animation" width="340"><br><img src="https://raw.githubusercontent.com/juju35/ha-firewood-card/main/screenshots/drying-dark.gif" alt="drying animation dark" width="340"> |

<!-- ha-marketplace:exclude-start -->
## Installation

1. Open **Settings → Marketplace → Add from link**
2. Add `https://github.com/juju35/ha-firewood-card` — Type: **Dashboard**
3. Open **Firewood Card** and click **Install**
<!-- ha-marketplace:exclude-end -->

## License

MIT — see [LICENSE](LICENSE).
