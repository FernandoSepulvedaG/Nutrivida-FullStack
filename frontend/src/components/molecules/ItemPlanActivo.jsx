import React from 'react';

// Molécula: plan activo del paciente con botón de baja
export default function ItemPlanActivo({ nombre, onDarDeBaja }) {
  return (
    <div className="d-flex justify-content-between align-items-center bg-light p-2 rounded border">
      <span className="fw-semibold text-success small">✓ {nombre}</span>
      <button className="btn btn-outline-danger btn-sm py-0 px-2" title="Dar de baja plan" onClick={() => onDarDeBaja(nombre)}>
        Dar de baja
      </button>
    </div>
  );
}
