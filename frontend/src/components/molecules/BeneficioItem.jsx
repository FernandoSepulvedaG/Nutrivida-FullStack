import React from 'react';

// Molécula: beneficio incluido en el plan
export default function BeneficioItem({ icono, titulo, texto }) {
  return (
    <div className="col-md-6">
      <div className="p-3 bg-light rounded d-flex align-items-center gap-3">
        <span className="fs-3">{icono}</span>
        <div>
          <strong>{titulo}</strong>
          <p className="mb-0 small text-muted">{texto}</p>
        </div>
      </div>
    </div>
  );
}
