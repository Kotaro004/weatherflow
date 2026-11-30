import React, { useId } from 'react';
import { getWeatherInfo } from '../utils/weatherCodes';

const CLOUD = 'M19 49h26a11.5 11.5 0 0 0 1.9-22.8A15.5 15.5 0 0 0 17 29.4 10 10 0 0 0 19 49Z';

function Sun({ x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="32" cy="32" r="11" fill="#FFD27A" />
      <g stroke="#FFD27A" strokeWidth="3.4" strokeLinecap="round">
        <path d="M32 10v5M32 49v5M10 32h5M49 32h5M16.5 16.5l3.5 3.5M44 44l3.5 3.5M47.5 16.5 44 20M20 44l-3.5 3.5" />
      </g>
    </g>
  );
}

function Moon({ id, x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <mask id={id}>
        <rect width="64" height="64" fill="#fff" />
        <circle cx="40" cy="25" r="14" fill="#000" />
      </mask>
      <circle cx="30" cy="33" r="17" fill="#E6ECFF" mask={`url(#${id})`} />
    </g>
  );
}

function Cloud({ fill = '#FFFFFF', opacity = 1, x = 0, y = 0, scale = 1 }) {
  return (
    <path
      d={CLOUD}
      fill={fill}
      opacity={opacity}
      transform={`translate(${x} ${y}) scale(${scale})`}
    />
  );
}

/**
 * Icono del tiempo. `night` cambia el sol por la luna.
 * Sin `label` el icono es decorativo y se oculta a los lectores de pantalla.
 */
export default function WeatherIcon({ code = 0, night = false, size = 48, label, className = '' }) {
  const id = useId();
  const { kind } = getWeatherInfo(code);
  const body = night ? <Moon id={id} /> : <Sun />;
  let art;

  switch (kind) {
    case 'clear':
      art = body;
      break;
    case 'partly':
      art = (
        <>
          {night ? <Moon id={id} x={-6} y={-8} scale={0.78} /> : <Sun x={-7} y={-9} scale={0.78} />}
          <Cloud />
        </>
      );
      break;
    case 'overcast':
      art = (
        <>
          <Cloud fill="#B8C5DA" x={9} y={-9} scale={0.78} />
          <Cloud />
        </>
      );
      break;
    case 'fog':
      art = (
        <>
          <Cloud y={-6} />
          <g stroke="#E3EAF6" strokeWidth="3.4" strokeLinecap="round">
            <path d="M14 52h30M22 58h30" />
          </g>
        </>
      );
      break;
    case 'drizzle':
      art = (
        <>
          <Cloud fill="#E3EAF6" y={-6} />
          <g stroke="#8CCBFF" strokeWidth="3.4" strokeLinecap="round">
            <path d="M24 54v.1M34 57v.1M44 54v.1M29 49v.1M39 49v.1" />
          </g>
        </>
      );
      break;
    case 'rain':
      art = (
        <>
          <Cloud fill="#D3DCEB" y={-6} />
          <g stroke="#7CC4FF" strokeWidth="3.4" strokeLinecap="round">
            <path d="m24 51-2.5 8M34 51l-2.5 8M44 51l-2.5 8" />
          </g>
        </>
      );
      break;
    case 'sleet':
      art = (
        <>
          <Cloud fill="#D3DCEB" y={-6} />
          <g stroke="#7CC4FF" strokeWidth="3.4" strokeLinecap="round">
            <path d="m24 51-2.5 8M44 51l-2.5 8" />
          </g>
          <g stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round">
            <path d="M34 53v.1M34 59v.1" />
          </g>
        </>
      );
      break;
    case 'snow':
      art = (
        <>
          <Cloud fill="#D3DCEB" y={-6} />
          <g stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round">
            <path d="M23 53v.1M33 57v.1M43 53v.1M28 59v.1M38 49v.1M18 49v.1" />
          </g>
        </>
      );
      break;
    case 'storm':
      art = (
        <>
          <Cloud fill="#9AA8C0" y={-8} />
          <path d="m35 40-9 13h7l-3 10 12-15h-8l3-8Z" fill="#FFD36F" />
        </>
      );
      break;
    default:
      art = <Cloud />;
  }

  return (
    <svg
      className={`weather-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {art}
    </svg>
  );
}
