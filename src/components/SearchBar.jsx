import React, { useEffect, useId, useRef, useState } from 'react';
import useDebounce from '../hooks/useDebounce';

const GEO = 'https://geocoding-api.open-meteo.com/v1/search';

export default function SearchBar({ onSelect, onLocate, locating }) {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(-1);
  const debounced = useDebounce(query);
  const root = useRef(null);
  const listId = useId();

  const ready = query.trim().length >= 2;

  useEffect(() => {
    const term = debounced.trim();
    if (term.length < 2) {
      setItems([]);
      setBusy(false);
      return undefined;
    }
    const controller = new AbortController();
    setBusy(true);
    fetch(`${GEO}?name=${encodeURIComponent(term)}&count=6&language=es&format=json`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        setItems(data.results || []);
        setActive(-1);
        setBusy(false);
      })
      .catch((e) => {
        if (e.name !== 'AbortError') {
          setItems([]);
          setBusy(false);
        }
      });
    return () => controller.abort();
  }, [debounced]);

  useEffect(() => {
    const close = (e) => {
      if (root.current && !root.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const choose = (place) => {
    onSelect({
      name: place.name,
      admin: place.admin1 || '',
      country: place.country || '',
      latitude: place.latitude,
      longitude: place.longitude,
    });
    setQuery('');
    setItems([]);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
  };

  const showList = open && ready;
  const settled = debounced.trim() === query.trim();

  return (
    <div className="search" ref={root}>
      <form
        className="search-field"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const pick = items[active] || items[0];
          if (pick) choose(pick);
        }}
      >
        <svg className="search-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          role="combobox"
          aria-label="Buscar una ciudad"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          placeholder="Buscar una ciudad"
          autoComplete="off"
          spellCheck="false"
          value={query}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
        />
        <button
          type="button"
          className="locate"
          onClick={onLocate}
          disabled={locating}
          aria-label="Usar mi ubicación"
        >
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="10" cy="10" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M10 2v3M10 15v3M2 10h3M15 10h3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span>{locating ? 'Localizando' : 'Mi ubicación'}</span>
        </button>
      </form>

      {showList && (
        <div className="suggestions">
          {items.length > 0 ? (
            <ul id={listId} role="listbox" aria-label="Resultados">
              {items.map((place, i) => (
                <li
                  key={place.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? 'is-active' : ''}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => choose(place)}
                >
                  <b>{place.name}</b>
                  <span>{[place.admin1, place.country].filter(Boolean).join(', ')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p id={listId} className="suggestions-empty" role="status">
              {busy || !settled ? 'Buscando…' : `No hay resultados para «${query.trim()}». Prueba con otro nombre.`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
