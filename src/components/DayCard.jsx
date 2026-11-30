import React, { useId, useState } from 'react';
import WeatherIcon from './WeatherIcon';
import { getWeatherInfo } from '../utils/weatherCodes';
import { temperature, temperatureColor, wind, uvInfo } from '../utils/units';
import { dayDate, dayName, number, time } from '../utils/formatters';

/** Una fila de la semana. Se abre para ver el detalle del día. */
export default function DayCard({ weather, index, unit, windUnit, range }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const d = weather.daily;
  const lo = d.temperature_2m_min[index];
  const hi = d.temperature_2m_max[index];
  const span = range.max - range.min || 1;
  const left = ((lo - range.min) / span) * 100;
  const size = Math.max(((hi - lo) / span) * 100, 6);
  const rain = d.precipitation_probability_max[index] ?? 0;
  const label = getWeatherInfo(d.weather_code[index]).label;
  const nowPct = index === 0 ? ((weather.current.temperature_2m - range.min) / span) * 100 : null;
  const name = dayName(d.time[index], index);

  return (
    <li className={`day${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="day-row"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="day-name">
          <b>{name}</b>
          <small>{dayDate(d.time[index])}</small>
        </span>
        <WeatherIcon code={d.weather_code[index]} size={34} label={label} />
        <span className="day-rain" aria-label={rain >= 10 ? `Probabilidad de lluvia ${rain} %` : undefined}>
          {rain >= 10 ? `${rain}%` : ''}
        </span>
        <span className="day-min">{temperature(lo, unit)}</span>
        <span className="range" aria-hidden="true">
          <i
            style={{
              left: `${left}%`,
              width: `${Math.min(size, 100 - left)}%`,
              background: `linear-gradient(90deg, ${temperatureColor(lo)}, ${temperatureColor(hi)})`,
            }}
          />
          {nowPct != null && <u style={{ left: `${Math.min(100, Math.max(0, nowPct))}%` }} />}
        </span>
        <span className="day-max">{temperature(hi, unit)}</span>
        <svg className="chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="day-detail" id={panel} aria-hidden={!open}>
        <dl>
          <div>
            <dt>Viento máximo</dt>
            <dd>{wind(d.wind_speed_10m_max[index], windUnit)}</dd>
          </div>
          <div>
            <dt>Índice UV máximo</dt>
            <dd>{uvInfo(d.uv_index_max[index]).value}</dd>
          </div>
          <div>
            <dt>Lluvia acumulada</dt>
            <dd>{number(d.precipitation_sum[index] ?? 0)} mm</dd>
          </div>
          <div>
            <dt>Sol</dt>
            <dd>
              {time(d.sunrise[index])} a {time(d.sunset[index])}
            </dd>
          </div>
        </dl>
      </div>
    </li>
  );
}
