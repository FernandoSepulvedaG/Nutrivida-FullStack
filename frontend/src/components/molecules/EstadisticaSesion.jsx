import React from 'react';

// Molécula: indicador numérico de sesiones
export default function EstadisticaSesion({ valor, etiqueta, color = 'text-dark' }) {
  return (
    <div className="col-4">
      <div className="p-3 bg-light rounded">
        <h5 className={`fw-bold mb-0 ${color}`}>{valor}</h5>
        <small className="text-muted">{etiqueta}</small>
      </div>
    </div>
  );
}
