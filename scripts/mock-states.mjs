// Deterministic mock states for README screenshots.
export const NOW = Date.UTC(2026, 1, 18, 12, 0, 0);
const st = (state, attrs = {}) => ({ state: String(state), attributes: attrs, last_updated: new Date(NOW).toISOString() });

export const states = {
  "input_number.firewood_oak_2024": st(3.5, { min: 0, max: 10, step: 0.25, unit_of_measurement: "st" }),
  "sensor.firewood_oak_moisture": st(17, { unit_of_measurement: "%" }),
  "input_number.firewood_beech_2025": st(4.0, { min: 0, max: 10, step: 0.25, unit_of_measurement: "st" }),
  "sensor.firewood_beech_moisture": st(26, { unit_of_measurement: "%" }),
  "input_number.firewood_low": st(0.5, { min: 0, max: 10, step: 0.25, unit_of_measurement: "st" }),
  "sensor.firewood_wet_moisture": st(34, { unit_of_measurement: "%" }),
};

export const baseConfig = {
  name: "Firewood stock",
  unit: "st",
  monthly_consumption: 0.8,
  batches: [
    {
      name: "Lot 2024",
      species: "oak",
      cut_date: "2024-01-15",
      initial_volume: 5.0,
      volume_entity: "input_number.firewood_oak_2024",
      moisture_entity: "sensor.firewood_oak_moisture",
    },
    {
      name: "Lot 2025",
      species: "beech",
      cut_date: "2025-03-10",
      volume_entity: "input_number.firewood_beech_2025",
      moisture_entity: "sensor.firewood_beech_moisture",
    },
  ],
};

export const warnConfig = {
  name: "Firewood stock",
  unit: "st",
  low_stock: 1.0,
  batches: [
    {
      name: "Lot 2024",
      species: "oak",
      cut_date: "2024-01-15",
      volume_entity: "input_number.firewood_low",
      moisture_entity: "sensor.firewood_oak_moisture",
    },
    {
      name: "Lot 2026",
      species: "ash",
      cut_date: "2026-01-20",
      volume: 3.0,
      moisture_entity: "sensor.firewood_wet_moisture",
    },
  ],
};

export const history = () => ({});
