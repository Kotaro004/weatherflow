const make = (options) => new Intl.DateTimeFormat('es-ES', options);

const clock = make({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const weekdayLong = make({ weekday: 'long' });
const dayMonth = make({ day: 'numeric', month: 'short' });
const numberFmt = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

const toDate = (value) => (value instanceof Date ? value : new Date(value));

export const capitalize = (text) => (text ? text[0].toUpperCase() + text.slice(1) : text);

/** "07:50". Acepta una fecha ISO sin zona (hora local del lugar) o un Date. */
export function time(value) {
  if (!value) return '--:--';
  const date = toDate(value);
  return Number.isNaN(date.getTime()) ? '--:--' : clock.format(date);
}

/** Nombre del día para las filas de la previsión: Hoy, Mañana, Miércoles… */
export function dayName(isoDate, index) {
  if (index === 0) return 'Hoy';
  if (index === 1) return 'Mañana';
  return capitalize(weekdayLong.format(new Date(isoDate + 'T12:00:00')));
}

/** "2 dic" */
export function dayDate(isoDate) {
  return dayMonth.format(new Date(isoDate + 'T12:00:00'));
}

/** Día de la semana en minúsculas, para etiquetas dentro de frases. */
export function weekday(isoDate) {
  return weekdayLong.format(new Date(isoDate.slice(0, 10) + 'T12:00:00'));
}

export const number = (value, digits = 1) =>
  value == null || Number.isNaN(value)
    ? '--'
    : digits === 1
      ? numberFmt.format(value)
      : new Intl.NumberFormat('es-ES', { maximumFractionDigits: digits }).format(value);

/** 34260000 ms -> "9 h 31 min" */
export function duration(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '--';
  const total = Math.round(ms / 60000);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

const weekdayShortFmt = make({ weekday: 'short' });

/** "mié" para marcar el cambio de día en la cinta horaria. */
export const weekdayShort = (isoDateTime) =>
  weekdayShortFmt.format(new Date(isoDateTime.slice(0, 10) + 'T12:00:00')).replace('.', '');
