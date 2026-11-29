import React, { useState } from 'react';

const VACIO = { nombre: '', correo: '', telefono: '', fechaNacimiento: '', peso: '', estatura: '', actividad: '', restricciones: '' };
const CAMPOS = [['nombre','Nombre del cliente','text',true],['correo','Correo del cliente','email',true],['telefono','Teléfono','tel'],['fechaNacimiento','Fecha de nacimiento','date'],['peso','Peso (kg)','number'],['estatura','Estatura (cm)','number'],['actividad','Actividad','text'],['restricciones','Restricciones','text']];

export default function FormularioCliente({ inicial, onGuardar, onCancelar, soloPerfil = false, ocupado = false }) {
  const [datos, setDatos] = useState(() => Object.fromEntries(Object.entries(VACIO).map(([k,v]) => [k, inicial?.[k] ?? v])));
  const submit = async e => {
    e.preventDefault();
    const payload = { ...datos, nombre: datos.nombre.trim(), correo: datos.correo.trim(), fechaNacimiento: datos.fechaNacimiento || null,
      peso: datos.peso === '' ? null : Number(datos.peso), estatura: datos.estatura === '' ? null : Number(datos.estatura) };
    if (await onGuardar(payload) && !inicial) setDatos(VACIO);
  };
  return <div className="card shadow-sm border-0 p-4 mb-4 bg-light">
    <h4 className="fw-bold mb-3">{soloPerfil ? 'Editar mi ficha' : inicial ? 'Editar paciente' : 'Registrar paciente'}</h4>
    <form className="row g-3" onSubmit={submit}>
      {CAMPOS.map(([campo,label,tipo,obligatorio]) => <div key={campo} className="col-12 col-md-6">
        <label className="form-label" htmlFor={`cliente-${campo}`}>{label}</label>
        <input className="form-control" id={`cliente-${campo}`} type={tipo} value={datos[campo]} required={obligatorio}
          disabled={soloPerfil && campo === 'correo'} min={tipo === 'number' ? 0 : undefined} step={tipo === 'number' ? '0.1' : undefined}
          onChange={e => setDatos(prev => ({ ...prev, [campo]: e.target.value }))} />
      </div>)}
      <div className="col-12"><button disabled={ocupado} className="btn btn-primary fw-bold" type="submit">Guardar paciente</button>
        {onCancelar && <button className="btn btn-outline-secondary ms-2" type="button" onClick={onCancelar}>Cancelar</button>}</div>
    </form>
  </div>;
}
