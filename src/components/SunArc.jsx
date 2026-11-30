import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { duration, time } from '../utils/formatters';

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * El arco del sol (de día) o de la luna (de noche) sobre el horizonte.
 * Es el momento de movimiento de la página: al cargar, el astro viaja desde
 * el horizonte hasta su posición real.
 */
export default function SunArc({ sky }) {
  const id = useId();
  const box = useRef(null);
  const [width, setWidth] = useState(0);
  const [p, setP] = useState(0);
  const shown = useRef(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => setWidth(Math.round(el.getBoundingClientRect().width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const target = sky.progress;
  useEffect(() => {
    if (reduced()) {
      shown.current = target;
      setP(target);
      return undefined;
    }
    const from = shown.current;
    const begin = performance.now();
    const span = 1500;
    let frame;
    const step = (now) => {
      const k = Math.min(1, (now - begin) / span);
      const value = from + (target - from) * easeOut(k);
      shown.current = value;
      setP(value);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const isSun = sky.kind === 'sun';
  const H = width < 560 ? 140 : width < 900 ? 190 : 230;
  const pad = 14;
  const baseY = H - 6;
  const rx = Math.max(10, (width - pad * 2) / 2);
  const ry = baseY - 26;
  const cx = width / 2;
  const x = cx - rx * Math.cos(Math.PI * p);
  const y = baseY - ry * Math.sin(Math.PI * p);
  const arc = `M ${pad} ${baseY} A ${rx} ${ry} 0 0 1 ${width - pad} ${baseY}`;

  const remaining = sky.length ? (1 - sky.progress) * sky.length : null;
  const centerText =
    remaining == null
      ? ''
      : isSun
        ? `Quedan ${duration(remaining)} de luz`
        : `Amanece en ${duration(remaining)}`;

  const startLabel = isSun ? 'Amanecer' : 'Atardecer';
  const endLabel = isSun ? 'Atardecer' : 'Amanecer';

  return (
    <figure className="arc" ref={box}>
      {width > 0 && (
        <svg
          width={width}
          height={H}
          viewBox={`0 0 ${width} ${H}`}
          role="img"
          aria-label={
            isSun
              ? `Posición del sol: ${Math.round(sky.progress * 100)} % del día transcurrido`
              : 'Es de noche'
          }
        >
          <defs>
            <radialGradient id={`${id}-glow`}>
              <stop offset="0" stopColor={isSun ? '#FFD27A' : '#C9D6FF'} stopOpacity={isSun ? 0.55 : 0.32} />
              <stop offset="1" stopColor={isSun ? '#FFD27A' : '#C9D6FF'} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${id}-horizon`} x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset=".12" stopColor="#fff" stopOpacity=".5" />
              <stop offset=".88" stopColor="#fff" stopOpacity=".5" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={`${id}-moon`}>
              <rect x="-20" y="-20" width="40" height="40" fill="#fff" />
              <circle cx="5.5" cy="-4" r="8.6" fill="#000" />
            </mask>
          </defs>

          <path d={arc} pathLength="1" className="arc-ahead" />
          <path d={arc} pathLength="1" className="arc-done" strokeDasharray={`${p} 2`} />
          <line x1="0" x2={width} y1={baseY} y2={baseY} stroke={`url(#${id}-horizon)`} strokeWidth="1.5" />

          <g transform={`translate(${x} ${y})`}>
            <circle r="46" fill={`url(#${id}-glow)`} />
            {isSun ? (
              <circle r="11" fill="#FFD27A" />
            ) : (
              <circle r="12" fill="#E6ECFF" mask={`url(#${id}-moon)`} />
            )}
          </g>
        </svg>
      )}
      <figcaption>
        <span>
          {startLabel} <b>{sky.start ? time(sky.start) : '--:--'}</b>
        </span>
        <span className="arc-center">{centerText}</span>
        <span>
          {endLabel} <b>{sky.end ? time(sky.end) : '--:--'}</b>
        </span>
      </figcaption>
    </figure>
  );
}
