import React from 'react';
import { Link } from 'react-router-dom';
import Badge from '../atoms/Badge';
import ImagenPlan from '../atoms/ImagenPlan';
import Precio from '../atoms/Precio';

// Molécula: tarjeta compacta de plan para el Panel de Control
export default function TarjetaPlanMini({ plan, onEditar, onEliminar }) {
  return (
    <div className="col-12 col-md-6 col-lg-3">
      <div className="card h-100 border text-center p-3 shadow-sm">
        <ImagenPlan plan={plan} alto="120px" className="mx-auto mb-2" />
        <Badge texto={plan.categoria} bg="info" className="align-self-center mb-1" />
        <h6 className="fw-bold mb-1">{plan.nombre}</h6>
        <small className="text-muted mb-2">{plan.calorias} kcal / día</small>
        <Precio monto={plan.precio} className="text-success mb-2 fw-bold" />
        <Link to={`/producto?id=${plan.id}`} className="btn btn-outline-secondary btn-sm mt-auto">
          🔍 Ver Detalle
        </Link>
        {onEditar && <button className="btn btn-outline-primary btn-sm mt-2" onClick={() => onEditar(plan.id)}>Editar</button>}
        {onEliminar && <button className="btn btn-outline-danger btn-sm mt-2" onClick={() => onEliminar(plan.id)}>Eliminar</button>}
      </div>
    </div>
  );
}
