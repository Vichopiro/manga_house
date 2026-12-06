import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AuthApi } from '../api/services.js';
import { leerSesion, guardarSesion, borrarSesion } from '../api/storage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const s = leerSesion();
    return s ? s.usuario : null;
  });
  const [cargando, setCargando] = useState(() => !!leerSesion());

  useEffect(() => {
    const sesion = leerSesion();
    if (!sesion) {
      setCargando(false);
      return;
    }
    AuthApi.perfil()
      .then((perfil) => {
        const actual = leerSesion();
        if (actual) guardarSesion({ ...actual, usuario: perfil });
        setUsuario(perfil);
      })
      .catch(() => {
        borrarSesion();
        setUsuario(null);
      })
      .finally(() => setCargando(false));
  }, []);

  const iniciar = useCallback((datos) => {
    guardarSesion({ accessToken: datos.accessToken, refreshToken: datos.refreshToken, usuario: datos.usuario });
    setUsuario(datos.usuario);
  }, []);

  const login = useCallback(async (email, password) => {
    const datos = await AuthApi.login(email.trim().toLowerCase(), password);
    iniciar(datos);
    return datos.usuario;
  }, [iniciar]);

  const registrar = useCallback(async (nombre, email, password) => {
    const datos = await AuthApi.registrar(nombre.trim(), email.trim().toLowerCase(), password);
    iniciar(datos);
    return datos.usuario;
  }, [iniciar]);

  const logout = useCallback(() => {
    borrarSesion();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, cargando, login, registrar, logout, esAdmin: usuario?.rol === 'ADMIN', esStaff: usuario?.rol === 'ADMIN' || usuario?.rol === 'VENDEDOR' }),
    [usuario, cargando, login, registrar, logout]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
