import React from 'react';
import {
  compass,
  humidityLabel,
  pressureLabel,
  pressure,
  temperature,
  uvInfo,
  visibilityKm,
  visibilityLabel,
  windUnitLabel,
  windValue,
  wind,
} from '../utils/units';
import { number } from '../utils/formatters';
import { hourIndex } from '../utils/sky';

// Punto de rocío (fórmula de Magnus).
function dewPoint(t, rh) {
  const a = 17.62;
  const b = 243.12;
  const g = Math.log(Math.max(rh, 1) / 100) + (a * t) / (b + t);
  return (b * g) / (a - g);
}

function Cell({ title, className = '', children }) {
  return (
    <div className={`cell ${className}`.trim()}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function Compass({ degrees }) {
  // El viento "del norte" sopla hacia el sur: la flecha apunta hacia donde va.
  const rotation = (Number(degrees) || 0) + 180;
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg className="compass" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" />
      {ticks.map((deg) => (
        <line
          key={deg}
          x1="60"
          x2="60"
          y1="6"
          y2={deg % 90 === 0 ? 14 : 10}
          stroke="rgba(255,255,255,.5)"
          strokeWidth={deg % 90 === 0 ? 1.8 : 1}
          transform={`rotate(${deg} 60 60)`}
        />
      ))}
      <g fill="rgba(255,255,255,.86)" fontSize="11" fontWeight="600" textAnchor="middle">
        <text x="60" y="30">N</text>
        <text x="94" y="64">E</text>
        <text x="60" y="98">S</text>
        <text x="26" y="64">O</text>
      </g>
      <g transform={`rotate(${rotation} 60 60)`}>
        <path d="M60 36v48M49 47l11-11 11 11" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export default function Conditions({ weather, unit, windUnit }) {
  const { current: c, daily: d, hourly: h } = weather;
  const i = hourIndex(weather);
  const dir = compass(c.wind_direction_10m);
  const uv = uvInfo(h.uv_index[i]);
  const uvMax = uvInfo(d.uv_index_max[0]);
  const km = visibilityKm(h.visibility[i]);
  const dew = dewPoint(c.temperature_2m, c.relative_humidity_2m);
  const rain = d.precipitation_sum[0] ?? 0;
  const cloud = c.cloud_cover;

  return (
    <section className="panel" aria-labelledby="cond-title">
      <div className="panel-head">
        <h2 id="cond-title">Condiciones ahora</h2>
      </div>

      <div className="cells">
        <Cell title="Viento" className="cell-wind">
          <div className="wind-body">
            <Compass degrees={c.wind_direction_10m} />
            <div>
              <p className="value">
                {windValue(c.wind_speed_10m, windUnit)}
                <small>{windUnitLabel(windUnit)}</small>
              </p>
              <p className="note">Viento del {dir.long}.</p>
              <p className="note">Rachas de hasta {wind(c.wind_gusts_10m, windUnit)}.</p>
            </div>
          </div>
        </Cell>

        <Cell title="Índice UV">
          <p className="value">{uv.value}</p>
          <div className="uv-bar" role="img" aria-label={`Índice UV ${uv.value}, nivel ${uv.label.toLowerCase()}`}>
            <i style={{ left: `${uv.pct * 100}%` }} />
          </div>
          <p className="note">{uv.label}. Hoy llegará a {uvMax.value}.</p>
        </Cell>

        <Cell title="Humedad">
          <p className="value">
            {c.relative_humidity_2m}
            <small>%</small>
          </p>
          <p className="note">
            {humidityLabel(c.relative_humidity_2m)}. Punto de rocío {temperature(dew, unit)}.
          </p>
        </Cell>

        <Cell title="Lluvia hoy">
          <p className="value">
            {number(rain)}
            <small>mm</small>
          </p>
          <p className="note">
            {rain > 0 || (d.precipitation_probability_max[0] ?? 0) >= 30
              ? `Probabilidad máxima del ${d.precipitation_probability_max[0] ?? 0} %.`
              : 'Sin lluvia prevista.'}
          </p>
        </Cell>

        <Cell title="Presión">
          <p className="value">
            {pressure(c.pressure_msl)}
            <small>hPa</small>
          </p>
          <p className="note">{pressureLabel(c.pressure_msl)}.</p>
        </Cell>

        <Cell title="Visibilidad">
          <p className="value">
            {km == null ? '--' : number(km > 30 ? 30 : km)}
            <small>km</small>
          </p>
          <p className="note">{visibilityLabel(h.visibility[i])}.</p>
        </Cell>

        <Cell title="Nubosidad">
          <p className="value">
            {cloud ?? '--'}
            <small>%</small>
          </p>
          <p className="note">
            {cloud == null ? '' : cloud < 20 ? 'Cielo despejado.' : cloud < 60 ? 'Algunas nubes.' : cloud < 90 ? 'Muy nuboso.' : 'Cielo cubierto.'}
          </p>
        </Cell>
      </div>
    </section>
  );
}
