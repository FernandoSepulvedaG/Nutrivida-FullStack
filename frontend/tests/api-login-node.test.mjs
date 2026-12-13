import test, {beforeEach,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {api} from '../src/utils/api.js';
import {loginApi} from '../src/utils/apiAuth.js';
import {obtenerSesion,iniciarSesion} from '../src/utils/storage.js';
const original=api.defaults.adapter;
const token=(rol,correo)=>`header.${Buffer.from(JSON.stringify({roles:[rol],sub:correo,exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')}.signature`;
const ok=(config,data)=>({config,data,status:200,statusText:'OK',headers:{}});
beforeEach(()=>{const map=new Map();globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};});
afterEach(()=>{api.defaults.adapter=original;});
test('ADMIN 1234: no reenvía el token anterior',async()=>{
  iniciarSesion(token('USER','viejo@example.com'));
  api.defaults.adapter=async c=>{assert.equal(c.url,'/auth/login');assert.equal(c.headers.Authorization,undefined);assert.deepEqual(JSON.parse(c.data),{correo:'admin@nutri.cl',password:'1234'});return ok(c,{accessToken:token('ADMIN','admin@nutri.cl')});};
  assert.equal((await loginApi('admin@nutri.cl','1234')).rol,'ADMIN');
});
test('USER 1234: verifica perfil con JWT nuevo antes de guardar sesión',async()=>{
  const jwt=token('USER','paciente@nutri.cl');
  api.defaults.adapter=async c=>{if(c.url==='/auth/login')return ok(c,{accessToken:jwt});assert.equal(c.url,'/mi/perfil');assert.equal(c.headers.Authorization,`Bearer ${jwt}`);assert.equal(obtenerSesion(),null);return ok(c,{nombre:'Juan Pérez'});};
  assert.equal((await loginApi('paciente@nutri.cl','1234')).nombre,'Juan Pérez');
  assert.equal(obtenerSesion().rol,'USER');
});
test('Perfil inexistente: sin sesión parcial y mensaje específico',async()=>{
  api.defaults.adapter=async c=>{if(c.url==='/auth/login')return ok(c,{accessToken:token('USER','paciente@nutri.cl')});throw Object.assign(new Error('404'),{config:c,response:{status:404}});};
  await assert.rejects(loginApi('paciente@nutri.cl','1234'),/perfil de paciente vinculado/);assert.equal(obtenerSesion(),null);
});
test('Credenciales inválidas: no crea sesión',async()=>{
  api.defaults.adapter=async c=>{throw Object.assign(new Error('401'),{config:c,response:{status:401}});};
  await assert.rejects(loginApi('admin@nutri.cl','incorrecta'),/Credenciales incorrectas/);assert.equal(obtenerSesion(),null);
});
