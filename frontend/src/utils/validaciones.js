// Validaciones de formularios (devuelven un mensaje de error o '' si todo está bien)

export const validarLogin = ({ email, password }) => {
  if (!email.includes('@') || password.length < 4) {
    return 'Ingresa un correo válido y una contraseña de al menos 4 caracteres.';
  }
  return '';
};

export const validarRegistro = (datos, usuariosRegistrados = []) => {
  const { nombre, apellido, email, password, confirmPass, peso, estatura } = datos;
  if (!nombre.trim() || !apellido.trim()) return 'Nombre y apellido son obligatorios.';
  if (!email.includes('@')) return 'Correo electrónico inválido.';
  if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
  if (new TextEncoder().encode(password).length > 72) return 'La contraseña no puede superar 72 bytes.';
  if (password !== confirmPass) return 'Las contraseñas no coinciden.';
  if (Number(peso) < 20 || Number(peso) > 300) return 'El peso debe estar entre 20 y 300 kg.';
  if (Number(estatura) < 100 || Number(estatura) > 250) return 'La estatura debe estar entre 100 y 250 cm.';
  if (usuariosRegistrados.some(u => u.correo === email)) return 'Este correo electrónico ya se encuentra registrado.';
  return '';
};

export const validarPlan = ({ nombre, categoria, calorias, precio }) => {
  if (!nombre.trim() || !categoria.trim()) return 'Nombre y categoría son obligatorios.';
  if (Number(calorias) < 1000 || Number(calorias) > 5000) return 'La meta calórica debe estar entre 1000 y 5000 kcal.';
  if (Number(precio) <= 0) return 'El precio debe ser mayor a 0.';
  return '';
};
