import { api } from './api.js';
import { iniciarSesion, cerrarSesion } from './storage.js';
import { miPerfilApi } from './apiClientes.js';
export const registrarApi = async datos => (await api.post('/auth/registro', {
  correo: datos.email.trim(), password: datos.password,
  perfil: { nombre: `${datos.nombre.trim()} ${datos.apellido.trim()}`, fechaNacimiento: datos.fechaNacimiento || null,
    peso: Number(datos.peso), estatura: Number(datos.estatura), actividad: datos.actividad, restricciones: datos.restricciones },
})).data;
export async function loginApi(email, password) {
  const { data } = await api.post('/auth/login', { correo: email.trim(), password });
  const sesion = iniciarSesion(data.accessToken);
  if (sesion.rol === 'ADMIN') return iniciarSesion(data.accessToken, sesion.correo === 'admin@nutri.cl' ? 'Dra. María Nutricionista' : 'Nutricionista');
  try { const perfil = await miPerfilApi(); return iniciarSesion(data.accessToken, perfil.nombre); }
  catch (error) { cerrarSesion(); throw error; }
}
