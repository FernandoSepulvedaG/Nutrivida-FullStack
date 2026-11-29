import React, { useState, useEffect } from 'react';
import Layout from '../components/organisms/Layout';
import GrillaPlanes from '../components/organisms/GrillaPlanes';
import BuscadorPlanes from '../components/molecules/BuscadorPlanes';
import { agregarPlanAlCarrito } from '../utils/storage';
import { listarProductosApi } from '../utils/apiProductos';

// El catálogo consulta el backend Spring Boot sin rediseñar las tarjetas.
export default function Productos() {
  const [planes, setPlanes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    listarProductosApi(control.signal)
      .then(datos => { setPlanes(datos); setError(''); })
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!control.signal.aborted) setCargando(false); });
    return () => control.abort();
  }, []);

  const texto = busqueda.toLowerCase();
  const planesFiltrados = planes.filter(p =>
    p.nombre.toLowerCase().includes(texto) || p.categoria.toLowerCase().includes(texto)
  );

  const handleAgregar = (plan) => {
    agregarPlanAlCarrito(plan, 1);
    alert(`¡"${plan.nombre}" ha sido agregado al carrito!`);
  };

  return (
    <Layout>
      <div className="container my-5">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 gap-3">
          <h2 className="fw-bold mb-0">Catálogo de Planes Nutricionales 🥗</h2>
          <BuscadorPlanes valor={busqueda} onCambiar={setBusqueda} />
        </div>
        <p className="small text-muted">Catálogo consultado desde la API REST de Spring Boot.</p>
        {cargando && <p className="alert alert-info">Cargando planes desde Spring Boot...</p>}
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {!cargando && !error && <GrillaPlanes planes={planesFiltrados} onAgregar={handleAgregar} />}
      </div>
    </Layout>
  );
}
