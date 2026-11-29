import React from 'react';
import nutriVideo from '../../assets/video/nutri-vida.mp4';

// Organismo: sección con el video de presentación
export default function SeccionVideo() {
  return (
    <div className="my-5 p-4 bg-white rounded shadow-sm text-center">
      <h3 className="mb-3 text-dark fw-bold">Conoce Nuestro Método NutriVida</h3>
      <div className="ratio ratio-16x9 mx-auto" style={{ maxWidth: '800px' }}>
        <video controls className="rounded shadow-sm">
          <source src={nutriVideo} type="video/mp4" />
          Tu navegador no soporta la reproducción de video.
        </video>
      </div>
    </div>
  );
}
