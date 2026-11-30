import React from 'react';
import SunArc from './SunArc';
import WeatherIcon from './WeatherIcon';
import { getWeatherInfo } from '../utils/weatherCodes';
import { temperature } from '../utils/units';
import { time } from '../utils/formatters';
import { getSummary } from '../utils/sky';

export default function CurrentWeather({ weather, location, unit, windUnit, sky, isFavorite, onFavorite }) {
  const { current: c, daily: d } = weather;
  const info = getWeatherInfo(c.weather_code);
  const night = sky.kind === 'moon';
  const region = [location.admin, location.country].filter(Boolean).join(', ');
  const degrees = temperature(c.temperature_2m, unit);

  return (
    <section className="hero" aria-labelledby="place">
      <div className="hero-head">
        <div>
          <h1 id="place">{location.name}</h1>
          <p className="hero-meta">
            {region && <span>{region}</span>}
            <span>Hora local {time(c.time)}</span>
          </p>
        </div>
        <button
          type="button"
          className="save"
          aria-pressed={isFavorite}
          onClick={onFavorite}
        >
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
            <path
              d="m10 2.6 2.3 4.8 5.2.7-3.8 3.7.9 5.2L10 14.4l-4.6 2.6.9-5.2-3.8-3.7 5.2-.7L10 2.6Z"
              fill={isFavorite ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          {isFavorite ? 'Guardado' : 'Guardar lugar'}
        </button>
      </div>

      <div className="hero-main">
        <p className="temp" aria-label={`Temperatura actual: ${degrees}`}>
          <span className="temp-num" aria-hidden="true">{degrees.replace('°', '')}</span>
          <span className="temp-deg" aria-hidden="true">°</span>
        </p>
        <div className="hero-text">
          <p className="condition">
            <WeatherIcon code={c.weather_code} night={night} size={44} />
            <span>{info.label}</span>
          </p>
          <p className="hilo">
            Máxima {temperature(d.temperature_2m_max[0], unit)}, mínima {temperature(d.temperature_2m_min[0], unit)}.
            Sensación de {temperature(c.apparent_temperature, unit)}.
          </p>
          <p className="summary">{getSummary(weather, windUnit)}</p>
        </div>
      </div>

      <SunArc sky={sky} />
    </section>
  );
}
