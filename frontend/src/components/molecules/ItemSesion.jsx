import React from 'react';
import Badge from '../atoms/Badge';

// Molécula: próxima sesión agendada
export default function ItemSesion({ sesion }) {
  return (
    <div className="list-group-item d-flex justify-content-between align-items-center p-3">
      <div>
        <h6 className="fw-bold mb-1">📆 {sesion.fecha}</h6>
        <small className="text-muted">Hora: {sesion.hora}</small>
      </div>
      <Badge texto={sesion.modalidad} bg={sesion.modalidad === 'Presencial' ? 'primary' : 'info'} />
    </div>
  );
}
