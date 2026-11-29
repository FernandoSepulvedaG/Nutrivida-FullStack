import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/organisms/Layout';
import FormularioRegistro from '../components/organisms/FormularioRegistro';
import Alerta from '../components/atoms/Alerta';
import { registrarApi, loginApi } from '../utils/apiAuth';
import { validarRegistro } from '../utils/validaciones';

// Página: Registro de paciente
export default function Registro() {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [ocupado, setOcupado] = useState(false);
  const handleRegistro = async (datos) => {
    if (ocupado) return;
    const errorValidacion = validarRegistro(datos);
    setError(errorValidacion);
    if (errorValidacion) return;
    setOcupado(true);
    let registrada = false;
    try {
      await registrarApi(datos); registrada = true;
      await loginApi(datos.email, datos.password);
      navigate('/perfil');
    } catch (err) { setError(registrada ? `Cuenta creada. Inicia sesión: ${err.message}` : err.message); }
    finally { setOcupado(false); }
  };

  return (
    <Layout>
      <div className="container my-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8">
            <div className="card shadow-sm border-0 p-4 p-md-5">
              <h2 className="text-center fw-bold mb-2">Registro de Paciente</h2>
              <Alerta className="text-center mb-4">{error}</Alerta>
              <FormularioRegistro onRegistrar={handleRegistro} ocupado={ocupado} />
              <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                <Link to="/login" className="text-decoration-none fw-semibold">&larr; Iniciar Sesión</Link>
                <Link to="/" className="text-decoration-none text-secondary">Ir al Inicio</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
