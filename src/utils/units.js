import { number } from './formatters';

const MINUS = '−';
const signed = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));

/** Celsius -> unidad elegida, sin redondear (para geometría de gráficas). */
export const toUnit = (value, unit = 'C') => (unit === 'F' ? (value * 9) / 5 + 32 : value);

export const temperature = (value, unit = 'C') =>
  value == null ? '--' : signed(Math.round(toUnit(value, unit))) + '°';

export const windValue = (value, unit = 'kmh') =>
  value == null ? '--' : Math.round(unit === 'mph' ? value * 0.621371 : value);

export const windUnitLabel = (unit = 'kmh') => (unit === 'mph' ? 'mph' : 'km/h');

export const wind = (value, unit = 'kmh') =>
  value == null ? '--' : `${windValue(value, unit)} ${windUnitLabel(unit)}`;

export const pressure = (value) => (value == null ? '--' : Math.round(value));

/** Visibilidad en km con una cifra decimal si hace falta. */
export function visibilityKm(meters) {
  if (meters == null) return null;
  return meters / 1000;
}

const DIRECTIONS = [
  ['N', 'norte'],
  ['NE', 'noreste'],
  ['E', 'este'],
  ['SE', 'sureste'],
  ['S', 'sur'],
  ['SO', 'suroeste'],
  ['O', 'oeste'],
  ['NO', 'noroeste'],
];

/** Dirección de DONDE viene el viento (convención meteorológica). */
export function compass(degrees) {
  const index = Math.round((((Number(degrees) || 0) % 360) + 360) % 360 / 45) % 8;
  return { short: DIRECTIONS[index][0], long: DIRECTIONS[index][1] };
}

export function uvInfo(value) {
  const v = Number(value) || 0;
  const label = v < 3 ? 'Bajo' : v < 6 ? 'Moderado' : v < 8 ? 'Alto' : v < 11 ? 'Muy alto' : 'Extremo';
  return { label, value: number(v), pct: Math.min(v, 11) / 11 };
}

export function humidityLabel(value) {
  if (value == null) return '';
  if (value < 30) return 'Ambiente seco';
  if (value < 60) return 'Confortable';
  if (value < 80) return 'Húmedo';
  return 'Muy húmedo';
}

export function pressureLabel(value) {
  if (value == null) return '';
  if (value < 1009) return 'Presión baja';
  if (value <= 1022) return 'Presión normal';
  return 'Presión alta';
}

export function visibilityLabel(meters) {
  if (meters == null) return '';
  if (meters >= 10000) return 'Excelente';
  if (meters >= 5000) return 'Buena';
  if (meters >= 1000) return 'Reducida';
  return 'Muy reducida';
}

// Color de la barra de rango según la temperatura real (siempre en °C).
const STOPS = [
  [-10, [112, 160, 255]],
  [0, [112, 172, 255]],
  [8, [86, 196, 214]],
  [15, [126, 208, 152]],
  [21, [244, 205, 96]],
  [28, [246, 160, 78]],
  [36, [238, 100, 78]],
];

export function temperatureColor(celsius) {
  if (celsius <= STOPS[0][0]) return `rgb(${STOPS[0][1].join(',')})`;
  for (let i = 1; i < STOPS.length; i += 1) {
    const [t1, c1] = STOPS[i];
    if (celsius <= t1) {
      const [t0, c0] = STOPS[i - 1];
      const k = (celsius - t0) / (t1 - t0);
      return `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * k)).join(',')})`;
    }
  }
  return `rgb(${STOPS[STOPS.length - 1][1].join(',')})`;
}
