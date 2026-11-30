import React, { useMemo } from 'react';

// Posiciones deterministas: el cielo no cambia entre renders.
function scatter(count, seed) {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: count }, () => [rand(), rand(), rand(), rand()]);
}

const STARS = scatter(72, 7);
const DROPS = scatter(46, 21);
const FLAKES = scatter(38, 5);

/**
 * El cielo completo: gradiente por fase del día (en CSS), estrellas, nubes,
 * y precipitación solo cuando está lloviendo o nevando.
 */
export default function WeatherBackground({ wet, kind }) {
  const drops = useMemo(() => (kind === 'storm' ? DROPS : DROPS.slice(0, kind === 'drizzle' ? 22 : 34)), [kind]);

  return (
    <div className="sky" aria-hidden="true">
      <div className="sky-glow" />
      <div className="sky-stars">
        {STARS.map(([x, y, size, delay], i) => (
          <i
            key={i}
            style={{
              left: `${x * 100}%`,
              top: `${y * 62}%`,
              width: `${1 + size * 1.6}px`,
              height: `${1 + size * 1.6}px`,
              opacity: 0.35 + delay * 0.65,
            }}
          />
        ))}
      </div>
      <div className="sky-clouds">
        <b style={{ left: '-8%', top: '8%', width: '46%', height: '22%' }} />
        <b style={{ left: '38%', top: '3%', width: '52%', height: '26%' }} />
        <b style={{ left: '62%', top: '24%', width: '48%', height: '20%' }} />
        <b style={{ left: '-12%', top: '38%', width: '56%', height: '24%' }} />
      </div>
      <div className="sky-fog" />
      {wet === 'rain' && (
        <div className={`fall rain${kind === 'drizzle' ? ' light' : ''}`}>
          {drops.map(([x, , d, t], i) => (
            <i
              key={i}
              style={{
                left: `${x * 100}%`,
                animationDelay: `${-d * 1.6}s`,
                animationDuration: `${0.75 + t * 0.55}s`,
              }}
            />
          ))}
        </div>
      )}
      {wet === 'snow' && (
        <div className="fall snow">
          {FLAKES.map(([x, y, d, t], i) => (
            <i
              key={i}
              style={{
                left: `${x * 100}%`,
                width: `${3 + y * 4}px`,
                height: `${3 + y * 4}px`,
                animationDelay: `${-d * 12}s`,
                animationDuration: `${8 + t * 7}s`,
              }}
            />
          ))}
        </div>
      )}
      {kind === 'storm' && <div className="flash" />}
    </div>
  );
}
