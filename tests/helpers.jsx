import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { CartProvider } from '../src/context/CartContext.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

export function renderizar(elemento, { ruta = '/', conProviders = false, sinRouter = false } = {}) {
  const contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  const root = createRoot(contenedor);
  const contenido = conProviders ? (
    <AuthProvider>
      <CartProvider>{elemento}</CartProvider>
    </AuthProvider>
  ) : elemento;
  act(() => root.render(sinRouter ? contenido : <MemoryRouter initialEntries={[ruta]}>{contenido}</MemoryRouter>));
  return {
    contenedor,
    limpiar() {
      act(() => root.unmount());
      contenedor.remove();
    },
  };
}

export function escribir(elemento, valor) {
  const proto = elemento.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype
    : elemento.tagName === 'SELECT' ? window.HTMLSelectElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  const evento = elemento.tagName === 'SELECT' ? 'change' : 'input';
  act(() => {
    setter.call(elemento, valor);
    elemento.dispatchEvent(new Event(evento, { bubbles: true }));
  });
}

export function click(elemento) {
  act(() => {
    elemento.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
}

export function perderFoco(elemento) {
  act(() => {
    elemento.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    elemento.dispatchEvent(new FocusEvent('blur'));
  });
}

export function enviarFormulario(form) {
  act(() => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

export async function esperar(condicion, intentos = 60) {
  for (let i = 0; i < intentos; i++) {
    let ok = false;
    try { ok = condicion(); } catch (e) { ok = false; }
    if (ok) return;
    await act(async () => { await new Promise((r) => setTimeout(r, 15)); });
  }
  throw new Error('La condición no se cumplió a tiempo');
}

export function respuesta(status, cuerpo) {
  const texto = cuerpo === undefined || cuerpo === null ? '' : JSON.stringify(cuerpo);
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(texto),
    json: () => Promise.resolve(cuerpo),
  });
}

export const productosDemo = [
  { id: 1, nombre: 'One Piece Vol. 1', descripcion: 'Tomo 1', precio: 9990, stock: 25, imagen: '/img/onepiece.webp', categoriaId: 1, categoria: 'Manga' },
  { id: 2, nombre: 'Naruto Vol. 1', descripcion: 'Tomo 1', precio: 8990, stock: 18, imagen: '/img/naruto.jpg', categoriaId: 1, categoria: 'Manga' },
  { id: 4, nombre: 'Figura Goku Ultra Instinto', descripcion: 'Figura', precio: 39990, stock: 0, imagen: '/img/goku-ui.jpg', categoriaId: 2, categoria: 'Figuras' },
];

export const categoriasDemo = [
  { id: 1, nombre: 'Manga', descripcion: '' },
  { id: 2, nombre: 'Figuras', descripcion: '' },
];

export const usuarioDemo = { id: 3, nombre: 'Cliente', email: 'cliente@mangahouse.cl', rol: 'CLIENTE' };
export const adminDemo = { id: 1, nombre: 'Administrador', email: 'admin@mangahouse.cl', rol: 'ADMIN' };
