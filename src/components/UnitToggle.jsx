import React from 'react';

function Segmented({ label, value, options, onChange }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          className={value === key ? 'is-selected' : ''}
          onClick={() => onChange(key)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function UnitToggle({ unit, windUnit, onUnit, onWind }) {
  return (
    <div className="unit-controls">
      <Segmented
        label="Unidad de temperatura"
        value={unit}
        options={[['C', '°C'], ['F', '°F']]}
        onChange={onUnit}
      />
      <Segmented
        label="Unidad de viento"
        value={windUnit}
        options={[['kmh', 'km/h'], ['mph', 'mph']]}
        onChange={onWind}
      />
    </div>
  );
}
