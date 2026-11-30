# WeatherFlow

El tiempo con un cielo que cambia como el de verdad. React 19, Vite, Tailwind CSS 4 y datos de Open-Meteo, sin claves API.

## Qué hace

- El fondo es el cielo del lugar: amanecer, día, atardecer o noche según la hora local real, y se apaga o se llena de nubes, lluvia, nieve, niebla o tormenta según el tiempo.
- Un arco muestra dónde está el sol (o la luna) y cuánta luz queda.
- Un resumen en lenguaje natural de las próximas 24 horas.
- Cinta de 48 horas con curva de temperatura, condiciones actuales y 7 días con rango de temperaturas.
- Búsqueda de ciudades con teclado, ubicación actual, lugares guardados y unidades °C/°F y km/h/mph.

## Desarrollo

```bash
npm install
npm run dev
```

## Producción

```bash
npm run build
npm run preview
```

## Estructura

- `src/utils/sky.js`: fase del día, posición del astro y resumen de la previsión.
- `src/index.css`: paletas de cielo (`data-phase` y `data-sky` en `<html>`) y todo el sistema de estilos.
- `src/components/`: hero, arco solar, cinta horaria, condiciones y semana.

Los datos meteorológicos y la geocodificación proceden de [Open-Meteo](https://open-meteo.com/).
