import { API_URL } from './config.js';
import { leerSesion, guardarSesion, borrarSesion } from './storage.js';

export class ApiError extends Error {
  constructor(status, mensaje, errores = []) {
    super(mensaje);
    this.status = status;
    this.errores = errores;
  }
}

async function leerCuerpo(resp) {
  if (resp.status === 204) return null;
  const texto = await resp.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch (e) {
    return null;
  }
}

async function enviar(ruta, opciones, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(API_URL + ruta, { ...opciones, headers });
}

async function renovarToken() {
  const sesion = leerSesion();
  if (!sesion || !sesion.refreshToken) return null;
  const resp = await enviar('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken: sesion.refreshToken }),
  });
  if (!resp.ok) {
    borrarSesion();
    return null;
  }
  const datos = await resp.json();
  guardarSesion({ accessToken: datos.accessToken, refreshToken: datos.refreshToken, usuario: datos.usuario });
  return datos.accessToken;
}

export async function request(ruta, { method = 'GET', body, auth = true } = {}) {
  const opciones = { method };
  if (body !== undefined) opciones.body = JSON.stringify(body);

  const sesion = auth ? leerSesion() : null;
  let resp;
  try {
    resp = await enviar(ruta, opciones, sesion && sesion.accessToken);
  } catch (e) {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa que el backend esté encendido.');
  }

  if (resp.status === 401 && auth && sesion && sesion.refreshToken) {
    const nuevo = await renovarToken();
    if (nuevo) resp = await enviar(ruta, opciones, nuevo);
  }

  const datos = await leerCuerpo(resp);
  if (!resp.ok) {
    const mensaje = (datos && datos.mensaje) || `Error ${resp.status}`;
    throw new ApiError(resp.status, mensaje, (datos && datos.errores) || []);
  }
  return datos;
}

export const get = (ruta, auth = true) => request(ruta, { auth });
export const post = (ruta, body, auth = true) => request(ruta, { method: 'POST', body, auth });
export const put = (ruta, body) => request(ruta, { method: 'PUT', body });
export const del = (ruta) => request(ruta, { method: 'DELETE' });
