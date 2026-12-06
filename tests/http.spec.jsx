import { request, get, post, put, del, ApiError } from '../src/api/http.js';
import { guardarSesion, leerSesion, borrarSesion } from '../src/api/storage.js';
import { respuesta } from './helpers.jsx';

describe('Cliente HTTP (JWT y errores)', () => {
  beforeEach(() => borrarSesion());
  afterEach(() => borrarSesion());

  it('envía el access token en el header Authorization', async () => {
    guardarSesion({ accessToken: 'tok123', refreshToken: 'ref', usuario: {} });
    const espia = spyOn(window, 'fetch').and.returnValue(respuesta(200, [{ id: 1 }]));
    const datos = await get('/productos');
    expect(datos).toEqual([{ id: 1 }]);
    const opciones = espia.calls.mostRecent().args[1];
    expect(opciones.headers.Authorization).toBe('Bearer tok123');
  });

  it('no envía token cuando auth es false', async () => {
    guardarSesion({ accessToken: 'tok123', refreshToken: 'ref', usuario: {} });
    const espia = spyOn(window, 'fetch').and.returnValue(respuesta(200, []));
    await get('/productos', false);
    expect(espia.calls.mostRecent().args[1].headers.Authorization).toBeUndefined();
  });

  it('serializa el body en POST y PUT', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(respuesta(200, { ok: true }));
    await post('/x', { a: 1 }, false);
    expect(espia.calls.mostRecent().args[1].method).toBe('POST');
    expect(espia.calls.mostRecent().args[1].body).toBe('{"a":1}');
    await put('/x/1', { b: 2 });
    expect(espia.calls.mostRecent().args[1].method).toBe('PUT');
  });

  it('devuelve null en respuestas 204 (DELETE)', async () => {
    spyOn(window, 'fetch').and.returnValue(respuesta(204));
    expect(await del('/productos/1')).toBeNull();
  });

  it('lanza ApiError con el mensaje y errores del backend', async () => {
    spyOn(window, 'fetch').and.returnValue(respuesta(400, { mensaje: 'Datos inválidos', errores: ['nombre: obligatorio'] }));
    try {
      await request('/productos', { method: 'POST', body: {} });
      fail('debía lanzar error');
    } catch (e) {
      expect(e instanceof ApiError).toBeTrue();
      expect(e.status).toBe(400);
      expect(e.message).toBe('Datos inválidos');
      expect(e.errores).toEqual(['nombre: obligatorio']);
    }
  });

  it('lanza ApiError de conexión si fetch falla', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('fallo')));
    try {
      await get('/productos');
      fail('debía lanzar error');
    } catch (e) {
      expect(e.status).toBe(0);
      expect(e.message).toContain('conectar');
    }
  });

  it('renueva el token con el refresh token cuando recibe 401 y reintenta', async () => {
    guardarSesion({ accessToken: 'viejo', refreshToken: 'ref1', usuario: { id: 1 } });
    const espia = spyOn(window, 'fetch').and.callFake((url, op) => {
      if (url.endsWith('/auth/refresh')) {
        return respuesta(200, { accessToken: 'nuevo', refreshToken: 'ref2', usuario: { id: 1 } });
      }
      return op.headers.Authorization === 'Bearer nuevo' ? respuesta(200, { ok: true }) : respuesta(401, { mensaje: 'No autenticado' });
    });
    const datos = await get('/auth/me');
    expect(datos).toEqual({ ok: true });
    expect(espia.calls.count()).toBe(3);
    expect(leerSesion().accessToken).toBe('nuevo');
    expect(leerSesion().refreshToken).toBe('ref2');
  });

  it('borra la sesión si el refresh token también falla', async () => {
    guardarSesion({ accessToken: 'viejo', refreshToken: 'malo', usuario: { id: 1 } });
    spyOn(window, 'fetch').and.callFake(() => respuesta(401, { mensaje: 'x' }));
    try {
      await get('/auth/me');
      fail('debía lanzar error');
    } catch (e) {
      expect(e.status).toBe(401);
    }
    expect(leerSesion()).toBeNull();
  });
});
