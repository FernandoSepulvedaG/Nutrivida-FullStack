import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/organisms/Layout';
import TablaCarrito from '../components/organisms/TablaCarrito';
import ResumenPedido from '../components/organisms/ResumenPedido';
import { CLAVES, leer, guardarCarrito, obtenerSesion } from '../utils/storage';

import { comprarApi } from '../utils/apiVentas';

// Página: Carrito de compras / Checkout
export default function Carrito() {
  const [items, setItems] = useState(() => leer(CLAVES.carrito, []));
  const [compraExitosa, setCompraExitosa] = useState(false);

  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const navigate = useNavigate();

  // Actualiza estado + localStorage + contador del Navbar
  const actualizarItems = (nuevos) => {
    setItems(nuevos);
    guardarCarrito(nuevos);
  };

  const cambiarCantidad = (id, cambio) =>
    actualizarItems(items.map(item => (item.id === id ? { ...item, cantidad: Math.max(1, item.cantidad + cambio) } : item)));

  const eliminarItem = (id) => actualizarItems(items.filter(item => item.id !== id));

  const vaciarCarrito = () => actualizarItems([]);

  // El backend obtiene el cliente del JWT y calcula el total de cada línea.
  const finalizarCompra = async () => {
    if (ocupado || !items.length) return;
    const usuario = obtenerSesion();
    if (!usuario) { navigate('/login'); return; }
    if (usuario.rol !== 'USER') { setError('Inicia sesión con una cuenta de paciente para comprar.'); return; }
    setOcupado(true); setError('');
    try {
      await comprarApi(items);
      setCompraExitosa(true); vaciarCarrito();
    } catch (err) { setError(err.message); }
    finally { setOcupado(false); }
  };

  const total = items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return (
    <Layout>
      <div className="container my-5" style={{ minHeight: '60vh' }}>
        <h2 className="mb-4 fw-bold">Mi Carrito de Compras 🛒</h2>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {compraExitosa && (
          <div className="alert alert-success text-center p-4 shadow-sm mb-4">
            <h4 className="fw-bold">¡Compra realizada con éxito! 🎉</h4>
            <p className="mb-0">Tu nuevo plan se ha guardado en tu historial de planes activos.</p>
            <Link to="/perfil" className="btn btn-success fw-bold mt-3">Ir a Mi Perfil para Ver Todos Mis Planes</Link>
          </div>
        )}

        {items.length === 0 ? (
          <div className="text-center py-5 bg-white rounded shadow-sm">
            <h4 className="text-muted mb-3">Tu carrito está vacío.</h4>
            <Link to="/productos" className="btn btn-primary fw-bold">Ver Catálogo de Planes</Link>
          </div>
        ) : (
          <div className="row">
            <div className="col-lg-8 mb-4">
              <fieldset disabled={ocupado}><TablaCarrito items={items} onCambiarCantidad={cambiarCantidad} onEliminar={eliminarItem} onVaciar={vaciarCarrito} /></fieldset>
            </div>
            <div className="col-lg-4">
              <ResumenPedido total={total} onConfirmar={finalizarCompra} ocupado={ocupado} />
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
