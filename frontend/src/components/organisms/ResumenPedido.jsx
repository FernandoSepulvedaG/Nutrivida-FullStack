import React from 'react';
import Boton from '../atoms/Boton';
import Precio from '../atoms/Precio';

// Organismo: resumen de pago (checkout)
export default function ResumenPedido({ total, onConfirmar, ocupado = false, pagoAbierto = false }) {
  return (
    <div className="card shadow-sm border-0 p-4">
      <h5 className="fw-bold mb-3">Resumen del Pedido</h5>
      <hr />
      <div className="d-flex justify-content-between mb-2">
        <span>Subtotal:</span>
        <Precio monto={total} />
      </div>
      <div className="d-flex justify-content-between mb-3 text-success fw-bold">
        <span>Formato Digital:</span>
        <span>GRATIS</span>
      </div>
      <hr />
      <div className="d-flex justify-content-between fs-5 fw-bold mb-4">
        <span>Total:</span>
        <Precio monto={total} className="text-primary" />
      </div>
      <Boton variant="success" className="btn-lg w-100 fw-bold shadow-sm" onClick={onConfirmar} disabled={ocupado || pagoAbierto}>
        {ocupado ? 'Guardando compra...' : pagoAbierto ? 'Selecciona tu tarjeta de prueba' : 'Continuar al pago'}
      </Boton>
    </div>
  );
}
