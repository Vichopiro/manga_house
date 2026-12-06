import {
  validarEmail, validarPassword, validarNombre, validarConfirmacion, validarTelefono,
  validarSeleccion, validarMensaje, validarProducto, validarUsuario,
} from '../src/utils/validators.js';
import { formatoPrecio, formatoFecha } from '../src/utils/format.js';

describe('Validaciones de formularios', () => {
  it('validarEmail acepta correos válidos y rechaza inválidos o vacíos', () => {
    expect(validarEmail('vicente@duocuc.cl')).toBe('');
    expect(validarEmail('')).toContain('obligatorio');
    expect(validarEmail('sin-arroba')).toContain('válido');
    expect(validarEmail('a@' + 'b'.repeat(150) + '.cl')).toContain('150');
  });

  it('validarPassword exige largo mínimo, letra y número', () => {
    expect(validarPassword('')).toContain('obligatoria');
    expect(validarPassword('abc12')).toContain('6 caracteres');
    expect(validarPassword('abcdefg')).toContain('letra y un número');
    expect(validarPassword('1234567')).toContain('letra y un número');
    expect(validarPassword('Admin123')).toBe('');
  });

  it('validarNombre controla largo mínimo y máximo', () => {
    expect(validarNombre('')).toContain('obligatorio');
    expect(validarNombre('ab')).toContain('3 caracteres');
    expect(validarNombre('x'.repeat(101))).toContain('100');
    expect(validarNombre('Vicente Vega')).toBe('');
  });

  it('validarConfirmacion compara ambas contraseñas', () => {
    expect(validarConfirmacion('Abc123', '')).toContain('confirmar');
    expect(validarConfirmacion('Abc123', 'Abc124')).toContain('no coinciden');
    expect(validarConfirmacion('Abc123', 'Abc123')).toBe('');
  });

  it('validarTelefono es opcional pero valida el formato chileno', () => {
    expect(validarTelefono('')).toBe('');
    expect(validarTelefono('9 1234 5678')).toBe('');
    expect(validarTelefono('+56912345678')).toBe('');
    expect(validarTelefono('12345')).toContain('celular');
  });

  it('validarSeleccion y validarMensaje', () => {
    expect(validarSeleccion('', 'una región')).toContain('una región');
    expect(validarSeleccion('RM', 'una región')).toBe('');
    expect(validarMensaje('')).toContain('obligatorio');
    expect(validarMensaje('corto')).toContain('10 caracteres');
    expect(validarMensaje('x'.repeat(501))).toContain('500');
    expect(validarMensaje('Hola, quiero consultar por un pedido')).toBe('');
  });

  it('validarProducto detecta campos inválidos', () => {
    const malo = validarProducto({ nombre: '', precio: 0, stock: -1, categoriaId: '' });
    expect(Object.keys(malo).sort()).toEqual(['categoriaId', 'nombre', 'precio', 'stock']);
    expect(validarProducto({ nombre: 'A', precio: 10.5, stock: 1.5, categoriaId: 1 }).precio).toContain('entero');
    expect(validarProducto({ nombre: 'A', precio: 10.5, stock: 1.5, categoriaId: 1 }).stock).toContain('entero');
    expect(validarProducto({ nombre: 'Manga', precio: 5000, stock: 3, categoriaId: 1 })).toEqual({});
  });

  it('validarUsuario pide contraseña solo al crear', () => {
    const base = { nombre: 'Ana Pérez', email: 'ana@correo.cl', password: '', rol: 'CLIENTE' };
    expect(validarUsuario(base, true).password).toContain('obligatoria');
    expect(validarUsuario(base, false)).toEqual({});
    expect(validarUsuario({ ...base, password: 'abc' }, false).password).toBeDefined();
    expect(validarUsuario({ ...base, rol: '' }, false).rol).toContain('rol');
  });

  it('formatoPrecio y formatoFecha', () => {
    expect(formatoPrecio(9990)).toContain('9');
    expect(formatoPrecio(9990).startsWith('$')).toBeTrue();
    expect(formatoPrecio(undefined)).toBe('$0');
    expect(formatoFecha('')).toBe('');
    expect(formatoFecha('no es fecha')).toBe('');
    expect(formatoFecha('2026-12-05T10:30:00')).toContain('2026');
  });
});
