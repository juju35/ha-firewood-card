# Changelog

## 1.1.2 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

## 1.1.1 - 2027-01-01

### Fixes
- **Header icon**: the card now shows a Material Design icon, as on the other cards.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.1.0 - 2026-12-19

### Features

- Illustrated header moved outdoors: sky, rolling hills, pine treeline and drifting clouds behind the woodshed, a distant cottage whose chimney smokes once wood is ready to burn, stars in the dark theme and an earth ground bar.
- Header animations loop seamlessly over 4 s (negative delays, periods dividing 4 s); README GIFs now cover the full loop.

## 1.0.1 - 2026-12-17

### Fixes

- Replace the README header icon with the official tinted MDI badge (`mdi:campfire`) matching the card family.
- Document all animated woodshed drying states under **Screenshots -> Animations** in `README.md`.

## 1.0.0 - 2026-12-17

### Features

- First release: the **Firewood Card** (`custom:firewood-card`) and **Firewood Mini Card** (`custom:firewood-mini-card`)
- Illustrated 90 px woodshed header with stacked log ends colored by seasoning status, moisture drying animation and day/night theme adaptation
- Batch-by-batch tracking: cut date, wood species seasoning duration (oak, beech, ash, hornbeam, birch, pine, mixed), measured or estimated moisture percentage and ready-to-burn status
- Ready-to-burn vs drying stock breakdown, season autonomy estimate (including 30-day Home Assistant history burn-rate support) and one-tap **Log burn** drawer (`input_number` or custom script) with 5-second **Undo**
- Visual editor for both cards, compact mode, 22 languages, zero external runtime dependencies
