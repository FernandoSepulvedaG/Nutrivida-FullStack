import React from 'react';
import Badge from '../atoms/Badge';
import { planesDeUsuario } from '../../utils/storage';

// Molécula: fila de la tabla de pacientes del Panel de Control
export default function FilaPaciente({ paciente, planesCatalogo, onAsignar, onDarDeBaja, onEditar, onEliminar }) {
  const listaPlanes = planesDeUsuario(paciente);
  return (
    <tr>
      <td className="fw-bold">{paciente.nombre}</td>
      <td>{paciente.correo}</td>
      <td>{paciente.peso ?? "—"} kg / {paciente.estatura ?? "—"} cm</td>
      <td>
        <small className="d-block">{paciente.actividad || '—'}</small>
        <small className="text-muted">{paciente.restricciones || '—'}</small>
      </td>
      <td>
        <div className="d-flex flex-column gap-1">
          {listaPlanes.length > 0 ? (
            listaPlanes.map(p => (
              <div key={p.id} className="d-flex align-items-center gap-1">
                <Badge texto={p.nombre} />
                <button
                  className="btn btn-sm btn-outline-danger py-0 px-1"
                  style={{ fontSize: '10px' }}
                  title="Dar de baja"
                  onClick={() => onDarDeBaja(paciente.id, p.id)}
                >
                  ✖
                </button>
              </div>
            ))
          ) : (
            <Badge texto="Sin planes" bg="secondary" />
          )}
        </div>
      </td>
      <td>
        <select
          className="form-select form-select-sm"
          defaultValue=""
          onChange={(e) => { if (e.target.value) onAsignar(paciente.id, Number(e.target.value)); e.target.value = ""; }}
        >
          <option value="" disabled>-- Asignar Plan Adicional --</option>
          {planesCatalogo.map(pl => <option key={pl.id} value={pl.id}>{pl.nombre}</option>)}
        </select>
      </td>
      <td><button className="btn btn-outline-primary btn-sm me-1" onClick={() => onEditar(paciente.id)}>Editar</button>
          <button className="btn btn-outline-danger btn-sm" onClick={() => onEliminar(paciente.id)}>Eliminar</button></td>
    </tr>
  );
}
