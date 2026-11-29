import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/organisms/Layout';
import FichaPaciente from '../components/organisms/FichaPaciente';
import ProgresoTratamiento from '../components/organisms/ProgresoTratamiento';
import ProximasSesiones from '../components/organisms/ProximasSesiones';
import FormularioCliente from '../components/organisms/FormularioCliente';
import TablaVentas from '../components/organisms/TablaVentas';
import { miPerfilApi, misPlanesApi, bajaMiPlanApi, editarMiPerfilApi } from '../utils/apiClientes';
import { misVentasApi } from '../utils/apiVentas';
import { listarProductosApi } from '../utils/apiProductos';

const SESIONES_EJEMPLO = [
  { id: 101, fecha: '22 Octubre, 2026', hora: '11:00 AM', modalidad: 'Online' },
  { id: 102, fecha: '29 Octubre, 2026', hora: '11:00 AM', modalidad: 'Presencial' }
];

export default function Perfil() {
  const [usuario, setUsuario] = useState(null);
  const [ventas, setVentas] = useState([]);
  const [catalogo, setCatalogo] = useState([]);
  const [error, setError] = useState('');
  const [editar, setEditar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const cargar = useCallback(async () => {
    const [perfil, planes, historial, productos] = await Promise.all([miPerfilApi(), misPlanesApi(), misVentasApi(), listarProductosApi()]);
    setUsuario({ ...perfil, planes }); setVentas(historial); setCatalogo(productos);
  }, []);
  useEffect(() => { cargar().catch(e => setError(e.message)).finally(() => setCargando(false)); }, [cargar]);
  const darDeBajaPlan = async id => {
    if (ocupado || !window.confirm('¿Dar de baja el plan? Tu historial de compra se conservará.')) return;
    setOcupado(true); setError('');
    try { await bajaMiPlanApi(id); await cargar(); } catch (err) { setError(err.message); } finally { setOcupado(false); }
  };
  const guardarPerfil = async datos => {
    if (ocupado) return false;
    setOcupado(true); setError('');
    try { await editarMiPerfilApi(datos); setEditar(false); await cargar(); return true; }
    catch (err) { setError(err.message); return false; } finally { setOcupado(false); }
  };
  const esPacienteDemo = usuario?.correo === 'paciente@nutri.cl';
  return <Layout><div className="container my-5">
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    {cargando && <div className="alert alert-info">Cargando ficha desde Spring Boot...</div>}
    {usuario && <>
      <div className="row g-4 mb-4">
        <div className="col-12 col-md-4"><FichaPaciente usuario={usuario} onDarDeBaja={darDeBajaPlan} /><button className="btn btn-outline-primary mt-3" onClick={() => setEditar(!editar)}>Editar mi ficha</button></div>
        <div className="col-12 col-md-8">
          {editar && <FormularioCliente inicial={usuario} soloPerfil onGuardar={guardarPerfil} onCancelar={() => setEditar(false)} ocupado={ocupado} />}
          <ProgresoTratamiento porcentaje={esPacienteDemo ? 20 : 0} totales={esPacienteDemo ? 6 : 0} completadas={esPacienteDemo ? 1 : 0} />
          <ProximasSesiones sesiones={esPacienteDemo ? SESIONES_EJEMPLO : []} />
          {esPacienteDemo && <p className="small text-muted mt-2">Progreso y sesiones de demostración del proyecto original (no son registros clínicos reales).</p>}
        </div>
      </div>
      <TablaVentas ventas={ventas} planes={catalogo} titulo="Mis compras registradas" />
    </>}
  </div></Layout>;
}
