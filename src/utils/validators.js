export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarEmail(valor) {
  const v = (valor || '').trim();
  if (!v) return 'El correo es obligatorio';
  if (!EMAIL_REGEX.test(v)) return 'Ingresa un correo válido, por ejemplo nombre@correo.cl';
  if (v.length > 150) return 'El correo no puede superar los 150 caracteres';
  return '';
}

export function validarPassword(valor) {
  if (!valor) return 'La contraseña es obligatoria';
  if (valor.length < 6) return 'La contraseña debe tener al menos 6 caracteres';
  if (!/[A-Za-z]/.test(valor) || !/\d/.test(valor)) {
    return 'La contraseña debe tener al menos una letra y un número';
  }
  return '';
}

export function validarNombre(valor) {
  const v = (valor || '').trim();
  if (!v) return 'El nombre es obligatorio';
  if (v.length < 3) return 'El nombre debe tener al menos 3 caracteres';
  if (v.length > 100) return 'El nombre no puede superar los 100 caracteres';
  return '';
}

export function validarConfirmacion(password, confirmacion) {
  if (!confirmacion) return 'Debes confirmar la contraseña';
  if (password !== confirmacion) return 'Las contraseñas no coinciden';
  return '';
}

export function validarTelefono(valor) {
  const v = (valor || '').replace(/\s/g, '');
  if (!v) return '';
  if (!/^(\+?56)?9\d{8}$/.test(v)) return 'El teléfono debe ser un celular chileno, por ejemplo 9 1234 5678';
  return '';
}

export function validarSeleccion(valor, etiqueta) {
  return valor ? '' : `Debes seleccionar ${etiqueta}`;
}

export function validarMensaje(valor) {
  const v = (valor || '').trim();
  if (!v) return 'El mensaje es obligatorio';
  if (v.length < 10) return 'El mensaje debe tener al menos 10 caracteres';
  if (v.length > 500) return 'El mensaje no puede superar los 500 caracteres';
  return '';
}

export function validarProducto(p) {
  const errores = {};
  if (!p.nombre || !p.nombre.trim()) errores.nombre = 'El nombre es obligatorio';
  if (p.precio === '' || p.precio === null || p.precio === undefined || Number(p.precio) <= 0) {
    errores.precio = 'El precio debe ser mayor a 0';
  } else if (!Number.isInteger(Number(p.precio))) {
    errores.precio = 'El precio debe ser un número entero (pesos chilenos)';
  }
  if (p.stock === '' || p.stock === null || p.stock === undefined || Number(p.stock) < 0) {
    errores.stock = 'El stock no puede ser negativo';
  } else if (!Number.isInteger(Number(p.stock))) {
    errores.stock = 'El stock debe ser un número entero';
  }
  if (!p.categoriaId) errores.categoriaId = 'Debes seleccionar una categoría';
  return errores;
}

export function validarUsuario(u, esNuevo) {
  const errores = {};
  const e1 = validarNombre(u.nombre);
  if (e1) errores.nombre = e1;
  const e2 = validarEmail(u.email);
  if (e2) errores.email = e2;
  if (esNuevo || u.password) {
    const e3 = validarPassword(u.password);
    if (e3) errores.password = e3;
  }
  if (!u.rol) errores.rol = 'Debes seleccionar un rol';
  return errores;
}
