// Prueba de humo REAL, sin mocks ni dependencias npm. Backend y Vite deben estar activos.
// No modifica productos, clientes ni ventas. No imprime tokens ni claves.
import assert from 'node:assert/strict';
const directo = process.env.NUTRIVIDA_API || 'http://127.0.0.1:8080/api';
const proxy = process.env.NUTRIVIDA_PROXY || 'http://localhost:5173/api';
async function request(base, path, esperado, {method='GET', body, token}={}) {
  let res;
  try {
    res = await fetch(base + path, {method, headers: {Accept:'application/json', ...(body ? {'Content-Type':'application/json'} : {}), ...(token ? {Authorization:`Bearer ${token}`} : {})}, ...(body ? {body:JSON.stringify(body)} : {}), signal:AbortSignal.timeout(10000)});
  } catch (e) { throw new Error(`${base}${path}: sin conexión (${e.cause?.message || e.message}). Inicia el servidor correspondiente.`); }
  const texto = await res.text();
  let data;
  try { data=JSON.parse(texto); } catch { data=null; }
  assert.equal(res.status, esperado, `${method} ${base}${path}: HTTP ${res.status}, esperado ${esperado}. ${data?.error || ''}`);
  return data;
}
async function login(base, correo, rol, tokenAnterior) {
  const data=await request(base,'/auth/login',200,{method:'POST',body:{correo,password:'1234'},token:tokenAnterior});
  assert.equal(data?.tokenType,'Bearer','Falta tokenType Bearer');
  assert.ok(typeof data?.accessToken==='string' && data.accessToken.split('.').length===3,'No hay JWT');
  const claims=JSON.parse(Buffer.from(data.accessToken.split('.')[1],'base64url').toString());
  assert.ok(claims.roles.includes(rol),'Rol incorrecto');
  assert.ok(claims.exp*1000>Date.now(),'Token vencido');
  console.log(`OK ${base}: ${correo} -> JWT ${rol}`);
  return data.accessToken;
}
async function verificar(base) {
  const admin=await login(base,'admin@nutri.cl','ADMIN','token-anterior-invalido');
  const paciente=await login(base,'paciente@nutri.cl','USER');
  assert.ok(Array.isArray(await request(base,'/clientes',200,{token:admin})));
  assert.ok(Array.isArray(await request(base,'/productos',200)));
  assert.ok(Array.isArray(await request(base,'/ventas',200,{token:admin})));
  const perfil=await request(base,'/mi/perfil',200,{token:paciente});
  assert.equal(perfil.correo.toLowerCase(),'paciente@nutri.cl');
  await request(base,'/clientes',403,{token:paciente});
  await request(base,'/mi/perfil',403,{token:admin});
  await request(base,'/clientes',401,{token:'token-anterior-invalido'});
  await request(base,'/auth/login',401,{method:'POST',body:{correo:'admin@nutri.cl',password:'incorrecta'}});
  console.log(`OK ${base}: permisos, perfil, catálogo y rechazo de contraseña/token incorrectos`);
}
try {
  await verificar(directo);
  await verificar(proxy);
  console.log('APROBADO: autenticación y autorización por API directa y proxy Vite. Falta verificar interfaz visual y persistencia manual.');
} catch (error) { console.error('FALLO:',error.message); process.exitCode=1; }
