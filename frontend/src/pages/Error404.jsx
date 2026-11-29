import React from 'react';
import { Link } from 'react-router-dom';

// Página: Error 404
export default function Error404() {
  return (
    <div className="container text-center py-5">
      <h1 className="display-1 text-danger">404</h1>
      <h2>Página no encontrada</h2>
      <p className="lead">La ruta a la que intentas acceder no existe.</p>
      <Link to="/" className="btn btn-primary mt-3">Volver a la Página Principal</Link>
    </div>
  );
}
