import React from 'react';
import TarjetaPlanMini from '../molecules/TarjetaPlanMini';

// Organismo: planes publicados en el catálogo (vista del Panel de Control)
export default function ListaPlanesPanel({ planes, onEditar, onEliminar }) {
  return (
    <div className="card shadow-sm border-0 p-4 mb-5">
      <h4 className="fw-bold text-dark mb-3">📋 Planes Actuales Publicados en Catálogo</h4>
      <div className="row g-3">
        {planes.map(plan => <TarjetaPlanMini key={plan.id} plan={plan} onEditar={onEditar} onEliminar={onEliminar} />)}
      </div>
    </div>
  );
}
