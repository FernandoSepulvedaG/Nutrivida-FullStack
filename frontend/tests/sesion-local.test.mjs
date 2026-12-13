// Pruebas de lógica pura, ejecutables aun sin instalar npm.
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarSesion, obtenerSesion, cerrarSesion, interpretarSesion, CLAVES } from '../src/utils/storage.js';
import { validarRegistro, validarLogin, validarPlan } from '../src/utils/validaciones.js';
let store;
beforeEach(() => { store = new Map(); globalThis.localStorage = {getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}; });
const jwt = (roles, exp = Math.floor(Date.now()/1000)+3600) => `cabecera.${Buffer.from(JSON.stringify({sub:'paciente@example.com',roles,exp})).toString('base64url')}.firma`;
test('Sesión USER conserva JWT y rol tras volver a leer el almacenamiento',()=>{ iniciarSesion(jwt(['USER']),'Paciente'); assert.equal(obtenerSesion().rol,'USER'); assert.equal(obtenerSesion().nombre,'Paciente'); });
test('Sesión ADMIN interpreta el rol del JWT',()=>{ assert.equal(iniciarSesion(jwt(['ADMIN']),'Nutricionista').rol,'ADMIN'); });
test('Token vencido elimina la sesión',()=>{ store.set(CLAVES.sesion,JSON.stringify({accessToken:jwt(['USER'],1)})); assert.equal(obtenerSesion(),null); assert.equal(store.has(CLAVES.sesion),false); });
test('Sesión antigua sin JWT es rechazada',()=>{ store.set(CLAVES.sesion,JSON.stringify({rol:'admin'})); assert.equal(obtenerSesion(),null); });
test('Cerrar sesión elimina el token',()=>{ iniciarSesion(jwt(['USER'])); cerrarSesion(); assert.equal(obtenerSesion(),null); });
test('La contraseña de registro exige ocho caracteres y confirmación',()=>{ const datos={nombre:'Juan',apellido:'Pérez',email:'juan@example.com',password:'12345678',confirmPass:'12345678',peso:70,estatura:170}; assert.equal(validarRegistro(datos),''); assert.match(validarRegistro({...datos,password:'1234'}),/8 caracteres/); assert.match(validarRegistro({...datos,confirmPass:'otraClave'}),/no coinciden/); });
test('Login y plan validan datos mínimos',()=>{ assert.equal(validarLogin({email:'juan@example.com',password:'Password1!'}),''); assert.ok(validarLogin({email:'juan',password:'123'})); assert.equal(validarPlan({nombre:'Plan',categoria:'Salud',calorias:1800,precio:15000}),''); });

test('Las dos cuentas originales admiten 1234 al iniciar sesion',()=>{ for (const email of ['admin@nutri.cl','paciente@nutri.cl']) assert.equal(validarLogin({email,password:'1234'}),''); assert.ok(validarLogin({email:'paciente@nutri.cl',password:'123'})); });

test('Token inválido no crea una sesión',()=>{ assert.throws(()=>iniciarSesion('token-invalido'),/JWT válido/); assert.equal(store.has(CLAVES.sesion),false); });
test('Validar JWT antes de consultar el perfil no guarda una sesión parcial',()=>{ assert.equal(interpretarSesion(jwt(['USER'])).rol,'USER'); assert.equal(store.has(CLAVES.sesion),false); });
test('Rechaza roles que no sean una lista',()=>{ assert.equal(interpretarSesion(jwt('ADMIN')),null); });
