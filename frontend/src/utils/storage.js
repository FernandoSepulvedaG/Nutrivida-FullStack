import { PLANES_INICIALES } from '../data/planes.js';

// Claves usadas en localStorage
export const CLAVES = {
  sesion: 'proyecto_sesion',
  usuarios: 'proyecto_usuarios',
  carrito: 'proyecto_carrito',
  planes: 'proyecto_planes'
};

export const leer = (clave, porDefecto = null) => {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return valor ?? porDefecto;
  } catch {
    return porDefecto;
  }
};

export const guardar = (clave, valor) => localStorage.setItem(clave, JSON.stringify(valor));

// El JWT es la fuente de los roles de la interfaz; Spring Security valida su firma.
export const leerClaims = (token) => {
  try {
    const partes = token.split('.');
    if (partes.length !== 3) return null;
    const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(base64), c => c.charCodeAt(0))));
  } catch { return null; }
};

export const cerrarSesion = () => {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(CLAVES.sesion);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('sessionUpdated'));
};

// Valida la estructura y expiración antes de persistir; el backend valida la firma.
export const interpretarSesion = (accessToken, nombre) => {
  const claims = leerClaims(accessToken);
  const roles = claims?.roles;
  const rol = Array.isArray(roles) ? (roles.includes('ADMIN') ? 'ADMIN' : roles.includes('USER') ? 'USER' : null) : null;
  if (!rol || typeof claims.sub !== 'string' || !claims.sub || !Number.isFinite(claims.exp) || claims.exp * 1000 <= Date.now()) return null;
  return { accessToken, nombre: nombre || claims.sub, correo: claims.sub, rol, exp: claims.exp };
};

export const obtenerSesion = () => {
  if (typeof localStorage === 'undefined') return null;
  const guardada = leer(CLAVES.sesion);
  if (!guardada) return null;
  const sesion = interpretarSesion(guardada.accessToken, guardada.nombre);
  if (!sesion) localStorage.removeItem(CLAVES.sesion);
  return sesion;
};

export const iniciarSesion = (accessToken, nombre) => {
  const sesion = interpretarSesion(accessToken, nombre);
  if (!sesion) throw new Error('El servidor no devolvió un token JWT válido para iniciar la sesión.');
  guardar(CLAVES.sesion, { accessToken, nombre });
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('sessionUpdated'));
  return sesion;
};

// Devuelve el catálogo guardado o inicializa el catálogo base
export const obtenerPlanes = () => {
  const guardados = leer(CLAVES.planes, []);
  if (guardados.length > 0) return guardados;
  guardar(CLAVES.planes, PLANES_INICIALES);
  return PLANES_INICIALES;
};

// Avisa al Navbar que el carrito cambió (actualiza el contador)
export const notificarCarrito = () => window.dispatchEvent(new Event('cartUpdated'));

export const guardarCarrito = (items) => {
  guardar(CLAVES.carrito, items);
  notificarCarrito();
};

// Agrega un plan al carrito; si ya existe, acumula la cantidad
export const agregarPlanAlCarrito = (plan, cantidad = 1) => {
  const carrito = leer(CLAVES.carrito, []);
  const existe = carrito.find(item => item.id === plan.id);
  const nuevoCarrito = existe
    ? carrito.map(item => (item.id === plan.id ? { ...item, cantidad: item.cantidad + cantidad } : item))
    : [...carrito, { ...plan, cantidad }];
  guardarCarrito(nuevoCarrito);
  return nuevoCarrito;
};

// Lista de planes de un usuario (compatible con datos antiguos que solo tenían planAsignado)
export const planesDeUsuario = (usuario) =>
  usuario?.planes || (usuario?.planAsignado ? [usuario.planAsignado] : []);

// Actualiza los planes de un usuario en la sesión y en el registro global
export const actualizarPlanesUsuario = (correo, nuevosPlanes) => {
  const cambios = {
    planes: nuevosPlanes,
    planAsignado: nuevosPlanes.length > 0 ? nuevosPlanes[nuevosPlanes.length - 1] : 'Sin plan activo'
  };

  const usuarios = leer(CLAVES.usuarios, []);
  guardar(CLAVES.usuarios, usuarios.map(u => (u.correo === correo ? { ...u, ...cambios } : u)));

  const sesion = obtenerSesion();
  if (sesion && sesion.correo === correo) {
    guardar(CLAVES.sesion, { ...sesion, ...cambios });
  }
  return cambios;
};
