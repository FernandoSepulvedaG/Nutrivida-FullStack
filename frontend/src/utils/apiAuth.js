import { api } from './api.js';
import { iniciarSesion, cerrarSesion, interpretarSesion } from './storage.js';
import { miPerfilApi } from './apiClientes.js';
export const registrarApi = async datos => (await api.post('/auth/registro', {
  correo: datos.email.trim(), password: datos.password,
  perfil: { nombre: `${datos.nombre.trim()} ${datos.apellido.trim()}`, fechaNacimiento: datos.fechaNacimiento || null,
    peso: Number(datos.peso), estatura: Number(datos.estatura), actividad: datos.actividad, restricciones: datos.restricciones },
})).data;
export async function loginApi(email, password) {
  cerrarSesion();
  const { data } = await api.post('/auth/login', { correo: email.trim(), password });
  const sesion = interpretarSesion(data?.accessToken);
  if (!sesion) throw new Error('El servidor no devolvió un token JWT válido para iniciar la sesión.');
  if (sesion.rol === 'ADMIN') return iniciarSesion(sesion.accessToken, 'Nutricionista');
  try {
    const perfil = await miPerfilApi(sesion.accessToken);
    return iniciarSesion(sesion.accessToken, perfil.nombre);
  } catch (error) {
    cerrarSesion();
    if (error.status === 404) throw new Error('La cuenta existe, pero no tiene un perfil de paciente vinculado. Revisa la base de datos y el perfil demo.');
    throw error;
  }
}
