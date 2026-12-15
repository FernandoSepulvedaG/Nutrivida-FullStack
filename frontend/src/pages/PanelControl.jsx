import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/organisms/Layout';
import FormularioPlan from '../components/organisms/FormularioPlan';
import ListaPlanesPanel from '../components/organisms/ListaPlanesPanel';
import TablaPacientes from '../components/organisms/TablaPacientes';
import FormularioCliente from '../components/organisms/FormularioCliente';
import TablaVentas, { FormularioVenta } from '../components/organisms/TablaVentas';
import { validarPlan } from '../utils/validaciones';
import { listarProductosApi, buscarProductoApi, crearProductoApi, actualizarProductoApi, eliminarProductoApi } from '../utils/apiProductos';
import { listarClientesApi, buscarClienteApi, crearClienteApi, actualizarClienteApi, eliminarClienteApi, planesClienteApi, asignarPlanApi, bajaPlanApi } from '../utils/apiClientes';
import { listarVentasApi, buscarVentaApi, crearVentaApi, actualizarVentaApi, eliminarVentaApi } from '../utils/apiVentas';

// Página original: se conserva la composición y se reemplaza el almacenamiento local por REST.
export default function PanelControl() {
  const [planes, setPlanes] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [planEditado, setPlanEditado] = useState(null);
  const [clienteEditado, setClienteEditado] = useState(null);
  const [ventaEditada, setVentaEditada] = useState(null);

  const cargar = useCallback(async () => {
    const [productos, clientes, registros] = await Promise.all([listarProductosApi(), listarClientesApi(), listarVentasApi()]);
    const fichas = await Promise.all(clientes.map(async c => ({ ...c, planes: await planesClienteApi(c.id) })));
    setPlanes(productos); setPacientes(fichas); setVentas(registros);
  }, []);
  useEffect(() => { cargar().catch(e => setError(e.message)).finally(() => setCargando(false)); }, [cargar]);

  const mutar = async (accion, texto) => {
    if (ocupado) return false;
    setOcupado(true); setError(''); setMensaje('');
    try {
      await accion(); setMensaje(texto);
      try { await cargar(); } catch (err) { setError(`Operación guardada, pero no se pudo actualizar el listado: ${err.message}`); }
      return true;
    } catch (err) { setError(err.message); return false; }
    finally { setOcupado(false); }
  };
  const consultar = async (accion, setter) => { setError(''); try { setter(await accion()); } catch (err) { setError(err.message); } };
  const handleGuardarPlan = async datos => {
    const validacion = validarPlan(datos); if (validacion) { setError(validacion); return false; }
    const ok = await mutar(() => planEditado ? actualizarProductoApi(planEditado.id, datos) : crearProductoApi(datos), 'Plan guardado en la base de datos.');
    if (ok) setPlanEditado(null); return ok;
  };
  const handleGuardarCliente = async datos => {
    const ok = await mutar(() => clienteEditado ? actualizarClienteApi(clienteEditado.id, datos) : crearClienteApi(datos), 'Paciente guardado en la base de datos.');
    if (ok) setClienteEditado(null); return ok;
  };
  const handleGuardarVenta = async datos => {
    const ok = await mutar(() => ventaEditada ? actualizarVentaApi(ventaEditada.id, datos) : crearVentaApi(datos), 'Venta guardada en la base de datos.');
    if (ok) setVentaEditada(null); return ok;
  };
  const eliminar = (tipo, id, accion) => { if (window.confirm(`¿Eliminar ${tipo} #${id}?`)) mutar(() => accion(id), 'Registro eliminado.'); };
  const asignarPlan = (id, productoId) => mutar(() => asignarPlanApi(id, productoId), 'Plan asignado.');
  const darDeBajaPlan = (id, productoId) => { if (window.confirm('¿Dar de baja este plan?')) mutar(() => bajaPlanApi(id, productoId), 'Plan dado de baja.'); };

  return <Layout><div className="container my-5">
    <h2 className="mb-4 fw-bold">Panel del Nutricionista 🩺</h2>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
    {cargando && <div className="alert alert-info">Cargando datos de Spring Boot...</div>}
    <button className="btn btn-outline-secondary mb-3" onClick={() => consultar(cargar, () => {})}>Actualizar listados</button>
    <FormularioPlan key={`plan-${planEditado?.id ?? 'nuevo'}`} inicial={planEditado} onGuardar={handleGuardarPlan} onCancelar={() => setPlanEditado(null)} ocupado={ocupado} />
    <ListaPlanesPanel planes={planes} onEditar={id => consultar(() => buscarProductoApi(id), setPlanEditado)} onEliminar={id => eliminar('plan', id, eliminarProductoApi)} />
    <FormularioCliente key={`cliente-${clienteEditado?.id ?? 'nuevo'}`} inicial={clienteEditado} onGuardar={handleGuardarCliente} onCancelar={() => setClienteEditado(null)} ocupado={ocupado} />
    <TablaPacientes pacientes={pacientes} planes={planes} onAsignar={asignarPlan} onDarDeBaja={darDeBajaPlan} onEditar={id => consultar(() => buscarClienteApi(id), setClienteEditado)} onEliminar={id => eliminar('cliente', id, eliminarClienteApi)} />
    <FormularioVenta key={`venta-${ventaEditada?.id ?? 'nuevo'}`} inicial={ventaEditada} pacientes={pacientes} planes={planes} onGuardar={handleGuardarVenta} onCancelar={() => setVentaEditada(null)} ocupado={ocupado} />
    <TablaVentas ventas={ventas} pacientes={pacientes} planes={planes} onEditar={id => consultar(() => buscarVentaApi(id), setVentaEditada)} onEliminar={id => eliminar('venta', id, eliminarVentaApi)} />
  </div></Layout>;
}
