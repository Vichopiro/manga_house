import { get, post, put, del } from './http.js';

export const AuthApi = {
  login: (email, password) => post('/auth/login', { email, password }, false),
  registrar: (nombre, email, password) => post('/auth/register', { nombre, email, password }, false),
  perfil: () => get('/auth/me'),
};

export const ProductosApi = {
  listar: (categoriaId) => get('/productos' + (categoriaId ? `?categoriaId=${categoriaId}` : ''), false),
  obtener: (id) => get(`/productos/${id}`, false),
  crear: (datos) => post('/productos', datos),
  actualizar: (id, datos) => put(`/productos/${id}`, datos),
  eliminar: (id) => del(`/productos/${id}`),
};

export const CategoriasApi = {
  listar: () => get('/categorias', false),
};

export const UsuariosApi = {
  listar: () => get('/usuarios'),
  crear: (datos) => post('/usuarios', datos),
  actualizar: (id, datos) => put(`/usuarios/${id}`, datos),
  eliminar: (id) => del(`/usuarios/${id}`),
};

export const BoletasApi = {
  listar: () => get('/boletas'),
  crear: (items) => post('/boletas', { items }),
  anular: (id) => put(`/boletas/${id}/anular`),
};
