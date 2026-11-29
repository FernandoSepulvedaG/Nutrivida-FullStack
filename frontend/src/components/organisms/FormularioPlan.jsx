import React, { useState } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import CampoFormulario from '../molecules/CampoFormulario';
import Alerta from '../atoms/Alerta';

const VACIO = { nombre: '', categoria: '', calorias: '', precio: '' };

// Organismo: formulario del Panel de Control para crear planes (React Bootstrap)
export default function FormularioPlan({ onGuardar, error, inicial, onCancelar, ocupado = false }) {
  const [datos, setDatos] = useState(() => inicial ? { ...VACIO, ...inicial } : VACIO);
  const cambiar = (campo) => (valor) => setDatos(prev => ({ ...prev, [campo]: valor }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Si se guardó correctamente, se limpia el formulario
    if (await onGuardar(datos)) setDatos(VACIO);
  };

  const col = 'col-md-6';

  return (
    <div className="card shadow-sm border-0 p-4 mb-5 bg-light">
      <h4 className="fw-bold text-dark mb-3">{inicial ? '✏️ Editar Plan' : '➕ Registrar Nuevo Plan en Catálogo'}</h4>
      <Alerta>{error}</Alerta>
      <Form onSubmit={handleSubmit} className="row g-3">
        <CampoFormulario id="planNombre" label="Nombre del Plan" className={col} value={datos.nombre} onChange={cambiar('nombre')} placeholder="Ej: Plan Keto Estricto" required />
        <CampoFormulario id="planCategoria" label="Categoría" className={col} value={datos.categoria} onChange={cambiar('categoria')} placeholder="Ej: Control de Peso" required />
        <CampoFormulario id="planCalorias" label="Meta Calórica (kcal)" type="number" className={col} value={datos.calorias} onChange={cambiar('calorias')} placeholder="Ej: 1800" required />
        <CampoFormulario id="planPrecio" label="Precio ($ CLP)" type="number" className={col} value={datos.precio} onChange={cambiar('precio')} placeholder="Ej: 32000" required />
        <CampoFormulario id="planDescripcion" label="Descripción" className="col-12" value={datos.descripcion || ''} onChange={cambiar('descripcion')} />
        <div className="col-12">
          <Button disabled={ocupado} type="submit" variant="primary" className="fw-bold px-4">{inicial ? 'Guardar Cambios' : 'Guardar y Publicar Plan'}</Button>
          {inicial && <Button type="button" variant="outline-secondary" className="ms-2" onClick={onCancelar}>Cancelar</Button>}
        </div>
      </Form>
    </div>
  );
}
