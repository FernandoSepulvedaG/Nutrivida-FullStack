import React, { useState } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import CampoFormulario from '../molecules/CampoFormulario';

// Organismo: formulario de inicio de sesión (React Bootstrap)
export default function FormularioLogin({ onIngresar, ocupado = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onIngresar({ email, password });
  };

  return (
    <Form onSubmit={handleSubmit}>
      <CampoFormulario id="loginEmail" label="Correo Electrónico" type="email" className="mb-3"
        placeholder="ej: paciente@nutri.cl" value={email} onChange={setEmail} required />
      <CampoFormulario id="loginPassword" label="Contraseña" type="password" className="mb-3"
        placeholder="****" value={password} onChange={setPassword} required />
      <Button disabled={ocupado} type="submit" variant="primary" className="w-100 fw-bold">Ingresar</Button>
    </Form>
  );
}
