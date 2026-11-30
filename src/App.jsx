import React, { useLayoutEffect, useMemo, useRef } from 'react';
import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import Conditions from './components/Conditions';
import DailyForecast from './components/DailyForecast';
import WeatherBackground from './components/WeatherBackground';
import Favorites from './components/Favorites';
import UnitToggle from './components/UnitToggle';
import Skeletons from './components/Skeletons';
import ErrorMessage from './components/ErrorMessage';
import useWeather from './hooks/useWeather';
import useGeolocation from './hooks/useGeolocation';
import useLocalStorage from './hooks/useLocalStorage';
import { getWeatherInfo } from './utils/weatherCodes';
import { THEME_COLOR, fallbackPhase, getSkyState } from './utils/sky';

const DEFAULT = { name: 'Barcelona', admin: 'Cataluña', country: 'España', latitude: 41.3851, longitude: 2.1734 };

const same = (a, b) => a.latitude === b.latitude && a.longitude === b.longitude;

export default function App() {
  const [location, setLocation] = useLocalStorage('wf-location', DEFAULT);
  const [favorites, setFavorites] = useLocalStorage('wf-favorites', []);
  const [unit, setUnit] = useLocalStorage('wf-temperature', 'C');
  const [windUnit, setWindUnit] = useLocalStorage('wf-wind', 'kmh');
  const geo = useGeolocation();
  const { weather, loading, error, retry } = useWeather(location.latitude, location.longitude);

  // Un cambio de ciudad no debe pintar de golpe el cielo equivocado:
  // mientras carga se conserva el último cielo conocido.
  const lastSky = useRef({ phase: fallbackPhase(), sky: 'clear', wet: null, kind: 'clear' });
  const sky = useMemo(() => (weather ? getSkyState(weather) : null), [weather]);
  const info = useMemo(() => (weather ? getWeatherInfo(weather.current.weather_code) : null), [weather]);
  if (sky && info) lastSky.current = { phase: sky.phase, sky: info.sky, wet: info.wet, kind: info.kind };
  const scene = lastSky.current;

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.phase = scene.phase;
    root.dataset.sky = scene.sky;
    document.getElementById('theme-color')?.setAttribute('content', THEME_COLOR[scene.phase]);
  }, [scene.phase, scene.sky]);

  useLayoutEffect(() => {
    if (geo.location) {
      setLocation({ ...geo.location, name: 'Mi ubicación', admin: 'Ubicación actual', country: '' });
    }
  }, [geo.location, setLocation]);

  const isFavorite = favorites.some((place) => same(place, location));
  const toggleFavorite = () =>
    setFavorites((list) => (list.some((p) => same(p, location)) ? list.filter((p) => !same(p, location)) : [...list, location]));
  const removeFavorite = (place) => setFavorites((list) => list.filter((p) => !same(p, place)));

  const status = weather
    ? `Previsión actualizada para ${location.name}`
    : loading
      ? `Cargando la previsión de ${location.name}`
      : '';

  return (
    <>
      <WeatherBackground wet={scene.wet} kind={scene.kind} />
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <div className="app">
        <header className="topbar">
          <a className="brand" href="./" aria-label="WeatherFlow, inicio">
            <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
              <path d="M3 21a11 11 0 0 1 22 0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="14" cy="10" r="3.2" fill="currentColor" />
              <path d="M2 24.5h24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span>weatherflow</span>
          </a>
          <SearchBar onSelect={setLocation} onLocate={geo.getLocation} locating={geo.loading} />
          <UnitToggle unit={unit} windUnit={windUnit} onUnit={setUnit} onWind={setWindUnit} />
        </header>

        <Favorites items={favorites} current={location} onSelect={setLocation} onRemove={removeFavorite} />
        {geo.error && (
          <p className="notice" role="alert">
            {geo.error}
          </p>
        )}

        <main id="contenido" tabIndex={-1}>
          <p className="sr-only" role="status" aria-live="polite">
            {status}
          </p>

          {!weather && error ? (
            <ErrorMessage message={error} onRetry={retry} />
          ) : !weather ? (
            <Skeletons />
          ) : (
            <>
              <CurrentWeather
                weather={weather}
                location={location}
                unit={unit}
                windUnit={windUnit}
                sky={sky}
                isFavorite={isFavorite}
                onFavorite={toggleFavorite}
              />
              <div className="stack">
                <HourlyForecast weather={weather} unit={unit} />
                <Conditions weather={weather} unit={unit} windUnit={windUnit} />
                <DailyForecast weather={weather} unit={unit} windUnit={windUnit} />
              </div>
              {error && (
                <p className="notice" role="alert">
                  {error}{' '}
                  <button type="button" className="link" onClick={retry}>
                    Reintentar
                  </button>
                </p>
              )}
            </>
          )}
        </main>

        <footer className="footer">
          <p>
            Datos de{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
          </p>
        </footer>
      </div>
    </>
  );
}
