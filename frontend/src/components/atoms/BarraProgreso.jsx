import React from 'react';

// Átomo: barra de progreso animada
export default function BarraProgreso({ porcentaje }) {
  return (
    <div className="progress mb-4" style={{ height: '22px' }}>
      <div
        className="progress-bar progress-bar-striped progress-bar-animated bg-success"
        role="progressbar"
        style={{ width: `${porcentaje}%` }}
      >
        {porcentaje}%
      </div>
    </div>
  );
}
