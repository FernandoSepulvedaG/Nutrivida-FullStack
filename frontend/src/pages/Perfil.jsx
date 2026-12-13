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
  return <Layout><div className="container my-5">
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    {cargando && <div className="alert alert-info">Cargando ficha desde Spring Boot...</div>}
    {usuario && <>
      <div className="row g-4 mb-4">
        <div className="col-12 col-md-4"><FichaPaciente usuario={usuario} onDarDeBaja={darDeBajaPlan} /><button className="btn btn-outline-primary mt-3" onClick={() => setEditar(!editar)}>Editar mi ficha</button></div>
        <div className="col-12 col-md-8">
          {editar && <FormularioCliente inicial={usuario} soloPerfil onGuardar={guardarPerfil} onCancelar={() => setEditar(false)} ocupado={ocupado} />}
          <ProgresoTratamiento porcentaje={0} totales={0} completadas={0} />
          <ProximasSesiones sesiones={[]} />
          <p className="small text-muted mt-2">El seguimiento clínico y las citas no están incluidos en este Sprint; no se muestran datos ficticios.</p>
        </div>
      </div>
      <TablaVentas ventas={ventas} planes={catalogo} titulo="Mis compras registradas" />
    </>}
  </div></Layout>;
}
