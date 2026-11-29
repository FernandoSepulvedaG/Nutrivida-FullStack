import React from 'react';
import { obtenerImagenPlan } from '../../utils/imagenes';

// Átomo: imagen de un plan (usa imagen genérica si el plan es nuevo)
export default function ImagenPlan({ plan, alto = '160px', className = 'img-fluid', style = {} }) {
  return (
    <img
      src={obtenerImagenPlan(plan)}
      alt={plan?.nombre}
      className={className}
      style={{ height: alto, objectFit: 'contain', ...style }}
    />
  );
}
