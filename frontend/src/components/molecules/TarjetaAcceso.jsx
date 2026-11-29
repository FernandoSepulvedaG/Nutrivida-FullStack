import React from 'react';

// Molécula: tarjeta de acceso rápido de la portada
export default function TarjetaAcceso({ titulo, texto, children }) {
  return (
    <div className="col-md-4 mb-4">
      <div className="card h-100 shadow-sm p-4 border-0">
        <h4 className="fw-bold text-dark">{titulo}</h4>
        <p className="text-muted">{texto}</p>
        {children}
      </div>
    </div>
  );
}
