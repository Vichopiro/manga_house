import { Routes, Route } from 'react-router-dom';
import App from '../src/App.jsx';
import NavBar from '../src/components/NavBar.jsx';
import ProtectedRoute from '../src/components/ProtectedRoute.jsx';
import Productos from '../src/pages/Productos.jsx';
import ProductoDetalle from '../src/pages/ProductoDetalle.jsx';
import Carrito from '../src/pages/Carrito.jsx';
import Login from '../src/pages/Login.jsx';
import Registro from '../src/pages/Registro.jsx';
import Blogs from '../src/pages/Blogs.jsx';
import BlogDetalle from '../src/pages/BlogDetalle.jsx';
import Nosotros from '../src/pages/Nosotros.jsx';
import Contacto from '../src/pages/Contacto.jsx';
import Admin from '../src/pages/Admin.jsx';
import Home from '../src/pages/Home.jsx';
import { guardarSesion, leerSesion, borrarSesion } from '../src/api/storage.js';
import {
  renderizar, escribir, click, enviarFormulario, esperar, respuesta,
  productosDemo, categoriasDemo, usuarioDemo, adminDemo,
} from './helpers.jsx';

function sesion(usuario) {
  guardarSesion({ accessToken: 'tok', refreshToken: 'ref', usuario });
}

function rutas(extra = {}) {
  return (url, op) => {
    const metodo = (op && op.method) || 'GET';
    const clave = `${metodo} ${url.replace(/^.*\/api\/v1/, '')}`;
    if (extra[clave]) return extra[clave](op);
    if (clave === 'GET /productos') return respuesta(200, productosDemo);
    if (clave.startsWith('GET /productos?categoriaId')) return respuesta(200, productosDemo.filter((p) => p.categoriaId === 1));
    if (clave.startsWith('GET /productos/')) return respuesta(200, productosDemo.find((p) => `/productos/${p.id}` === clave.slice(4)) || productosDemo[0]);
    if (clave === 'GET /categorias') return respuesta(200, categoriasDemo);
    return respuesta(404, { mensaje: 'No encontrado: ' + clave });
  };
}

