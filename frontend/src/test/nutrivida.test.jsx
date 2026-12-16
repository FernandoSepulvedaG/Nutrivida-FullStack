import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';

import Navbar from '../components/organisms/Navbar';
import Productos from '../pages/Productos';
import Registro from '../pages/Registro';
import Carrito from '../pages/Carrito';
import Producto from '../pages/Producto';
import Login from '../pages/Login';
import App from '../App';
import Perfil from '../pages/Perfil';
import PanelControl from '../pages/PanelControl';
import Error404 from '../pages/Error404';
import { api } from '../utils/api';

const token = (correo = 'paciente@nutri.cl', rol = 'USER') => `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({sub:correo,roles:[rol],exp:Math.floor(Date.now()/1000)+3600,uid:1})).replace(/=/g,'')}.firma`;
const sesion = () => localStorage.setItem('proyecto_sesion', JSON.stringify({accessToken:token()}));
const originalAdapter = api.defaults.adapter;
let productos, activos, llamadas;
const producto1 = {id:1,name:'Plan Rendimiento Deportivo',price:35000,categoria:'Deporte',calorias:2800,descripcion:'Plan deportivo'};
const producto2 = {id:2,name:'Plan Vegetariano / Vegano',price:32000,categoria:'Vegetariano',calorias:2100,descripcion:'Plan de plantas'};
const producto3 = {id:3,name:'Plan Salud Metabólica',price:30000,categoria:'Salud',calorias:2000,descripcion:'Plan salud'};
const paciente = {id:1,nombre:'Juan Pérez',correo:'paciente@nutri.cl',peso:70,estatura:170};


