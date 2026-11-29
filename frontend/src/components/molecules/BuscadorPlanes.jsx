import React from 'react';

// Molécula: campo de búsqueda del catálogo
export default function BuscadorPlanes({ valor, onCambiar }) {
  return (
    <div className="col-12 col-md-5">
      <input
        type="text"
        className="form-control form-control-lg shadow-sm"
        placeholder="Buscar por nombre o categoría..."
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
      />
    </div>
  );
}
