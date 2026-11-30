import React from 'react';
import DayCard from './DayCard';

export default function DailyForecast({ weather, unit, windUnit }) {
  const d = weather.daily;
  const range = { min: Math.min(...d.temperature_2m_min), max: Math.max(...d.temperature_2m_max) };

  return (
    <section className="panel" aria-labelledby="week-title">
      <div className="panel-head">
        <h2 id="week-title">Próximos 7 días</h2>
        <p>Toca un día para ver el detalle</p>
      </div>
      <ul className="week">
        {d.time.map((day, index) => (
          <DayCard key={day} weather={weather} index={index} unit={unit} windUnit={windUnit} range={range} />
        ))}
      </ul>
    </section>
  );
}
