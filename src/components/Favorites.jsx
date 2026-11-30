import React from 'react';

const same = (a, b) => a.latitude === b.latitude && a.longitude === b.longitude;

export default function Favorites({ items, current, onSelect, onRemove }) {
  if (!items.length) return null;
  return (
    <ul className="favorites" aria-label="Lugares guardados">
      {items.map((place) => (
        <li key={`${place.latitude},${place.longitude}`} className={same(place, current) ? 'is-current' : ''}>
          <button
            type="button"
            className="favorite-name"
            aria-current={same(place, current) ? 'true' : undefined}
            onClick={() => onSelect(place)}
          >
            {place.name}
          </button>
          <button
            type="button"
            className="favorite-remove"
            aria-label={`Quitar ${place.name} de guardados`}
            onClick={() => onRemove(place)}
          >
            <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
              <path d="m2 2 8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}
