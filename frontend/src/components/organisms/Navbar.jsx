import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logoImg from '../../assets/img/logo.png';
import Boton from '../atoms/Boton';
import { CLAVES, leer, obtenerSesion, cerrarSesion as eliminarSesion } from '../../utils/storage';

// Organismo: barra de navegación responsiva con contador del carrito
export default function Navbar() {
  const navigate = useNavigate();
  const usuario = obtenerSesion();

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cantidadCarrito, setCantidadCarrito] = useState(0);

  // Calcula la cantidad total de productos acumulados en el carrito
  const actualizarContadorCarrito = () => {
    const carrito = leer(CLAVES.carrito, []);
    setCantidadCarrito(carrito.reduce((acc, item) => acc + (item.cantidad || 1), 0));
  };

  useEffect(() => {
    actualizarContadorCarrito();
    window.addEventListener('cartUpdated', actualizarContadorCarrito);
    window.addEventListener('storage', actualizarContadorCarrito);
    return () => {
      window.removeEventListener('cartUpdated', actualizarContadorCarrito);
      window.removeEventListener('storage', actualizarContadorCarrito);
    };
  }, []);

  const toggleMenu = () => setMenuAbierto(!menuAbierto);
  const cerrarMenu = () => setMenuAbierto(false);

  const cerrarSesion = () => {
    eliminarSesion();
    setMenuAbierto(false);
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3 mb-4 shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold" to="/" onClick={cerrarMenu}>
          <img src={logoImg} alt="Logo NutriVida" style={{ height: '40px', width: 'auto' }} />
          <span>NutriVida</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={toggleMenu}
          aria-controls="navbarNav"
          aria-expanded={menuAbierto}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${menuAbierto ? 'show' : ''}`} id="navbarNav">
          <ul className="navbar-nav me-auto my-2 my-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/" onClick={cerrarMenu}>Inicio</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/productos" onClick={cerrarMenu}>Catálogo / Planes</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link d-inline-flex align-items-center position-relative" to="/carrito" onClick={cerrarMenu}>
                <span>Carrito 🛒</span>
                {cantidadCarrito > 0 && (
                  <span className="badge bg-danger rounded-pill ms-2">{cantidadCarrito}</span>
                )}
              </Link>
            </li>
            {usuario && usuario.rol === 'ADMIN' && (
              <li className="nav-item">
                <Link className="nav-link text-warning fw-semibold" to="/admin" onClick={cerrarMenu}>
                  Vista Nutricionista
                </Link>
              </li>
            )}
          </ul>

          <ul className="navbar-nav align-items-lg-center gap-2">
            {usuario ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-info fw-semibold" to={usuario.rol === 'ADMIN' ? '/admin' : '/perfil'} onClick={cerrarMenu}>
                    Hola, {usuario.nombre || 'Usuario'}
                  </Link>
                </li>
                <li className="nav-item">
                  <Boton variant="danger" className="btn-sm w-100 w-lg-auto fw-bold px-3" onClick={cerrarSesion}>
                    Cerrar Sesión
                  </Boton>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login" onClick={cerrarMenu}>Iniciar Sesión</Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary btn-sm w-100 w-lg-auto fw-bold" to="/registro" onClick={cerrarMenu}>
                    Registrarse
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
