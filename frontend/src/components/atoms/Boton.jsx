import React from 'react';

// Átomo: botón base con variantes de Bootstrap
export default function Boton({ children, variant = 'primary', type = 'button', className = '', ...props }) {
  return (
    <button type={type} className={`btn btn-${variant} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
