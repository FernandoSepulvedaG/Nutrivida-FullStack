// Pruebas de contrato del cliente Axios con un adaptador simulado (sin servidor).
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../src/utils/api.js';
import { listarProductosApi, buscarProductoApi, crearProductoApi, actualizarProductoApi, eliminarProductoApi } from '../src/utils/apiProductos.js';
const original = api.defaults.adapter;
afterEach(() => { api.defaults.adapter = original; });
const ejemplo = { id: 3, name: 'Plan Pérdida de Peso', price: 28000, categoria: 'Control Peso', calorias: 1600, descripcion: 'Plan de ejemplo' };
const respuesta = (config, data) => ({ config, data, status:200, statusText:'OK', headers:{} });
test('GET lista obtiene y adapta planes del backend', async () => {
  api.defaults.adapter = async config => { assert.equal(config.url, '/productos'); assert.equal(config.method,'get'); assert.equal(config.headers.Accept,'application/json'); return respuesta(config,[ejemplo]); };
  assert.deepEqual(await listarProductosApi(), [{id:3,nombre:'Plan Pérdida de Peso',precio:28000,categoria:'Control Peso',calorias:1600,descripcion:'Plan de ejemplo'}]);
});
test('GET detalle consulta por ID', async () => {
  api.defaults.adapter = async config => { assert.equal(config.url,'/productos/3'); return respuesta(config,ejemplo); };
  assert.equal((await buscarProductoApi(3)).nombre, ejemplo.name);
});
test('Producto inexistente (HTTP 404) entrega mensaje amigable', async () => {
  api.defaults.adapter = async config => { throw Object.assign(new Error('404'), {config,response:{status:404}}); };
  await assert.rejects(buscarProductoApi(999), /no existe en la base de datos/);
});
test('Backend apagado entrega mensaje de conexión', async () => {
  api.defaults.adapter = async () => { throw new Error('Network Error'); };
  await assert.rejects(listarProductosApi(), /Inicia el backend/);
});
test('Respuestas sin lista se rechazan', async () => {
  api.defaults.adapter = async config => respuesta(config,{id:1});
  await assert.rejects(listarProductosApi(), /no devolvió una lista/);
});
test('POST, PUT y DELETE usan métodos HTTP y campos del backend', async () => {
  const llamadas = [];
  api.defaults.adapter = async config => { llamadas.push([config.method,config.url,config.data ? JSON.parse(config.data) : null]); return respuesta(config,ejemplo); };
  const p = {nombre:ejemplo.name,precio:28000,categoria:'Control Peso',calorias:1600,descripcion:'Plan de ejemplo'};
  await crearProductoApi(p); await actualizarProductoApi(3,p); await eliminarProductoApi(3);
  assert.deepEqual(llamadas.map(c => c.slice(0,2)), [['post','/productos'],['put','/productos/3'],['delete','/productos/3']]);
  assert.equal(llamadas[0][2].name,p.nombre); assert.equal(llamadas[1][2].price,p.precio);
});
