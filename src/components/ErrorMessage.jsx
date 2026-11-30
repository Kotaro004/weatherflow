import React from 'react';

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="panel error-panel" role="alert">
      <h2>No se han podido cargar los datos</h2>
      <p>{message}</p>
      <button type="button" className="button" onClick={onRetry}>
        Reintentar
      </button>
    </div>
  );
}
