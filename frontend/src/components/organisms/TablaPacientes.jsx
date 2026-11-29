import React from 'react';
import FilaPaciente from '../molecules/FilaPaciente';

// Organismo: tabla responsiva de pacientes registrados
export default function TablaPacientes({ pacientes, planes, onAsignar, onDarDeBaja, onEditar, onEliminar }) {
  return (
    <div className="card shadow-sm border-0 p-4 mb-5">
      <h4 className="fw-bold text-primary mb-3">👥 Mis Pacientes Registrados</h4>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-dark">
            <tr>
              <th>Nombre Paciente</th>
              <th>Correo</th>
              <th>Peso / Estatura</th>
              <th>Actividad / Restricción</th>
              <th>Planes Activos</th>
              <th>Asignar Otro Plan</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map(pac => (
              <FilaPaciente key={pac.correo} paciente={pac} planesCatalogo={planes} onAsignar={onAsignar} onDarDeBaja={onDarDeBaja} onEditar={onEditar} onEliminar={onEliminar} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
