import React from 'react';

// Átomo: mensaje de alerta (errores de formularios, avisos)
export default function Alerta({ children, tipo = 'danger', className = 'text-center' }) {
  if (!children) return null;
  return <div className={`alert alert-${tipo} ${className}`.trim()} role="alert">{children}</div>;
}
