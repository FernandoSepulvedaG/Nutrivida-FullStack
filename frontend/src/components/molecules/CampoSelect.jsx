import React from 'react';
import Form from 'react-bootstrap/Form';

// Molécula: etiqueta + lista desplegable (React Bootstrap)
export default function CampoSelect({ id, label, value, onChange, opciones, required = false, className = '' }) {
  return (
    <Form.Group controlId={id} className={className}>
      <Form.Label className="fw-semibold">{label}{required && ' *'}</Form.Label>
      <Form.Select value={value} onChange={(e) => onChange(e.target.value)} required={required}>
        {opciones.map(op => <option key={op} value={op}>{op}</option>)}
      </Form.Select>
    </Form.Group>
  );
}
