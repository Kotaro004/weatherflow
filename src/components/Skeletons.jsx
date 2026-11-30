import React from 'react';

export default function Skeletons() {
  return (
    <div className="skeleton" role="status" aria-label="Cargando la previsión">
      <div className="sk sk-title" />
      <div className="sk sk-temp" />
      <div className="sk sk-arc" />
      <div className="panel sk-panel">
        <div className="sk sk-line" />
        <div className="sk sk-strip" />
      </div>
      <div className="panel sk-panel">
        <div className="sk sk-line" />
        <div className="sk sk-grid" />
      </div>
    </div>
  );
}
