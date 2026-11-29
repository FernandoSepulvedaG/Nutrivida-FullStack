import React from 'react';

// Molécula: botones - / + con la cantidad al centro
export default function ContadorCantidad({ cantidad, onRestar, onSumar, compacto = false }) {
  if (compacto) {
    return (
      <div className="d-flex align-items-center gap-1">
        <button className="btn btn-outline-secondary btn-sm py-0 px-2" onClick={onRestar}>-</button>
        <span className="fw-bold px-2">{cantidad}</span>
        <button className="btn btn-outline-secondary btn-sm py-0 px-2" onClick={onSumar}>+</button>
      </div>
    );
  }
  return (
    <div className="input-group" style={{ width: '130px' }}>
      <button className="btn btn-outline-secondary" onClick={onRestar}>-</button>
      <span className="form-control text-center fw-bold">{cantidad}</span>
      <button className="btn btn-outline-secondary" onClick={onSumar}>+</button>
    </div>
  );
}
