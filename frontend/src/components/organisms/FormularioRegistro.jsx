import React, { useState } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import CampoFormulario from '../molecules/CampoFormulario';
import CampoSelect from '../molecules/CampoSelect';
import { NIVELES_ACTIVIDAD, RESTRICCIONES } from '../../data/planes';

const DATOS_INICIALES = {
  nombre: '', apellido: '', email: '', fechaNacimiento: '',
  password: '', confirmPass: '', peso: '', estatura: '',
  actividad: 'Moderado', restricciones: 'Ninguna'
};

// Organismo: formulario de registro de pacientes con campos de contexto nutricional
export default function FormularioRegistro({ onRegistrar, ocupado = false }) {
  const [datos, setDatos] = useState(DATOS_INICIALES);

  // Actualiza un solo campo del objeto de estado
  const cambiar = (campo) => (valor) => setDatos(prev => ({ ...prev, [campo]: valor }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onRegistrar(datos);
  };

  const col = 'col-12 col-md-6';

  return (
    <Form onSubmit={handleSubmit}>
      <div className="row g-3">
        <CampoFormulario id="nombreInput" label="Nombre" className={col} value={datos.nombre} onChange={cambiar('nombre')} required />
        <CampoFormulario id="apellidoInput" label="Apellido" className={col} value={datos.apellido} onChange={cambiar('apellido')} required />

        <CampoFormulario id="emailInput" label="Correo Electrónico" type="email" className={col} value={datos.email} onChange={cambiar('email')} required />
        <CampoFormulario id="fechaInput" label="Fecha de Nacimiento" type="date" className={col} value={datos.fechaNacimiento} onChange={cambiar('fechaNacimiento')} required />

        <CampoFormulario id="passInput" label="Contraseña" type="password" className={col} value={datos.password} onChange={cambiar('password')} placeholder="Mínimo 8 caracteres" required />
        <CampoFormulario id="confirmPassInput" label="Confirmar Contraseña" type="password" className={col} value={datos.confirmPass} onChange={cambiar('confirmPass')} placeholder="Repite la contraseña" required />

        {/* Campos de contexto nutricional */}
        <CampoFormulario id="pesoInput" label="Peso (kg)" type="number" step="0.1" className={col} value={datos.peso} onChange={cambiar('peso')} required />
        <CampoFormulario id="estaturaInput" label="Estatura (cm)" type="number" className={col} value={datos.estatura} onChange={cambiar('estatura')} required />

        <CampoSelect id="actividadInput" label="Nivel de Actividad Física" className={col} value={datos.actividad} onChange={cambiar('actividad')} opciones={NIVELES_ACTIVIDAD} required />
        <CampoSelect id="restriccionesInput" label="Restricción Alimentaria" className={col} value={datos.restricciones} onChange={cambiar('restricciones')} opciones={RESTRICCIONES} required />

        <div className="col-12 mt-4">
          <Button disabled={ocupado} type="submit" variant="success" size="lg" className="w-100 fw-bold shadow-sm">Completar Registro</Button>
        </div>
      </div>
    </Form>
  );
}
