import { useCallback, useEffect, useState } from 'react';

const API = 'https://api.open-meteo.com/v1/forecast';

const CURRENT = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'weather_code',
  'cloud_cover',
  'pressure_msl',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
].join(',');

const HOURLY = [
  'temperature_2m',
  'precipitation_probability',
  'precipitation',
  'weather_code',
  'uv_index',
  'visibility',
].join(',');

const DAILY = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'sunrise',
  'sunset',
  'uv_index_max',
  'precipitation_sum',
  'precipitation_probability_max',
  'wind_speed_10m_max',
].join(',');

/**
 * Carga la previsión de Open-Meteo. Solo devuelve datos que pertenecen al
 * lugar pedido: al cambiar de ciudad no se mezclan datos viejos con el
 * nombre nuevo.
 */
export default function useWeather(latitude, longitude) {
  const key = `${latitude},${longitude}`;
  const [state, setState] = useState({ weather: null, key: '', loading: true, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (latitude == null || longitude == null) return undefined;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));

    const params = new URLSearchParams({
      latitude,
      longitude,
      current: CURRENT,
      hourly: HOURLY,
      daily: DAILY,
      timezone: 'auto',
      forecast_days: '7',
      forecast_hours: '48',
      temperature_unit: 'celsius',
      wind_speed_unit: 'kmh',
    });

    (async () => {
      try {
        const response = await fetch(`${API}?${params}`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(
            response.status === 429
              ? 'Se han hecho demasiadas consultas. Espera un momento y vuelve a intentarlo.'
              : 'El servicio meteorológico no ha respondido. Inténtalo de nuevo en unos minutos.',
          );
        }
        const data = await response.json();
        if (!data.current || !data.hourly || !data.daily) {
          throw new Error('La respuesta del servicio meteorológico está incompleta.');
        }
        setState({ weather: data, key, loading: false, error: '' });
      } catch (e) {
        if (e.name === 'AbortError') return;
        setState((s) => ({
          ...s,
          loading: false,
          error:
            e instanceof TypeError
              ? 'No hay conexión. Comprueba tu Internet y vuelve a intentarlo.'
              : e.message || 'Ha ocurrido un error inesperado.',
        }));
      }
    })();

    return () => controller.abort();
  }, [latitude, longitude, key, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return {
    weather: state.key === key ? state.weather : null,
    loading: state.loading,
    error: state.error,
    retry,
  };
}
