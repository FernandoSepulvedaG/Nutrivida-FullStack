import React, { useState } from 'react';
import Precio from '../atoms/Precio';
const VACIO = { clienteId: '', productoId: '', cantidad: 1 };
export function FormularioVenta({ inicial, pacientes, planes, onGuardar, onCancelar, ocupado = false }) {
  const [datos, setDatos] = useState(() => inicial ? { ...VACIO, ...inicial } : VACIO);
  const cambiar = (campo, valor) => setDatos(prev => ({ ...prev, [campo]: valor }));
  return <div className="card shadow-sm border-0 bg-light p-4 mb-4">
    <h4 className="fw-bold">{inicial ? 'Editar venta' : 'Registrar venta'}</h4>
    <form className="row g-3" onSubmit={async e => { e.preventDefault(); if (await onGuardar({ clienteId: Number(datos.clienteId), productoId: Number(datos.productoId), cantidad: Number(datos.cantidad) }) && !inicial) setDatos(VACIO); }}>
      <div className="col-md-5"><label htmlFor="ventaCliente" className="form-label">Cliente de la venta</label>
        <select required className="form-select" id="ventaCliente" value={datos.clienteId} onChange={e => cambiar('clienteId', e.target.value)}><option value="">Seleccionar cliente</option>{pacientes.map(p => <option key={p.id} value={p.id}>{p.nombre} (#{p.id})</option>)}</select></div>
      <div className="col-md-5"><label htmlFor="ventaProducto" className="form-label">Producto de la venta</label>
        <select required className="form-select" id="ventaProducto" value={datos.productoId} onChange={e => cambiar('productoId', e.target.value)}><option value="">Seleccionar plan</option>{planes.map(p => <option key={p.id} value={p.id}>{p.nombre} (#{p.id})</option>)}</select></div>
      <div className="col-md-2"><label htmlFor="ventaCantidad" className="form-label">Cantidad</label><input required className="form-control" type="number" min="1" step="1" id="ventaCantidad" value={datos.cantidad} onChange={e => cambiar('cantidad', e.target.value)} /></div>
      <div className="col-12"><button disabled={ocupado} type="submit" className="btn btn-primary fw-bold">Guardar venta</button>{onCancelar && <button type="button" className="btn btn-outline-secondary ms-2" onClick={onCancelar}>Cancelar</button>}</div>
    </form>
  </div>;
}

export default function TablaVentas({ ventas, pacientes = [], planes = [], onEditar, onEliminar, titulo = 'Historial de ventas' }) {
  return <div className="card shadow-sm border-0 p-4 mb-4"><h4 className="fw-bold mb-3">{titulo}</h4>
    {!ventas.length ? <p className="text-muted mb-0">No hay ventas registradas.</p> : <div className="table-responsive"><table className="table table-hover align-middle"><thead className="table-dark"><tr><th>ID</th>{onEditar && <th>Cliente</th>}<th>Producto</th><th>Cantidad</th><th>Total</th>{onEditar && <th>Acciones</th>}</tr></thead><tbody>
      {ventas.map(v => <tr key={v.id}><td>{v.id}</td>{onEditar && <td>{pacientes.find(p => p.id === v.clienteId)?.nombre || `#${v.clienteId}`}</td>}<td>{planes.find(p => p.id === v.productoId)?.nombre || `#${v.productoId}`}</td><td>{v.cantidad}</td><td><Precio monto={Number(v.total)} /></td>{onEditar && <td><button className="btn btn-outline-primary btn-sm me-1" onClick={() => onEditar(v.id)}>Editar</button><button className="btn btn-outline-danger btn-sm" onClick={() => onEliminar(v.id)}>Eliminar</button></td>}</tr>)}
    </tbody></table></div>}
  </div>;
}