describe('Páginas e integración con el backend (fetch simulado)', () => {
  let vista;
  beforeEach(() => { localStorage.clear(); });
  afterEach(() => { if (vista) vista.limpiar(); vista = null; localStorage.clear(); });

  it('Productos carga la lista desde la API, filtra por texto y por categoría', async () => {
    spyOn(window, 'fetch').and.callFake(rutas());
    vista = renderizar(<Productos />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelectorAll('.card').length === 3);
    escribir(vista.contenedor.querySelector('input[aria-label="Buscar productos"]'), 'naruto');
    expect(vista.contenedor.querySelectorAll('.card').length).toBe(1);
    escribir(vista.contenedor.querySelector('input[aria-label="Buscar productos"]'), '');
    escribir(vista.contenedor.querySelector('select[aria-label="Filtrar por categoría"]'), '2');
    expect(vista.contenedor.querySelectorAll('.card').length).toBe(1);
  });

  it('Productos muestra un error si el backend no responde', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('sin conexión')));
    vista = renderizar(<Productos />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelector('[role="alert"]'));
    expect(vista.contenedor.querySelector('[role="alert"]').textContent).toContain('conectar');
  });

  it('Añadir un producto actualiza el carrito del NavBar', async () => {
    spyOn(window, 'fetch').and.callFake(rutas());
    vista = renderizar(<div><NavBar /><Productos /></div>, { conProviders: true });
    await esperar(() => vista.contenedor.querySelectorAll('.card').length === 3);
    expect(vista.contenedor.textContent).toContain('Carrito (0)');
    click(vista.contenedor.querySelector('.card .btn-dark'));
    expect(vista.contenedor.textContent).toContain('Carrito (1)');
    expect(JSON.parse(localStorage.getItem('mangahouse.carrito')).length).toBe(1);
  });

  it('ProductoDetalle muestra el producto, añade con cantidad y lista relacionados', async () => {
    spyOn(window, 'fetch').and.callFake(rutas());
    vista = renderizar(
      <div><NavBar /><Routes><Route path="/productos/:id" element={<ProductoDetalle />} /></Routes></div>,
      { ruta: '/productos/1', conProviders: true }
    );
    await esperar(() => vista.contenedor.querySelector('h2'));
    expect(vista.contenedor.querySelector('h2').textContent).toBe('One Piece Vol. 1');
    expect(vista.contenedor.textContent).toContain('Productos relacionados');
    escribir(vista.contenedor.querySelector('#cantidad'), '3');
    click(vista.contenedor.querySelector('.btn-primary'));
    expect(vista.contenedor.textContent).toContain('Carrito (3)');
  });

  it('ProductoDetalle avisa cuando el producto no tiene stock', async () => {
    spyOn(window, 'fetch').and.callFake(rutas());
    vista = renderizar(
      <Routes><Route path="/productos/:id" element={<ProductoDetalle />} /></Routes>,
      { ruta: '/productos/4', conProviders: true }
    );
    await esperar(() => vista.contenedor.querySelector('h2'));
    expect(vista.contenedor.textContent).toContain('sin stock');
  });

  it('Login correcto guarda los tokens JWT y la sesión', async () => {
    const espia = spyOn(window, 'fetch').and.callFake(rutas({
      'POST /auth/login': () => respuesta(200, { accessToken: 'a1', refreshToken: 'r1', tipo: 'Bearer', usuario: usuarioDemo }),
    }));
    vista = renderizar(<div><NavBar /><Login /></div>, { conProviders: true });
    escribir(vista.contenedor.querySelector('#email'), 'Cliente@MangaHouse.cl');
    escribir(vista.contenedor.querySelector('#password'), 'Cliente123');
    enviarFormulario(vista.contenedor.querySelector('form'));
    await esperar(() => leerSesion());
    expect(leerSesion().accessToken).toBe('a1');
    expect(leerSesion().refreshToken).toBe('r1');
    const cuerpo = JSON.parse(espia.calls.mostRecent().args[1].body);
    expect(cuerpo.email).toBe('cliente@mangahouse.cl');
    await esperar(() => vista.contenedor.querySelector('[data-testid="saludo"]'));
    expect(vista.contenedor.querySelector('[data-testid="saludo"]').textContent).toContain('CLIENTE');
  });

  it('Login con credenciales incorrectas muestra el mensaje y no guarda sesión', async () => {
    spyOn(window, 'fetch').and.callFake(rutas({
      'POST /auth/login': () => respuesta(401, { mensaje: 'Credenciales inválidas', errores: [] }),
    }));
    vista = renderizar(<Login />, { conProviders: true });
    escribir(vista.contenedor.querySelector('#email'), 'cliente@mangahouse.cl');
    escribir(vista.contenedor.querySelector('#password'), 'Mala1234');
    enviarFormulario(vista.contenedor.querySelector('form'));
    await esperar(() => vista.contenedor.querySelector('[role="alert"]'));
    expect(vista.contenedor.querySelector('[role="alert"]').textContent).toContain('incorrectos');
    expect(leerSesion()).toBeNull();
  });

  it('Registro envía nombre, correo y contraseña y deja la sesión iniciada', async () => {
    const espia = spyOn(window, 'fetch').and.callFake(rutas({
      'POST /auth/register': () => respuesta(201, { accessToken: 'a2', refreshToken: 'r2', tipo: 'Bearer', usuario: usuarioDemo }),
    }));
    vista = renderizar(<Registro />, { conProviders: true });
    const c = vista.contenedor;
    escribir(c.querySelector('#nombre'), 'Vicente Vega');
    escribir(c.querySelector('#email'), 'vicente@duocuc.cl');
    escribir(c.querySelector('#password'), 'Clave123');
    escribir(c.querySelector('#confirmacion'), 'Clave123');
    escribir(c.querySelector('#region'), 'Región de Ñuble');
    escribir(c.querySelector('#comuna'), 'Chillán');
    enviarFormulario(c.querySelector('form'));
    await esperar(() => leerSesion());
    expect(JSON.parse(espia.calls.mostRecent().args[1].body)).toEqual({ nombre: 'Vicente Vega', email: 'vicente@duocuc.cl', password: 'Clave123' });
  });

  it('Registro muestra el error del backend (correo repetido)', async () => {
    spyOn(window, 'fetch').and.callFake(rutas({
      'POST /auth/register': () => respuesta(400, { mensaje: 'Ya existe un usuario con ese email', errores: [] }),
    }));
    vista = renderizar(<Registro />, { conProviders: true });
    const c = vista.contenedor;
    escribir(c.querySelector('#nombre'), 'Vicente Vega');
    escribir(c.querySelector('#email'), 'cliente@mangahouse.cl');
    escribir(c.querySelector('#password'), 'Clave123');
    escribir(c.querySelector('#confirmacion'), 'Clave123');
    escribir(c.querySelector('#region'), 'Región de Ñuble');
    escribir(c.querySelector('#comuna'), 'Chillán');
    enviarFormulario(c.querySelector('form'));
    await esperar(() => c.querySelector('[role="alert"]'));
    expect(c.querySelector('[role="alert"]').textContent).toContain('Ya existe');
  });

  it('La sesión se restaura al recargar usando /auth/me', async () => {
    sesion(usuarioDemo);
    spyOn(window, 'fetch').and.callFake(rutas({ 'GET /auth/me': () => respuesta(200, usuarioDemo) }));
    vista = renderizar(<NavBar />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelector('[data-testid="saludo"]'));
    expect(vista.contenedor.querySelector('[data-testid="saludo"]').textContent).toContain('Cliente');
  });

  it('Si el token ya no sirve, la sesión se cierra', async () => {
    sesion(usuarioDemo);
    spyOn(window, 'fetch').and.callFake(() => respuesta(401, { mensaje: 'No autenticado' }));
    vista = renderizar(<NavBar />, { conProviders: true });
    await esperar(() => vista.contenedor.textContent.includes('Iniciar sesión'));
    expect(leerSesion()).toBeNull();
  });

  it('Cerrar sesión borra los tokens', async () => {
    sesion(usuarioDemo);
    spyOn(window, 'fetch').and.callFake(rutas({ 'GET /auth/me': () => respuesta(200, usuarioDemo) }));
    vista = renderizar(<NavBar />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelector('[data-testid="saludo"]'));
    click([...vista.contenedor.querySelectorAll('button')].find((b) => b.textContent === 'Cerrar sesión'));
    expect(leerSesion()).toBeNull();
    expect(vista.contenedor.textContent).toContain('Registrarse');
  });

  it('ProtectedRoute redirige al login sin sesión y bloquea roles no permitidos', async () => {
    vista = renderizar(
      <Routes>
        <Route path="/login" element={<p>PAGINA LOGIN</p>} />
        <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><p>SOLO ADMIN</p></ProtectedRoute>} />
      </Routes>,
      { ruta: '/admin', conProviders: true }
    );
    expect(vista.contenedor.textContent).toContain('PAGINA LOGIN');
    vista.limpiar();

    sesion(usuarioDemo);
    spyOn(window, 'fetch').and.callFake(rutas({ 'GET /auth/me': () => respuesta(200, usuarioDemo) }));
    vista = renderizar(
      <Routes>
        <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><p>SOLO ADMIN</p></ProtectedRoute>} />
      </Routes>,
      { ruta: '/admin', conProviders: true }
    );
    await esperar(() => vista.contenedor.querySelector('[role="alert"]'));
    expect(vista.contenedor.textContent).toContain('No tienes permisos');
    expect(vista.contenedor.textContent).not.toContain('SOLO ADMIN');
  });

  it('El menú muestra el enlace Admin solo a ADMIN o VENDEDOR', async () => {
    vista = renderizar(<NavBar />, { conProviders: true });
    expect(vista.contenedor.textContent).not.toContain('Admin');
    vista.limpiar();
    sesion(adminDemo);
    spyOn(window, 'fetch').and.callFake(rutas({ 'GET /auth/me': () => respuesta(200, adminDemo) }));
    vista = renderizar(<NavBar />, { conProviders: true });
    await esperar(() => vista.contenedor.textContent.includes('Admin'));
    expect(vista.contenedor.querySelector('a[href="/admin"]')).not.toBeNull();
  });

  it('Carrito: sin sesión, comprar lleva al login', async () => {
    localStorage.setItem('mangahouse.carrito', JSON.stringify([{ id: 1, nombre: 'One Piece', precio: 9990, cantidad: 1, stock: 5 }]));
    vista = renderizar(
      <Routes><Route path="/" element={<Carrito />} /><Route path="/login" element={<p>PAGINA LOGIN</p>} /></Routes>,
      { conProviders: true }
    );
    click([...vista.contenedor.querySelectorAll('button')].find((b) => b.textContent === 'Comprar ahora'));
    await esperar(() => vista.contenedor.textContent.includes('PAGINA LOGIN'));
  });

  it('Carrito: con sesión crea la boleta por REST, envía el token y vacía el carrito', async () => {
    sesion(usuarioDemo);
    localStorage.setItem('mangahouse.carrito', JSON.stringify([{ id: 1, nombre: 'One Piece', precio: 9990, cantidad: 2, stock: 5 }]));
    const espia = spyOn(window, 'fetch').and.callFake(rutas({
      'GET /auth/me': () => respuesta(200, usuarioDemo),
      'POST /boletas': () => respuesta(201, { id: 77, total: 19980, estado: 'COMPLETADA', detalles: [] }),
    }));
    vista = renderizar(<Carrito />, { conProviders: true });
    await esperar(() => [...vista.contenedor.querySelectorAll('button')].some((b) => b.textContent === 'Comprar ahora'));
    await esperar(() => espia.calls.count() >= 1);
    click([...vista.contenedor.querySelectorAll('button')].find((b) => b.textContent === 'Comprar ahora'));
    await esperar(() => vista.contenedor.textContent.includes('Boleta N° 77'));
    const llamada = espia.calls.all().find((c) => c.args[1].method === 'POST');
    expect(llamada.args[1].headers.Authorization).toBe('Bearer tok');
    expect(JSON.parse(llamada.args[1].body)).toEqual({ items: [{ productoId: 1, cantidad: 2 }] });
    expect(JSON.parse(localStorage.getItem('mangahouse.carrito'))).toEqual([]);
  });

  it('Carrito muestra el error de stock insuficiente que devuelve el backend', async () => {
    sesion(usuarioDemo);
    localStorage.setItem('mangahouse.carrito', JSON.stringify([{ id: 1, nombre: 'One Piece', precio: 9990, cantidad: 2, stock: 5 }]));
    spyOn(window, 'fetch').and.callFake(rutas({
      'GET /auth/me': () => respuesta(200, usuarioDemo),
      'POST /boletas': () => respuesta(400, { mensaje: "Stock insuficiente para 'One Piece'. Disponible: 1", errores: [] }),
    }));
    vista = renderizar(<Carrito />, { conProviders: true });
    await esperar(() => [...vista.contenedor.querySelectorAll('button')].some((b) => b.textContent === 'Comprar ahora'));
    click([...vista.contenedor.querySelectorAll('button')].find((b) => b.textContent === 'Comprar ahora'));
    await esperar(() => vista.contenedor.querySelector('[role="alert"]'));
    expect(vista.contenedor.querySelector('[role="alert"]').textContent).toContain('Stock insuficiente');
  });

  it('Carrito vacío muestra un mensaje', () => {
    vista = renderizar(<Carrito />, { conProviders: true });
    expect(vista.contenedor.textContent).toContain('vacío');
  });

  it('Páginas estáticas: Blogs, BlogDetalle, Nosotros y Contacto', () => {
    vista = renderizar(<Blogs />);
    expect(vista.contenedor.querySelectorAll('article').length).toBe(2);
    vista.limpiar();
    vista = renderizar(<Routes><Route path="/blogs/:id" element={<BlogDetalle />} /></Routes>, { ruta: '/blogs/2' });
    expect(vista.contenedor.querySelector('h2').textContent).toContain('Berserk');
    vista.limpiar();
    vista = renderizar(<Routes><Route path="/blogs/:id" element={<BlogDetalle />} /></Routes>, { ruta: '/blogs/99' });
    expect(vista.contenedor.textContent).toContain('No encontramos');
    vista.limpiar();
    vista = renderizar(<Nosotros />);
    expect(vista.contenedor.textContent).toContain('Manga House');
    vista.limpiar();
    vista = renderizar(<Contacto />);
    const c = vista.contenedor;
    escribir(c.querySelector('#nombre'), 'Ana Pérez');
    escribir(c.querySelector('#email'), 'ana@correo.cl');
    escribir(c.querySelector('#mensaje'), 'Hola, quiero consultar por un pedido');
    enviarFormulario(c.querySelector('form'));
    expect(JSON.parse(localStorage.getItem('mangahouse.mensajes')).length).toBe(1);
  });

  it('Home muestra productos destacados desde la API', async () => {
    spyOn(window, 'fetch').and.callFake(rutas());
    vista = renderizar(<Home />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelectorAll('.card').length === 3);
    expect(vista.contenedor.textContent).toContain('Destacados');
  });

  it('Admin (ADMIN): lista productos, crea uno por POST y elimina por DELETE', async () => {
    sesion(adminDemo);
    spyOn(window, 'confirm').and.returnValue(true);
    const espia = spyOn(window, 'fetch').and.callFake(rutas({
      'GET /auth/me': () => respuesta(200, adminDemo),
      'POST /productos': () => respuesta(201, { id: 9 }),
      'DELETE /productos/1': () => respuesta(204),
    }));
    vista = renderizar(<Admin />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelectorAll('tbody tr').length === 3);

    click([...vista.contenedor.querySelectorAll('button')].find((b) => b.textContent === 'Nuevo producto'));
    const c = vista.contenedor;
    escribir(c.querySelector('#p-nombre'), 'Manga Nuevo');
    escribir(c.querySelector('#p-categoria'), '1');
    escribir(c.querySelector('#p-precio'), '5000');
    escribir(c.querySelector('#p-stock'), '4');
    enviarFormulario(c.querySelector('form'));
    await esperar(() => espia.calls.all().some((x) => x.args[1].method === 'POST'));
    const post = espia.calls.all().find((x) => x.args[1].method === 'POST');
    expect(post.args[1].headers.Authorization).toBe('Bearer tok');
    expect(JSON.parse(post.args[1].body).nombre).toBe('Manga Nuevo');

    await esperar(() => !c.querySelector('form'));
    click(c.querySelector('tbody .btn-danger'));
    await esperar(() => espia.calls.all().some((x) => x.args[1].method === 'DELETE'));
  });

  it('Admin muestra el error del backend al guardar un producto inválido', async () => {
    sesion(adminDemo);
    spyOn(window, 'fetch').and.callFake(rutas({
      'GET /auth/me': () => respuesta(200, adminDemo),
      'PUT /productos/1': () => respuesta(400, { mensaje: 'Datos inválidos', errores: ['precio: debe ser mayor a 0'] }),
    }));
    vista = renderizar(<Admin />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelectorAll('tbody tr').length === 3);
    click(vista.contenedor.querySelector('tbody .btn-warning'));
    enviarFormulario(vista.contenedor.querySelector('form'));
    await esperar(() => vista.contenedor.querySelector('form [role="alert"]'));
    expect(vista.contenedor.querySelector('form [role="alert"]').textContent).toContain('precio');
  });

  it('Admin: la pestaña Usuarios lista usuarios y la de Boletas permite anular', async () => {
    sesion(adminDemo);
    spyOn(window, 'confirm').and.returnValue(true);
    const boletas = [{ id: 5, fecha: '2026-12-01T10:00:00', total: 9990, estado: 'COMPLETADA', usuarioId: 3, usuarioNombre: 'Cliente', detalles: [{ productoId: 1, productoNombre: 'One Piece', cantidad: 1, precioUnitario: 9990, subtotal: 9990 }] }];
    const espia = spyOn(window, 'fetch').and.callFake(rutas({
      'GET /auth/me': () => respuesta(200, adminDemo),
      'GET /usuarios': () => respuesta(200, [adminDemo, usuarioDemo]),
      'GET /boletas': () => respuesta(200, boletas),
      'PUT /boletas/5/anular': () => respuesta(200, { ...boletas[0], estado: 'ANULADA' }),
    }));
    vista = renderizar(<Admin />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelectorAll('tbody tr').length === 3);
    click([...vista.contenedor.querySelectorAll('.nav-link')].find((b) => b.textContent === 'Usuarios'));
    await esperar(() => vista.contenedor.textContent.includes('cliente@mangahouse.cl'));
    click([...vista.contenedor.querySelectorAll('.nav-link')].find((b) => b.textContent === 'Boletas'));
    await esperar(() => vista.contenedor.textContent.includes('1 x One Piece'));
    click(vista.contenedor.querySelector('tbody .btn-danger'));
    await esperar(() => espia.calls.all().some((x) => x.args[1].method === 'PUT'));
  });

  it('Admin (VENDEDOR) solo ve las boletas y no puede anular', async () => {
    const vendedor = { id: 2, nombre: 'Vendedor', email: 'vendedor@mangahouse.cl', rol: 'VENDEDOR' };
    sesion(vendedor);
    spyOn(window, 'fetch').and.callFake(rutas({
      'GET /auth/me': () => respuesta(200, vendedor),
      'GET /boletas': () => respuesta(200, [{ id: 5, fecha: '2026-12-01T10:00:00', total: 9990, estado: 'COMPLETADA', usuarioId: 3, usuarioNombre: 'Cliente', detalles: [] }]),
    }));
    vista = renderizar(<Admin />, { conProviders: true });
    await esperar(() => vista.contenedor.querySelectorAll('tbody tr').length === 1);
    expect([...vista.contenedor.querySelectorAll('.nav-link')].map((b) => b.textContent)).toEqual(['Boletas']);
    expect(vista.contenedor.querySelector('tbody .btn-danger')).toBeNull();
  });

  it('App completa renderiza el menú y el footer', async () => {
    spyOn(window, 'fetch').and.callFake(rutas());
    vista = renderizar(<App />, { sinRouter: true });
    expect(vista.contenedor.querySelector('nav')).not.toBeNull();
    expect(vista.contenedor.querySelector('footer')).not.toBeNull();
    await esperar(() => vista.contenedor.querySelectorAll('.card').length > 0);
  });
});
