// Ejecutar SOLO contra una BD académica de pruebas. Crea registros temporales y los elimina al terminar.
import assert from 'node:assert/strict';
const base = process.env.NUTRIVIDA_PROXY || 'http://localhost:5173/api';
if (!process.argv.includes('--confirmar-bd-prueba')) {
  console.error('Usa npm run test:examen -- --confirmar-bd-prueba únicamente en una BD académica de pruebas.');
  process.exit(2);
}
const sufijo = `${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
const correo = `examen-${sufijo}@example.com`;
const password = 'Examen1234!';
let admin, paciente, producto, cliente, clienteCrud, venta, compra;
async function req(path, status, method='GET', data, token) {
  const response = await fetch(base+path, {method, headers:{Accept:'application/json', ...(data!==undefined?{'Content-Type':'application/json'}:{}), ...(token?{Authorization:`Bearer ${token}`}:{})}, ...(data!==undefined?{body:JSON.stringify(data)}:{}), signal:AbortSignal.timeout(15000)});
  const raw=await response.text(); let body=null; try { body=JSON.parse(raw); } catch {}
  assert.equal(response.status,status,`${method} ${path}: HTTP ${response.status}, esperado ${status}. ${body?.error||''}`);
  console.log(`OK ${method} ${path} -> ${status}`);
  return body;
}
const login=async(c,p)=>{const r=await req('/auth/login',200,'POST',{correo:c,password:p}); assert.equal(r.tokenType,'Bearer'); assert.equal(r.accessToken.split('.').length,3); return r.accessToken;};
const cleanupErrors=[];
async function clean(path,id){if(id==null)return;try{await req(`${path}/${id}`,204,'DELETE',undefined,admin);}catch(e){cleanupErrors.push(`${path}/${id}: ${e.message}`);}}
let fallo;
try {
  admin=await login('admin@nutri.cl','1234');
  const demo=await login('paciente@nutri.cl','1234');
  assert.equal((await req('/mi/perfil',200,'GET',undefined,demo)).correo,'paciente@nutri.cl');
  await req('/clientes',403,'GET',undefined,demo);
  await req('/mi/perfil',403,'GET',undefined,admin);
  await req('/auth/login',401,'POST',{correo:'admin@nutri.cl',password:'incorrecta'});
  await req('/clientes',401);
  await req('/productos',200);
  const p={name:`Plan examen ${sufijo}`,price:20000,categoria:'Salud',calorias:1800,descripcion:'Temporal para pruebas'};
  producto=(await req('/productos',201,'POST',p,admin)).id;
  assert.equal((await req(`/productos/${producto}`,200)).name,p.name);
  assert.equal((await req(`/productos/${producto}`,200,'PUT',{...p,price:21000},admin)).price,21000);
  const c={nombre:'Cliente CRUD examen',correo:`crud-${sufijo}@example.com`,peso:70,estatura:170,actividad:'Moderado',restricciones:'Ninguna'};
  clienteCrud=(await req('/clientes',201,'POST',c,admin)).id;
  assert.equal((await req(`/clientes/${clienteCrud}`,200,'GET',undefined,admin)).correo,c.correo);
  assert.equal((await req(`/clientes/${clienteCrud}`,200,'PUT',{...c,nombre:'Cliente actualizado'},admin)).nombre,'Cliente actualizado');
  const v={clienteId:clienteCrud,productoId:producto,cantidad:2,total:1};
  const creada=await req('/ventas',201,'POST',v,admin); venta=creada.id; assert.equal(Number(creada.total),42000);
  assert.equal((await req(`/ventas/${venta}`,200,'GET',undefined,admin)).cantidad,2);
  assert.equal(Number((await req(`/ventas/${venta}`,200,'PUT',{...v,cantidad:3},admin)).total),63000);
  await req('/auth/registro',400,'POST',{correo,password:'1234'});
  await req('/auth/registro',201,'POST',{correo,password,perfil:{nombre:'Paciente examen',peso:70,estatura:170,actividad:'Moderado',restricciones:'Ninguna'}});
  paciente=await login(correo,password);
  const perfil=await req('/mi/perfil',200,'GET',undefined,paciente); cliente=perfil.id;
  assert.equal(perfil.correo,correo);
  await req('/mi/perfil',200,'PUT',{nombre:'Paciente examen actualizado',correo,peso:71,estatura:170},paciente);
  const resultado=await req('/mi/compras',201,'POST',{lineas:[{productoId:producto,cantidad:2}]},paciente); compra=resultado[0].id;
  assert.equal(Number(resultado[0].total),42000);
  assert.ok((await req('/mi/ventas',200,'GET',undefined,paciente)).some(x=>x.id===compra));
  assert.ok((await req('/mi/planes',200,'GET',undefined,paciente)).some(x=>x.id===producto));
  await req(`/mi/planes/${producto}`,204,'DELETE',undefined,paciente);
  assert.ok(!(await req('/mi/planes',200,'GET',undefined,paciente)).some(x=>x.id===producto));
  await req(`/clientes/${cliente}/planes/${producto}`,204,'PUT',undefined,admin);
  await req(`/clientes/${cliente}/planes/${producto}`,204,'DELETE',undefined,admin);
  await req('/ventas',200,'GET',undefined,admin);
  await req('/clientes',200,'GET',undefined,admin);
} catch(e){fallo=e; console.error('FALLO:',e.message);}
finally {
  if(admin){
    // Si falló después de registrar y antes de leer perfil, localizar solo el correo temporal.
    if(!cliente){try{const lista=await req('/clientes',200,'GET',undefined,admin);cliente=lista.find(x=>x.correo===correo)?.id;}catch(e){cleanupErrors.push(e.message);}}
    // Si la respuesta de compra se perdió, localizar únicamente ventas de nuestros registros temporales.
    try{const lista=await req('/ventas',200,'GET',undefined,admin);for(const x of lista.filter(x=>producto!=null&&x.productoId===producto&&[cliente,clienteCrud].filter(Boolean).includes(x.clienteId))){await clean('/ventas',x.id);}}catch(e){cleanupErrors.push(e.message);}
    await clean('/clientes',cliente); await clean('/clientes',clienteCrud); await clean('/productos',producto);
    if(!cleanupErrors.length && producto!=null) await req(`/productos/${producto}`,404).catch(e=>cleanupErrors.push(e.message));
  }
  if(cleanupErrors.length) console.error('Revisar limpieza manual de registros temporales', {correo,producto,cliente,clienteCrud,venta,compra,cleanupErrors});
  if(fallo||cleanupErrors.length) process.exitCode=1;
  else console.log('APROBADO: login, roles, CRUD de las tres entidades, registro, perfil, compra y limpieza. Falta verificar UI y persistencia tras reinicio.');
}
