import React from 'react';
import WeatherIcon from './WeatherIcon';
import { getWeatherInfo } from '../utils/weatherCodes';
import { temperature } from '../utils/units';
import { time, weekdayShort } from '../utils/formatters';
import { hourIndex, isNightAt } from '../utils/sky';

const COL = 68;
const CURVE_H = 76;
const PAD = 14;

// Curva suave que pasa por todos los puntos (Catmull-Rom a Bézier).
function smooth(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function HourlyForecast({ weather, unit }) {
  const { hourly: h } = weather;
  const start = hourIndex(weather);
  const indexes = Array.from({ length: Math.min(48, h.time.length - start) }, (_, i) => start + i);
  const temps = indexes.map((i) => h.temperature_2m[i]);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const width = indexes.length * COL;

  const points = temps.map((t, k) => ({
    x: COL / 2 + k * COL,
    y: PAD + (1 - (t - min) / (max - min || 1)) * (CURVE_H - PAD * 2),
  }));
  const line = smooth(points);
  const area = `${line} L ${points[points.length - 1].x} ${CURVE_H} L ${points[0].x} ${CURVE_H} Z`;

  return (
    <section className="panel" aria-labelledby="hourly-title">
      <div className="panel-head">
        <h2 id="hourly-title">Próximas horas</h2>
        <p>
          De {temperature(min, unit)} a {temperature(max, unit)} en 48 horas
        </p>
      </div>

      <div className="hourly" tabIndex={0} role="region" aria-label="Previsión por horas, desplazable">
        <div className="hourly-track" style={{ width }}>
          <svg className="curve" width={width} height={CURVE_H} viewBox={`0 0 ${width} ${CURVE_H}`} aria-hidden="true">
            <defs>
              <linearGradient id="curve-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".28" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill="url(#curve-fill)" />
            <path d={line} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            {points.map((p, k) => (
              <circle key={k} cx={p.x} cy={p.y} r={k === 0 ? 5 : 2.6} fill={k === 0 ? '#fff' : 'rgba(255,255,255,.85)'} />
            ))}
          </svg>

          <ol className="hours">
            {indexes.map((i, k) => {
              const stamp = h.time[i];
              const midnight = stamp.slice(11, 13) === '00';
              const pop = h.precipitation_probability[i] ?? 0;
              const label = getWeatherInfo(h.weather_code[i]).label;
              return (
                <li key={stamp} className={k === 0 ? 'is-now' : midnight ? 'is-midnight' : ''} style={{ width: COL }}>
                  <span className="hour-time">{k === 0 ? 'Ahora' : midnight ? weekdayShort(stamp) : time(stamp)}</span>
                  <WeatherIcon code={h.weather_code[i]} night={isNightAt(weather, stamp)} size={34} label={label} />
                  <b className="hour-temp">{temperature(h.temperature_2m[i], unit)}</b>
                  <span className="hour-pop" aria-label={pop >= 10 ? `Probabilidad de lluvia ${pop} %` : undefined}>
                    {pop >= 10 ? `${pop}%` : ''}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
