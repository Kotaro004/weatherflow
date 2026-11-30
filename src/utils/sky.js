import { getWeatherInfo } from './weatherCodes';
import { time } from './formatters';
import { wind } from './units';

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;
const ms = (value) => new Date(value).getTime();

// Color de la barra del navegador según la fase del día.
export const THEME_COLOR = {
  day: '#1a56ad',
  dawn: '#2a2a63',
  dusk: '#1e2150',
  night: '#070c20',
};

/** Fase aproximada por reloj, para el primer pintado antes de tener datos. */
export function fallbackPhase(date = new Date()) {
  const h = date.getHours();
  if (h >= 8 && h < 18) return 'day';
  if (h >= 6 && h < 8) return 'dawn';
  if (h >= 18 && h < 20) return 'dusk';
  return 'night';
}

/** Índice de la hora actual dentro de weather.hourly. */
export function hourIndex(weather) {
  const stamp = weather.current.time.slice(0, 13);
  const index = weather.hourly.time.findIndex((t) => t.slice(0, 13) === stamp);
  return index < 0 ? 0 : index;
}

/**
 * Dónde está el sol (o la luna) ahora mismo.
 * - phase: day | dawn | dusk | night, para la paleta del cielo.
 * - kind: 'sun' entre amanecer y atardecer; 'moon' el resto.
 * - progress: 0..1 a lo largo del recorrido (sol: amanecer->atardecer,
 *   luna: atardecer->siguiente amanecer).
 */
export function getSkyState(weather) {
  const { current, daily } = weather;
  const now = ms(current.time);
  const rise = ms(daily.sunrise?.[0]);
  const set = ms(daily.sunset?.[0]);

  if (![now, rise, set].every(Number.isFinite)) {
    const isDay = Boolean(current.is_day);
    return { phase: isDay ? 'day' : 'night', kind: isDay ? 'sun' : 'moon', progress: 0.5, start: null, end: null, length: null };
  }

  let phase = 'night';
  if (now >= rise - 30 * MIN && now <= rise + 45 * MIN) phase = 'dawn';
  else if (now >= set - 45 * MIN && now <= set + 30 * MIN) phase = 'dusk';
  else if (now > rise && now < set) phase = 'day';

  let kind;
  let start;
  let end;
  if (now >= rise && now <= set) {
    kind = 'sun';
    start = rise;
    end = set;
  } else if (now > set) {
    kind = 'moon';
    start = set;
    const next = ms(daily.sunrise?.[1]);
    end = Number.isFinite(next) ? next : rise + DAY;
  } else {
    kind = 'moon';
    start = set - DAY; // el atardecer de ayer se aproxima con el de hoy
    end = rise;
  }

  const progress = Math.min(1, Math.max(0, (now - start) / (end - start)));
  return { phase, kind, progress, start, end, length: end - start };
}

/** ¿Es de noche en esa hora concreta? Usa amanecer y atardecer de ese mismo día. */
export function isNightAt(weather, isoTime) {
  const { daily } = weather;
  const i = daily.time.indexOf(isoTime.slice(0, 10));
  if (i < 0) return false;
  const t = ms(isoTime);
  return t < ms(daily.sunrise[i]) || t >= ms(daily.sunset[i]);
}

/** Una o dos frases útiles sobre las próximas 24 horas. */
export function getSummary(weather, windUnit) {
  const { hourly: h, current: c } = weather;
  const first = hourIndex(weather);
  const last = Math.min(h.time.length, first + 24);
  const parts = [];

  const wetNow = (c.precipitation ?? 0) > 0.05;
  if (wetNow) {
    const snow = getWeatherInfo(c.weather_code).wet === 'snow';
    let stop = -1;
    for (let i = first + 1; i < last; i += 1) {
      if ((h.precipitation_probability[i] ?? 0) < 30 && (h.precipitation[i] ?? 0) < 0.1) {
        stop = i;
        break;
      }
    }
    const verb = snow ? 'Nieva' : 'Llueve';
    parts.push(
      stop > 0
        ? `${verb} ahora; debería parar hacia las ${time(h.time[stop])}.`
        : `${verb} ahora y seguirá durante las próximas horas.`,
    );
  } else {
    let start = -1;
    for (let i = first + 1; i < last; i += 1) {
      if ((h.precipitation_probability[i] ?? 0) >= 50) {
        start = i;
        break;
      }
    }
    if (start > 0) {
      const snow = getWeatherInfo(h.weather_code[start]).wet === 'snow';
      parts.push(`Es probable que ${snow ? 'nieve' : 'llueva'} a partir de las ${time(h.time[start])}.`);
    } else {
      parts.push('No se esperan precipitaciones en las próximas 24 horas.');
    }
  }

  let uvFirst = -1;
  let uvLast = -1;
  for (let i = first; i < last; i += 1) {
    if ((h.uv_index[i] ?? 0) >= 6) {
      if (uvFirst < 0) uvFirst = i;
      uvLast = i;
    }
  }
  if (uvFirst >= 0) {
    const until = new Date(ms(h.time[uvLast]) + 60 * MIN);
    const tomorrow = h.time[uvFirst].slice(0, 10) !== c.time.slice(0, 10);
    parts.push(`UV alto ${tomorrow ? 'mañana ' : ''}de ${time(h.time[uvFirst])} a ${time(until)}.`);
  } else if ((c.wind_gusts_10m ?? 0) >= 50) {
    parts.push(`Rachas de hasta ${wind(c.wind_gusts_10m, windUnit)}.`);
  }

  return parts.join(' ');
}
