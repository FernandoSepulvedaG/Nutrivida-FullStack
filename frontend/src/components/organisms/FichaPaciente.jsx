import React from 'react';
import ItemPlanActivo from '../molecules/ItemPlanActivo';

// Organismo: ficha del paciente con sus planes activos
export default function FichaPaciente({ usuario, onDarDeBaja }) {
  return (
    <div className="card shadow-sm border-0 p-4 h-100">
      <h4 className="fw-bold text-dark mb-3">Mi Ficha Paciente</h4>
      <p className="mb-2"><strong>Nombre:</strong> {usuario.nombre}</p>
      <p className="mb-2"><strong>Correo:</strong> {usuario.correo}</p>
      <p className="mb-2"><strong>Peso:</strong> {usuario.peso ?? "—"} kg</p>
      <p className="mb-2"><strong>Estatura:</strong> {usuario.estatura ?? "—"} cm</p>
      <p className="mb-2"><strong>Actividad:</strong> {usuario.actividad || '—'}</p>
      <p className="mb-2"><strong>Restricción:</strong> {usuario.restricciones || '—'}</p>
      <hr />
      <h6 className="fw-bold text-dark mb-3">📋 Mis Planes Activos:</h6>
      <div className="d-flex flex-column gap-2">
        {usuario.planes && usuario.planes.length > 0 ? (
          usuario.planes.map(p => <ItemPlanActivo key={p.id} nombre={p.nombre} onDarDeBaja={() => onDarDeBaja(p.id)} />)
        ) : (
          <div className="alert alert-warning small mb-0 text-center">No tienes ningún plan activo actualmente.</div>
        )}
      </div>
    </div>
  );
}
