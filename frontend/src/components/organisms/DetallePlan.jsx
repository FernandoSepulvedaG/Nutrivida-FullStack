import React from 'react';
import Badge from '../atoms/Badge';
import Boton from '../atoms/Boton';
import ImagenPlan from '../atoms/ImagenPlan';
import Precio from '../atoms/Precio';
import ContadorCantidad from '../molecules/ContadorCantidad';

// Organismo: información principal del plan con contador y botones de compra
export default function DetallePlan({ plan, cantidad, onRestar, onSumar, onAgregar, onComprar }) {
  return (
    <div className="row g-4 align-items-center">
      <div className="col-12 col-md-6 text-center">
        <ImagenPlan
          plan={plan}
          alto="auto"
          className="img-fluid rounded shadow-sm w-100 p-2 bg-light"
          style={{ maxHeight: '360px' }}
        />
      </div>

      <div className="col-12 col-md-6">
        <Badge texto={plan.categoria} bg="info" className="mb-2 fs-6" />
        <h2 className="fw-bold text-dark mb-2">{plan.nombre}</h2>
        <h3 className="fw-bold text-success my-3"><Precio monto={plan.precio * cantidad} /></h3>
        <p className="text-muted mb-4">
          {plan.descripcion || `Plan personalizado de ${plan.calorias} kcal diarias adaptado a tus metas nutricionales.`}
        </p>

        <div className="p-3 bg-light rounded mb-4">
          <div className="row text-center">
            <div className="col-6 border-end">
              <small className="text-muted d-block">Meta Calórica</small>
              <strong className="fs-5 text-dark">{plan.calorias} kcal / día</strong>
            </div>
            <div className="col-6">
              <small className="text-muted d-block">Modalidad</small>
              <strong className="fs-5 text-dark">Online / Presencial</strong>
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center mb-4 gap-3">
          <span className="fw-semibold">Duración (Meses):</span>
          <ContadorCantidad cantidad={cantidad} onRestar={onRestar} onSumar={onSumar} />
        </div>

        <div className="d-flex gap-3 flex-wrap">
          <Boton variant="outline-success" className="btn-lg fw-bold flex-grow-1" onClick={onAgregar}>🛒 Agregar al Carrito</Boton>
          <Boton variant="success" className="btn-lg fw-bold flex-grow-1" onClick={onComprar}>⚡ Comprar Ahora</Boton>
        </div>
      </div>
    </div>
  );
}
