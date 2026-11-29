import React from 'react';

// Organismo: pie de página
export default function Footer() {
  return (
    <footer className="bg-dark text-light text-center py-4 mt-5">
      <div className="container">
        <p className="mb-1">&copy; {new Date().getFullYear()} NutriVida - Todos los derechos reservados.</p>
        <small className="text-muted">Evaluación 2 - Desarrollo Fullstack II</small>
      </div>
    </footer>
  );
}
