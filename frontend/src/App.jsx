import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Index from './pages/Index';
import Productos from './pages/Productos';
import Producto from './pages/Producto';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Carrito from './pages/Carrito';
import Perfil from './pages/Perfil';
import PanelControl from './pages/PanelControl';
import Error404 from './pages/Error404';
import { obtenerSesion } from './utils/storage';

// Protege rutas privadas: exige sesión en localStorage y, si se indica, un rol específico
export const RutaProtegida = ({ children, rol }) => {
  const sesion = obtenerSesion();
  if (!sesion) return <Navigate to="/login" replace />;
  if (rol && sesion.rol !== rol) return <Navigate to={sesion.rol === 'ADMIN' ? '/admin' : '/perfil'} replace />;
  return children;
};

export default function App() {
  // Reevalúa rutas al expirar el token, cerrar sesión o cambiar de pestaña.
  const [, refrescar] = useState(0);
  useEffect(() => {
    const cambio = () => refrescar(n => n + 1);
    const intervalo = window.setInterval(cambio, 15000);
    window.addEventListener('sessionUpdated', cambio);
    window.addEventListener('storage', cambio);
    return () => { window.clearInterval(intervalo); window.removeEventListener('sessionUpdated', cambio); window.removeEventListener('storage', cambio); };
  }, []);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/producto" element={<Producto />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/perfil" element={<RutaProtegida rol="USER"><Perfil /></RutaProtegida>} />
        <Route path="/admin" element={<RutaProtegida rol="ADMIN"><PanelControl /></RutaProtegida>} />
        <Route path="*" element={<Error404 />} />
      </Routes>
    </BrowserRouter>
  );
}
