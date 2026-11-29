import React from 'react';
import Form from 'react-bootstrap/Form';

// Molécula: etiqueta + input (React Bootstrap)
export default function CampoFormulario({ id, label, type = 'text', value, onChange, placeholder, required = false, className = '', ...props }) {
  return (
    <Form.Group controlId={id} className={className}>
      <Form.Label className="fw-semibold">{label}{required && ' *'}</Form.Label>
      <Form.Control
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        {...props}
      />
    </Form.Group>
  );
}
