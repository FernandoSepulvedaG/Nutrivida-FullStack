import React from 'react';
import { Link } from 'react-router-dom';

const bannerNutricion = 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1000&auto=format&fit=crop';

// Organismo: banner principal de la portada
export default function HeroInicio({ textoAcceso, onAcceso }) {
  return (
    <div className="p-4 p-md-5 mb-4 rounded-3 text-center bg-white shadow-sm">
      <h1 className="display-4 fw-bold text-dark">Bienvenido a NutriVida</h1>
      <p className="fs-5 text-muted col-md-8 mx-auto">
        Planes nutricionales personalizados, asesoría profesional y seguimiento continuo para tus objetivos de salud.
      </p>
      <div className="my-4 text-center">
        <img
          src={bannerNutricion}
          alt="Nutrición y Salud NutriVida"
          className="img-fluid rounded shadow-sm"
          style={{ maxHeight: '350px', width: '100%', objectFit: 'cover' }}
        />
      </div>
      <div className="d-flex justify-content-center gap-3 flex-wrap mt-3">
        <Link to="/productos" className="btn btn-primary btn-lg px-4">Ver Planes y Productos</Link>
        <button onClick={onAcceso} className="btn btn-outline-success btn-lg px-4">{textoAcceso}</button>
      </div>
    </div>
  );
}
