import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Layout from '../components/organisms/Layout';
import DetallePlan from '../components/organisms/DetallePlan';
import BeneficiosPlan from '../components/organisms/BeneficiosPlan';
import MigaDePan from '../components/molecules/MigaDePan';
import { agregarPlanAlCarrito } from '../utils/storage';
import { buscarProductoApi } from '../utils/apiProductos';

// AVANCE: la ficha de producto usa GET /api/productos/{id}.
export default function Producto() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const id = searchParams.get('id');
  const [plan, setPlan] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    const control = new AbortController();
    setCargando(true);
    setPlan(null);
    setError('');
    buscarProductoApi(id, control.signal)
      .then(setPlan)
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!control.signal.aborted) setCargando(false); });
    return () => control.abort();
  }, [id]);

  const agregarAlCarrito = () => {
    if (!plan) return;
    agregarPlanAlCarrito(plan, cantidad);
    alert(`¡Se agregaron ${cantidad} mes(es) de "${plan.nombre}" al carrito!`);
  };

  const comprarAhora = () => {
    agregarAlCarrito();
    navigate('/carrito');
  };

  return (
    <Layout>
      <div className="container my-5">
        {cargando && <div className="alert alert-info">Cargando detalle desde Spring Boot...</div>}
        {error && <div role="alert" className="alert alert-danger">{error}</div>}
        {plan && !cargando && (
          <>
            <MigaDePan actual={plan.nombre} />
            <div className="card shadow-sm border-0 p-4 p-md-5">
              <DetallePlan
                plan={plan}
                cantidad={cantidad}
                onRestar={() => setCantidad(prev => Math.max(1, prev - 1))}
                onSumar={() => setCantidad(prev => prev + 1)}
                onAgregar={agregarAlCarrito}
                onComprar={comprarAhora}
              />
              <BeneficiosPlan />
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
