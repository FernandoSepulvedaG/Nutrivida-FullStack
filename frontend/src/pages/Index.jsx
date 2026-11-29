import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/organisms/Layout';
import HeroInicio from '../components/organisms/HeroInicio';
import SeccionVideo from '../components/organisms/SeccionVideo';
import TarjetaAcceso from '../components/molecules/TarjetaAcceso';
import { obtenerSesion } from '../utils/storage';

// Página: Inicio
export default function Index() {
  const navigate = useNavigate();
  const usuario = obtenerSesion();

  const handleAccesoPaciente = () => navigate(usuario ? '/perfil' : '/login');

  return (
    <Layout>
      <div className="container my-4">
        <HeroInicio
          textoAcceso={usuario ? '👤 Ir a Mi Perfil' : '🔒 Iniciar Sesión para Seguimiento'}
          onAcceso={handleAccesoPaciente}
        />
        <SeccionVideo />
        <div className="row text-center mt-4">
          <TarjetaAcceso titulo="Planes Nutricionales" texto="Especializados para deporte, metabolismo, vegetariano y control de peso.">
            <Link to="/productos" className="btn btn-outline-primary mt-auto">Explorar Catálogo</Link>
          </TarjetaAcceso>
          <TarjetaAcceso titulo="Seguimiento Paciente" texto="Revisa tus avances y estado de tu plan (requiere inicio de sesión).">
            <button onClick={handleAccesoPaciente} className="btn btn-outline-success mt-auto">
              {usuario ? 'Ver Mi Perfil' : 'Iniciar Sesión'}
            </button>
          </TarjetaAcceso>
          <TarjetaAcceso titulo="Atención Nutricionista" texto="Gestión de consultas y control de pacientes para el profesional.">
            <Link to="/login" className="btn btn-outline-dark mt-auto">Acceso Profesional</Link>
          </TarjetaAcceso>
        </div>
      </div>
    </Layout>
  );
}
