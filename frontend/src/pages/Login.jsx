import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/organisms/Layout';
import FormularioLogin from '../components/organisms/FormularioLogin';
import Alerta from '../components/atoms/Alerta';
import { loginApi } from '../utils/apiAuth';
import { validarLogin } from '../utils/validaciones';

// Página: Inicio de sesión
export default function Login() {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [ocupado, setOcupado] = useState(false);
  const handleLogin = async ({ email, password }) => {
    if (ocupado) return;
    const errorValidacion = validarLogin({ email, password });
    if (errorValidacion) return setError(errorValidacion);
    setOcupado(true); setError('');
    try {
      const sesion = await loginApi(email, password);
      navigate(sesion.rol === 'ADMIN' ? '/admin' : '/perfil');
    } catch (err) { setError(err.message); }
    finally { setOcupado(false); }
  };

  return (
    <Layout>
      <div className="container my-5" style={{ maxWidth: '450px' }}>
        <div className="card p-4 shadow-sm border-0">
          <h3 className="text-center mb-4 fw-bold">Iniciar Sesión</h3>
          <Alerta className="text-center py-2">{error}</Alerta>
          <FormularioLogin onIngresar={handleLogin} ocupado={ocupado} />
          <div className="mt-4 p-3 bg-light rounded text-muted small">
            <strong>Credenciales de prueba:</strong><br />
            • <b>Nutricionista:</b> admin@nutri.cl / 1234<br />
            • <b>Paciente:</b> paciente@nutri.cl / 1234
          </div>
          <p className="text-center mt-3 mb-0">
            ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
