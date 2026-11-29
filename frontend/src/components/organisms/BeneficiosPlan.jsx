import React from 'react';
import BeneficioItem from '../molecules/BeneficioItem';

const BENEFICIOS = [
  { icono: '🍎', titulo: 'Pauta Nutricional 100% Personalizada', texto: 'Menús adaptados a tus gustos, horarios e intolerancias.' },
  { icono: '📲', titulo: 'Soporte Continuo por Chat', texto: 'Atención directa con tu nutricionista certificado.' }
];

// Organismo: lista de beneficios del programa
export default function BeneficiosPlan() {
  return (
    <div className="mt-5 pt-4 border-top">
      <h4 className="fw-bold text-dark mb-4">📋 ¿Qué incluye tu programa NutriVida?</h4>
      <div className="row g-3">
        {BENEFICIOS.map(b => <BeneficioItem key={b.titulo} {...b} />)}
      </div>
    </div>
  );
}
