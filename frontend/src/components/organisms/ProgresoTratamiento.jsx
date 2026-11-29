import React from 'react';
import BarraProgreso from '../atoms/BarraProgreso';
import EstadisticaSesion from '../molecules/EstadisticaSesion';

// Organismo: avance del tratamiento y conteo de sesiones
export default function ProgresoTratamiento({ porcentaje, totales, completadas }) {
  return (
    <div className="card shadow-sm border-0 p-4 mb-4">
      <h4 className="fw-bold text-dark mb-3">📊 Progreso de Mi Tratamiento</h4>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="fw-semibold">Avance Nutricional Objetivo:</span>
        <span className="fw-bold text-primary">{porcentaje}% Completado</span>
      </div>
      <BarraProgreso porcentaje={porcentaje} />
      <div className="row text-center g-3">
        <EstadisticaSesion valor={totales} etiqueta="Total Sesiones" />
        <EstadisticaSesion valor={completadas} etiqueta="Completadas" color="text-success" />
        <EstadisticaSesion valor={totales - completadas} etiqueta="Restantes" color="text-danger" />
      </div>
    </div>
  );
}
