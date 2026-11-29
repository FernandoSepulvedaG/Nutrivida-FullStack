import React from 'react';

// Átomo: etiqueta de color (categorías, planes, modalidad)
export default function Badge({ texto, bg = 'success', className = '' }) {
  return <span className={`badge bg-${bg} ${className}`.trim()}>{texto}</span>;
}