describe('Conjunto de Pruebas Unitarias - Sistema NutriVida', () => {

  beforeEach(() => {
    localStorage.clear();
    productos = [producto1, producto2]; activos = [producto1, producto3]; llamadas = [];
    api.defaults.adapter = async config => {
      llamadas.push(config);
      const url = config.url, metodo = config.method;
      const cuerpo = config.data ? JSON.parse(config.data) : {};
      let data = [];
      if (url === '/auth/login') data = { accessToken: token(cuerpo.correo, cuerpo.correo === 'admin@nutri.cl' ? 'ADMIN' : 'USER') };
      else if (url === '/mi/perfil') data = paciente;
      else if (url === '/mi/planes') data = activos;
      else if (url.startsWith('/mi/planes/') && metodo === 'delete') { activos = activos.filter(p => p.id !== Number(url.split('/').pop())); data = null; }
      else if (url === '/mi/compras') data = [{ id:1, clienteId:1, productoId:1, cantidad:2, total:70000 }];
      else if (url === '/productos' && metodo === 'post') { data = { id:99, ...cuerpo }; productos = [...productos, data]; }
      else if (url === '/productos') data = productos;
      else if (url.startsWith('/productos/')) data = productos.find(p => p.id === Number(url.split('/').pop()));
      return { data, status:200, statusText:'OK', headers:{}, config };
    };
  });

  afterEach(() => { api.defaults.adapter = originalAdapter; vi.restoreAllMocks(); });

  // TEST 1: Renderizado del Navbar
  test('CP-01: Renderiza correctamente la marca NutriVida y enlaces en el Navbar', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );
    expect(screen.getByText('NutriVida')).toBeInTheDocument();
    expect(screen.getByText('Inicio')).toBeInTheDocument();
    expect(screen.getByText('Catálogo / Planes')).toBeInTheDocument();
  });

  // TEST 2: Filtrado en el Catálogo de Productos
  test('CP-02: Filtra productos dinámicamente según la búsqueda', async () => {
    render(
      <MemoryRouter>
        <Productos />
      </MemoryRouter>
    );
    // React primero consulta la API; esperar la respuesta antes de filtrar.
    await screen.findByText('Plan Rendimiento Deportivo');
    const inputBuscador = screen.getByPlaceholderText(/Buscar por nombre o categoría/i);
    fireEvent.change(inputBuscador, { target: { value: 'Deportivo' } });

    expect(screen.getByText('Plan Rendimiento Deportivo')).toBeInTheDocument();
    expect(screen.queryByText('Plan Vegetariano / Vegano')).not.toBeInTheDocument();
  });

  // TEST 3: Validación de contraseñas en Registro (Rellenando campos previos)
  test('CP-03: Muestra error si las contraseñas no coinciden en Registro', async () => {
    render(
      <MemoryRouter>
        <Registro />
      </MemoryRouter>
    );

    // Llenar datos requeridos para que pase la primera validación
    fireEvent.change(screen.getByLabelText(/Nombre \*/i), { target: { value: 'Juan' } });
    fireEvent.change(screen.getByLabelText(/Apellido \*/i), { target: { value: 'Pérez' } });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico \*/i), { target: { value: 'juan@test.cl' } });
    fireEvent.change(screen.getByLabelText(/Fecha de Nacimiento \*/i), { target: { value: '1995-05-12' } });
    fireEvent.change(screen.getByLabelText(/Peso \(kg\) \*/i), { target: { value: '70' } });
    fireEvent.change(screen.getByLabelText(/Estatura \(cm\) \*/i), { target: { value: '170' } });

    // Poner contraseñas distintas
    const passInput = screen.getByPlaceholderText(/Mínimo 8 caracteres/i);
    const confirmPassInput = screen.getByPlaceholderText(/Repite la contraseña/i);

    fireEvent.change(passInput, { target: { value: '12345678' } });
    fireEvent.change(confirmPassInput, { target: { value: '87654321' } });

    const botonSubmit = screen.getByRole('button', { name: /Completar Registro/i });
    fireEvent.click(botonSubmit);

    expect(await screen.findByText(/Las contraseñas no coinciden/i)).toBeInTheDocument();
  });

  // TEST 4: Cálculo del subtotal y total en Carrito (Acepta múltiples apariciones del monto)
  test('CP-04: Calcula de manera precisa el monto total acumulado en el Carrito', async () => {
    const carritoMock = [
      { id: 1, nombre: 'Plan Deportivo', precio: 35000, cantidad: 2 }
    ];
    localStorage.setItem('proyecto_carrito', JSON.stringify(carritoMock));

    render(
      <MemoryRouter>
        <Carrito />
      </MemoryRouter>
    );

    // 35000 * 2 = 70000 (Buscar elementos que contengan la cifra 70 y 000)
    const coincidenciasMonto = await screen.findAllByText(/70[\.\s\u00a0]?000/i);
    expect(coincidenciasMonto.length).toBeGreaterThan(0);
  });

  // TEST 5: Contador de cantidad en Detalle de Producto
  test('CP-05: Modifica la cantidad de producto al presionar los botones + y -', async () => {
    render(
      <MemoryRouter initialEntries={['/producto?id=1']}>
        <Producto />
      </MemoryRouter>
    );

    // El detalle se obtiene de la API, por lo que el contador aparece de forma asíncrona.
    const botonMas = await screen.findByText('+');
    fireEvent.click(botonMas);

    expect(screen.getByText('2')).toBeInTheDocument();
  });

  // TEST 6: Inicio de Sesión y LocalStorage
  test('CP-06: Guarda el JWT en localStorage al autenticar exitosamente', async () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const emailInput = screen.getByPlaceholderText(/ej: paciente@nutri.cl/i);
    const passInput = screen.getByPlaceholderText(/\*\*\*\*/i);
    const btnSubmit = screen.getByRole('button', { name: /Ingresar/i });

    fireEvent.change(emailInput, { target: { value: 'paciente@nutri.cl' } });
    fireEvent.change(passInput, { target: { value: '1234' } });
    fireEvent.click(btnSubmit);

    await waitFor(() => expect(JSON.parse(localStorage.getItem('proyecto_sesion'))?.nombre).toBe('Juan Pérez'));
    expect(JSON.parse(localStorage.getItem('proyecto_sesion')).accessToken).toBeTruthy();
    expect(llamadas.find(c => c.url === '/mi/perfil').headers.Authorization).toMatch(/^Bearer /);
    expect(JSON.parse(localStorage.getItem('proyecto_sesion')).password).toBeUndefined();
  });

  // TEST 7: Protección de Rutas Privadas
  test('CP-07: Redirige a Login si un usuario no autenticado intenta acceder a /perfil', async () => {
    window.history.pushState({}, '', '/perfil');

    render(<App />);

    // Assert: se muestra el título de la página de Login
    const titulo = await screen.findByRole('heading', { name: /Iniciar Sesión/i });
    expect(titulo).toBeInTheDocument();
  });

  // TEST 8: Visualización de Planes Acumulados en Perfil
  test('CP-08: Renderiza la lista de planes activos asignados al paciente', async () => {
    sesion();

    render(
      <MemoryRouter>
        <Perfil />
      </MemoryRouter>
    );

    expect(await screen.findByText(/Plan Rendimiento Deportivo/i)).toBeInTheDocument();
    expect(await screen.findByText(/Plan Salud Metabólica/i)).toBeInTheDocument();
  });

  // TEST 9: Baja de Plan Activo
  test('CP-09: Elimina un plan activo al presionar el botón de dar de baja', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    sesion();
    activos = [producto1];

    render(
      <MemoryRouter>
        <Perfil />
      </MemoryRouter>
    );

    const botonBaja = await screen.findByRole('button', { name: /Dar de baja/i });
    fireEvent.click(botonBaja);

    expect(await screen.findByText(/No tienes ningún plan activo actualmente/i)).toBeInTheDocument();
  });

  // TEST 10: Renderizado de Página Error 404
  test('CP-10: Renderiza la vista de error 404 ante rutas no encontradas', () => {
    render(
      <MemoryRouter>
        <Error404 />
      </MemoryRouter>
    );

    expect(screen.getByText(/404/i)).toBeInTheDocument();
    expect(screen.getByText(/Página No Encontrada/i)).toBeInTheDocument();
  });


  // TEST 11: Rol requerido en el Panel de Control
  test('CP-11: Un paciente autenticado no puede entrar a /admin y es redirigido a su perfil', async () => {
    // Arrange
    sesion();
    window.history.pushState({}, '', '/admin');
    // Act
    render(<App />);
    // Assert
    expect(await screen.findByText(/Mi Ficha Paciente/i)).toBeInTheDocument();
    expect(screen.queryByText(/Panel del Nutricionista/i)).not.toBeInTheDocument();
  });

  // TEST 12: CRUD mediante Axios - crear plan desde el Panel de Control
  test('CP-12: El Panel de Control agrega un nuevo plan al catálogo', async () => {
    // Arrange
    render(
      <MemoryRouter>
        <PanelControl />
      </MemoryRouter>
    );
    await screen.findByText('Plan Rendimiento Deportivo');
    // Act
    fireEvent.change(screen.getByLabelText(/Nombre del Plan/i), { target: { value: 'Plan Keto Estricto' } });
    fireEvent.change(screen.getByLabelText(/Categoría/i), { target: { value: 'Keto' } });
    fireEvent.change(screen.getByLabelText(/Meta Calórica/i), { target: { value: '1800' } });
    fireEvent.change(screen.getByLabelText(/Precio/i), { target: { value: '32000' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar y Publicar Plan/i }));
    // Assert
    expect((await screen.findAllByText('Plan Keto Estricto')).length).toBeGreaterThan(0);
    expect(llamadas.some(c => c.url === '/productos' && c.method === 'post' && JSON.parse(c.data).name === 'Plan Keto Estricto')).toBe(true);
    expect(localStorage.getItem('proyecto_planes')).toBeNull();
  });
  test('CP-13: Confirmar compra envía IDs y cantidades al backend con JWT', async () => {
    sesion();
    localStorage.setItem('proyecto_carrito', JSON.stringify([{id:1,nombre:'Plan Deportivo',precio:35000,cantidad:2}]));
    render(<MemoryRouter><Carrito /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', {name:/Continuar al pago/i}));
    expect(llamadas.some(c => c.url === '/mi/compras')).toBe(false);
    expect(screen.getByRole('button', {name:/Pagar \(simulación\)/i})).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', {name:/VISA/i}));
    fireEvent.click(screen.getByRole('button', {name:/Pagar \(simulación\)/i}));
    await screen.findByText(/Compra realizada con éxito/i);
    const compra = llamadas.find(c => c.url === '/mi/compras');
    expect(JSON.parse(compra.data)).toEqual({lineas:[{productoId:1,cantidad:2}]});
    expect(compra.headers.Authorization).toMatch(/^Bearer /);
    expect(JSON.parse(localStorage.getItem('proyecto_carrito'))).toEqual([]);
  });
  test('CP-15: Cancelar pago simulado conserva el carrito y no registra una venta', () => {
    sesion();
    localStorage.setItem('proyecto_carrito', JSON.stringify([{id:1,nombre:'Plan Deportivo',precio:35000,cantidad:2}]));
    render(<MemoryRouter><Carrito /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', {name:/Continuar al pago/i}));
    fireEvent.click(screen.getByRole('radio', {name:/Mastercard/i}));
    fireEvent.click(screen.getByRole('button', {name:/Cancelar pago/i}));
    expect(screen.queryByRole('heading', {name:/Método de pago/i})).not.toBeInTheDocument();
    expect(llamadas.some(c => c.url === '/mi/compras')).toBe(false);
    expect(JSON.parse(localStorage.getItem('proyecto_carrito'))).toHaveLength(1);
  });
  test('CP-16: Si la API rechaza la compra, no muestra éxito ni vacía el carrito', async () => {
    sesion();
    localStorage.setItem('proyecto_carrito', JSON.stringify([{id:1,nombre:'Plan Deportivo',precio:35000,cantidad:2}]));
    api.defaults.adapter = async config => {
      throw { config, response: { status:400, data:{error:'Compra rechazada de prueba'} } };
    };
    render(<MemoryRouter><Carrito /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', {name:/Continuar al pago/i}));
    fireEvent.click(screen.getByRole('radio', {name:/VISA/i}));
    fireEvent.click(screen.getByRole('button', {name:/Pagar \(simulación\)/i}));
    expect(await screen.findByText('Compra rechazada de prueba')).toBeInTheDocument();
    expect(screen.queryByText(/Compra realizada con éxito/i)).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('proyecto_carrito'))).toHaveLength(1);
  });
  test('CP-14: Un JWT vencido no habilita rutas privadas', async () => {
    const vencido = `cabecera.${btoa(JSON.stringify({sub:'paciente@nutri.cl',roles:['USER'],exp:1})).replace(/=/g,'')}.firma`;
    localStorage.setItem('proyecto_sesion', JSON.stringify({accessToken:vencido}));
    window.history.pushState({}, '', '/perfil');
    render(<App />);
    expect(await screen.findByRole('heading', {name:/Iniciar Sesión/i})).toBeInTheDocument();
    expect(localStorage.getItem('proyecto_sesion')).toBeNull();
  });
});
