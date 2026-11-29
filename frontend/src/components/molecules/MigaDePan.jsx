import React from 'react';
import { Link } from 'react-router-dom';

// Molécula: ruta de navegación (breadcrumb) del detalle
export default function MigaDePan({ actual }) {
  return (
    <nav aria-label="breadcrumb" className="mb-4">
      <ol className="breadcrumb">
        <li className="breadcrumb-item"><Link to="/" className="text-decoration-none">Inicio</Link></li>
        <li className="breadcrumb-item"><Link to="/productos" className="text-decoration-none">Catálogo</Link></li>
        <li className="breadcrumb-item active" aria-current="page">{actual}</li>
      </ol>
    </nav>
  );
}
