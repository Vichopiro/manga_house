const CLAVE = 'mangahouse.sesion';

export function leerSesion() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? JSON.parse(crudo) : null;
  } catch (e) {
    return null;
  }
}

export function guardarSesion(sesion) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
  } catch (e) {
    /* sin almacenamiento disponible */
  }
}

export function borrarSesion() {
  try {
    localStorage.removeItem(CLAVE);
  } catch (e) {
    /* sin almacenamiento disponible */
  }
}
