import axios from 'axios';
import { obtenerSesion, cerrarSesion } from './storage.js';

export const api = axios.create({
  baseURL: import.meta.env?.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use(config => {
  const sesion = obtenerSesion();
  const catalogoPublico = config.method?.toLowerCase() === 'get' && /^\/productos(?:\/|$)/.test(config.url || '');
  if (config.url?.startsWith('/auth/') || catalogoPublico) {
    delete config.headers.Authorization;
  } else if (sesion && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${sesion.accessToken}`;
  }
  return config;
});

api.interceptors.response.use(response => response, error => {
  if (axios.isCancel(error)) {
    const cancelado = new Error('Solicitud cancelada'); cancelado.name = 'AbortError';
    return Promise.reject(cancelado);
  }
  const status = error.response?.status;
  const auth = error.config?.url?.startsWith('/auth/');
  if (status === 401 && !auth && error.config?.headers?.Authorization === `Bearer ${obtenerSesion()?.accessToken}`) cerrarSesion();
  const mensaje = error.response?.data?.error || ({
    400: 'Revisa los datos ingresados.',
    401: auth ? 'Credenciales incorrectas.' : 'La sesión no es válida. Inicia sesión nuevamente.',
    403: 'No tienes permiso para realizar esta operación.',
    404: 'El registro no existe en la base de datos.',
    409: 'Los datos entran en conflicto con un registro existente.',
    500: 'Error interno de Spring Boot. Revisa la consola del backend.',
    502: 'El proxy no pudo conectar con Spring Boot en el puerto 8080.',
    503: 'Spring Boot no está disponible. Revisa la consola del backend.',
  })[status] || (status ? `Error de API: ${status}. Revisa Spring Boot.` : 'No se pudo conectar con Spring Boot. Inicia el backend en el puerto 8080.');
  const resultado = new Error(mensaje); resultado.status = status;
  return Promise.reject(resultado);
});
