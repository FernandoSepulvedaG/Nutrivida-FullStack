import { api } from './api.js';
export const listarVentasApi = async () => (await api.get('/ventas')).data;
export const buscarVentaApi = async id => (await api.get(`/ventas/${id}`)).data;
export const crearVentaApi = async datos => (await api.post('/ventas', datos)).data;
export const actualizarVentaApi = async (id, datos) => (await api.put(`/ventas/${id}`, datos)).data;
export const eliminarVentaApi = id => api.delete(`/ventas/${id}`);
export const misVentasApi = async () => (await api.get('/mi/ventas')).data;
export const comprarApi = async items => (await api.post('/mi/compras', { lineas: items.map(i => ({ productoId: i.id, cantidad: i.cantidad })) })).data;
