import React from 'react';
import ImagenPlan from '../atoms/ImagenPlan';
import { formatearCLP } from '../atoms/Precio';
import ContadorCantidad from './ContadorCantidad';

// Molécula: fila de un ítem del carrito
export default function FilaCarrito({ item, onCambiarCantidad, onEliminar }) {
  return (
    <tr>
      <td>
        <div className="d-flex align-items-center gap-2">
          <ImagenPlan plan={item} alto="40px" className="" style={{ width: '40px' }} />
          <span className="fw-semibold">{item.nombre}</span>
        </div>
      </td>
      <td>{formatearCLP(item.precio)}</td>
      <td>
        <ContadorCantidad
          compacto
          cantidad={item.cantidad}
          onRestar={() => onCambiarCantidad(item.id, -1)}
          onSumar={() => onCambiarCantidad(item.id, 1)}
        />
      </td>
      <td className="fw-bold">{formatearCLP(item.precio * item.cantidad)}</td>
      <td>
        <button className="btn btn-outline-danger btn-sm" onClick={() => onEliminar(item.id)}>🗑️</button>
      </td>
    </tr>
  );
}
