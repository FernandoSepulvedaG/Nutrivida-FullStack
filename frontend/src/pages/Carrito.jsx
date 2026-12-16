import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/organisms/Layout';
import TablaCarrito from '../components/organisms/TablaCarrito';
import ResumenPedido from '../components/organisms/ResumenPedido';
import FormularioPago from '../components/organisms/FormularioPago';
import { CLAVES, leer, guardarCarrito, obtenerSesion } from '../utils/storage';

import { comprarApi } from '../utils/apiVentas';

// Página: Carrito de compras / Checkout
export default function Carrito() {
  const [items, setItems] = useState(() => leer(CLAVES.carrito, []));
  const [compraExitosa, setCompraExitosa] = useState(false);

  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [mostrarPago, setMostrarPago] = useState(false);
  const enviando = useRef(false);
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

  // Primero se verifica la sesión y se muestra el pago de demostración.
  const puedeComprar = () => {
    const usuario = obtenerSesion();
    if (!usuario) { navigate('/login'); return false; }
    if (usuario.rol !== 'USER') { setError('Inicia sesión con una cuenta de paciente para comprar.'); return false; }
    return true;
  };
  const abrirPago = () => {
    if (enviando.current || !items.length || !puedeComprar()) return;
    setError(''); setCompraExitosa(false); setMostrarPago(true);
  };
  const cancelarPago = () => {
    if (enviando.current) return;
    setError(''); setMostrarPago(false);
  };

  // Solo se envían IDs y cantidades. La API calcula los importes reales de los planes.
  // El éxito se muestra únicamente cuando el backend confirma la compra.
  const finalizarCompra = async () => {
    if (enviando.current || !mostrarPago || !items.length || !puedeComprar()) return;
    enviando.current = true;
    setOcupado(true); setError('');
    try {
      await comprarApi(items);
      setMostrarPago(false); setCompraExitosa(true); vaciarCarrito();
    } catch (err) {
      const detalle = err.message || 'No se pudo confirmar la compra.';
      setError(!err.status || err.status >= 500 ? `${detalle} Revisa tu historial antes de volver a intentar.` : detalle);
    }
    finally { enviando.current = false; setOcupado(false); }
  };

  const total = items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return (
    <Layout>
      <div className="container my-5" style={{ minHeight: '60vh' }}>
        <h2 className="mb-4 fw-bold">Mi Carrito de Compras 🛒</h2>

        {error && !mostrarPago && <div className="alert alert-danger" role="alert">{error}</div>}
        {compraExitosa && (
          <div className="alert alert-success text-center p-4 shadow-sm mb-4">
            <h4 className="fw-bold">¡Compra realizada con éxito! 🎉</h4>
            <p className="mb-0">Pago simulado completado. Tu nuevo plan se ha guardado en tu historial de planes activos. No se realizó ningún cobro real.</p>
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
              <fieldset disabled={ocupado || mostrarPago}><TablaCarrito items={items} onCambiarCantidad={cambiarCantidad} onEliminar={eliminarItem} onVaciar={vaciarCarrito} /></fieldset>
            </div>
            <div className="col-lg-4">
              <ResumenPedido total={total} onConfirmar={abrirPago} ocupado={ocupado} pagoAbierto={mostrarPago} />
              {mostrarPago && <FormularioPago total={total} onPagar={finalizarCompra} onCancelar={cancelarPago} ocupado={ocupado} error={error} />}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
