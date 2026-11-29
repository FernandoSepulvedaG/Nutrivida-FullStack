import React from 'react';

// Átomo: muestra un monto en formato CLP
export const formatearCLP = (monto) => `$${Number(monto).toLocaleString('es-CL')}`;

export default function Precio({ monto, conMoneda = true, className = '' }) {
  return <span className={className}>{formatearCLP(monto)}{conMoneda && ' CLP'}</span>;
}
