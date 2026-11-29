import React from 'react';
import ItemSesion from '../molecules/ItemSesion';

// Organismo: listado de próximas sesiones del paciente
export default function ProximasSesiones({ sesiones = [] }) {
  return (
    <div className="card shadow-sm border-0 p-4">
      <h4 className="fw-bold text-dark mb-3">📅 Próximas Sesiones Programadas</h4>
      {sesiones.length > 0 ? (
        <div className="list-group">
          {sesiones.map(s => <ItemSesion key={s.id} sesion={s} />)}
        </div>
      ) : (
        <p className="text-muted mb-0">No tienes sesiones agendadas para los próximos días.</p>
      )}
    </div>
  );
}
