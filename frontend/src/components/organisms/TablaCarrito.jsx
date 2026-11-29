import React from 'react';
import { Link } from 'react-router-dom';
import Boton from '../atoms/Boton';
import FilaCarrito from '../molecules/FilaCarrito';

// Organismo: tabla responsiva con los ítems del carrito
export default function TablaCarrito({ items, onCambiarCantidad, onEliminar, onVaciar }) {
  return (
    <div className="card shadow-sm border-0 p-3">
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Producto / Plan</th>
              <th>Precio</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <FilaCarrito key={item.id} item={item} onCambiarCantidad={onCambiarCantidad} onEliminar={onEliminar} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
        <Boton variant="outline-secondary" className="btn-sm" onClick={onVaciar}>Vaciar Carrito</Boton>
        <Link to="/productos" className="text-decoration-none small">&larr; Agregar más productos</Link>
      </div>
    </div>
  );
}
