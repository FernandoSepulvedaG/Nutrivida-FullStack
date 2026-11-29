import React from 'react';
import { Link } from 'react-router-dom';
import Badge from '../atoms/Badge';
import Boton from '../atoms/Boton';
import ImagenPlan from '../atoms/ImagenPlan';
import Precio from '../atoms/Precio';

// Molécula: tarjeta de un plan en el catálogo
export default function TarjetaPlan({ plan, onAgregar }) {
  return (
    <div className="col-12 col-md-6 col-lg-4">
      <div className="card h-100 shadow-sm border-0">
        <div className="p-3 text-center bg-light rounded-top">
          <ImagenPlan plan={plan} />
        </div>
        <div className="card-body d-flex flex-column">
          <Badge texto={plan.categoria} bg="info" className="align-self-start mb-2" />
          <h5 className="card-title fw-bold">{plan.nombre}</h5>
          <p className="card-text text-muted small flex-grow-1">
            {plan.descripcion || `Meta de ${plan.calorias} kcal diarias adaptada a tus necesidades.`}
          </p>
          <div className="mb-3">
            <Precio monto={plan.precio} className="fw-bold fs-4 text-success" />
            <small className="text-muted d-block">{plan.calorias} kcal / día</small>
          </div>
          <div className="d-grid gap-2">
            <Boton variant="outline-success" className="fw-bold" onClick={() => onAgregar(plan)}>
              🛒 Agregar al Carrito
            </Boton>
            <Link to={`/producto?id=${plan.id}`} className="btn btn-light btn-sm text-secondary border">
              🔍 Ver Detalles
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
