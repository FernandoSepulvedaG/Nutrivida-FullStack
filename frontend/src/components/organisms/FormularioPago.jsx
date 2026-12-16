import React, { useState } from 'react';
import Precio from '../atoms/Precio';
import './FormularioPago.css';

// Tarjetas exclusivamente ficticias. No se solicitan datos bancarios del usuario.
const TARJETAS = [
  { id: 'visa', marca: 'VISA', tipo: 'Débito', ultimos: '4242', vencimiento: '12/30' },
  { id: 'mastercard', marca: 'Mastercard', tipo: 'Crédito', ultimos: '4444', vencimiento: '12/30' },
];

export default function FormularioPago({ total, onPagar, onCancelar, ocupado = false, error = '' }) {
  const [seleccion, setSeleccion] = useState('');
  const tarjeta = TARJETAS.find(t => t.id === seleccion);

  const confirmar = e => {
    e.preventDefault();
    if (!tarjeta || ocupado) return;
    // La elección es solo visual. No se envía ninguna información de tarjeta.
    onPagar();
  };

  return (
    <section className="card shadow-sm border-0 p-4 mt-3 nv-pago" aria-labelledby="nv-pago-titulo">
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        <h5 id="nv-pago-titulo" className="fw-bold mb-0">Método de pago</h5>
        <span className="nv-pago-etiqueta">SIMULACIÓN</span>
      </div>
      <p className="small text-muted mb-3">Elige una tarjeta ficticia para completar tu compra. No se realizará ningún cobro. No ingreses datos bancarios reales.</p>
      <form onSubmit={confirmar}>
        <fieldset disabled={ocupado} className="border-0 p-0 m-0">
          <legend className="fs-6 fw-bold mb-2">Tarjetas de demostración</legend>
          {TARJETAS.map(t => (
            <label key={t.id} className={`nv-pago-opcion ${seleccion === t.id ? 'nv-pago-elegida' : ''}`}>
              <input type="radio" name="tarjeta-demo" value={t.id} checked={seleccion === t.id} onChange={() => setSeleccion(t.id)} required />
              <span><strong>{t.marca}</strong> · {t.tipo}<small className="d-block text-muted">Terminada en {t.ultimos} · Demo</small></span>
            </label>
          ))}
          {tarjeta && (
            <div className={`nv-tarjeta nv-tarjeta-${tarjeta.id} mb-3`} aria-label={`Tarjeta ficticia ${tarjeta.marca} ${tarjeta.tipo}`}>
              <div className="nv-tarjeta-superior"><span>NUTRIVIDA</span><span>{tarjeta.tipo.toUpperCase()}</span></div>
              <div className="nv-tarjeta-chip" aria-hidden="true"><i /><i /><i /></div>
              <div className="nv-tarjeta-numero">•••• •••• •••• {tarjeta.ultimos}</div>
              <div className="nv-tarjeta-inferior">
                <div><small>TITULAR</small><strong>PACIENTE DEMO</strong><small className="mt-2">VENCE {tarjeta.vencimiento}</small></div>
                {tarjeta.id === 'visa' ? <span className="nv-marca-visa">VISA</span> : <span className="nv-marca-master" aria-label="Mastercard"><i /><i /><small>mastercard</small></span>}
              </div>
              <span className="nv-tarjeta-demo">SIN VALIDEZ · SOLO DEMO</span>
            </div>
          )}
          <div className="d-flex justify-content-between align-items-center border-top pt-3 mb-3"><span>Total estimado</span><strong><Precio monto={total} /></strong></div>
          {error && <div className="alert alert-danger small" role="alert">{error}</div>}
          <button type="submit" className="btn btn-success w-100 fw-bold mb-2" disabled={!tarjeta || ocupado}>{ocupado ? 'Registrando compra...' : 'Pagar (simulación)'}</button>
          <button type="button" className="btn btn-outline-secondary w-100" onClick={onCancelar} disabled={ocupado}>Cancelar pago</button>
        </fieldset>
      </form>
      <small className="text-muted mt-3">Solo se guarda la compra del plan. No se guardan ni se transmiten datos de tarjeta.</small>
    </section>
  );
}
