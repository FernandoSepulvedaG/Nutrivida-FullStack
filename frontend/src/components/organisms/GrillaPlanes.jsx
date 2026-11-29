import React from 'react';
import TarjetaPlan from '../molecules/TarjetaPlan';

// Organismo: grilla responsiva de planes del catálogo
export default function GrillaPlanes({ planes, onAgregar }) {
  return (
    <div className="row g-4">
      {planes.length > 0 ? (
        planes.map(plan => <TarjetaPlan key={plan.id} plan={plan} onAgregar={onAgregar} />)
      ) : (
        <div className="col-12 text-center py-5">
          <p className="text-muted fs-5">No se encontraron planes que coincidan con la búsqueda.</p>
        </div>
      )}
    </div>
  );
}
