import { api } from './api.js';

export function mapearProducto(p) {
  return {
    id: p.id,
    nombre: p.name || 'Plan sin nombre',
    precio: Number(p.price ?? 0),
    categoria: p.categoria || 'General',
    calorias: Number(p.calorias ?? 0),
    descripcion: p.descripcion || 'Plan nutricional creado en Spring Boot.',
  };
}
const payload = p => ({ name: p.nombre, price: Number(p.precio), categoria: p.categoria,
  calorias: Number(p.calorias), descripcion: p.descripcion || `Plan personalizado de ${p.calorias} kcal enfocado en ${p.categoria}.` });

export async function listarProductosApi(signal) {
  const { data } = await api.get('/productos', { signal });
  if (!Array.isArray(data)) throw new Error('La API no devolvió una lista de productos.');
  return data.map(mapearProducto);
}
export async function buscarProductoApi(id, signal) {
  if (!id) throw new Error('No se indicó el ID del producto.');
  try { return mapearProducto((await api.get(`/productos/${encodeURIComponent(id)}`, { signal })).data); }
  catch (error) { if (error.status === 404) throw new Error('Este plan no existe en la base de datos.'); throw error; }
}
export const crearProductoApi = async p => mapearProducto((await api.post('/productos', payload(p))).data);
export const actualizarProductoApi = async (id, p) => mapearProducto((await api.put(`/productos/${id}`, payload(p))).data);
export const eliminarProductoApi = id => api.delete(`/productos/${id}`);
