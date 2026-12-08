import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authServices';
import { TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUsuario(null);
  }, []);

  const iniciarSesion = useCallback(async (credenciales) => {
    const data = await authService.login(credenciales);
    if (!data.token) throw new Error('El servidor no devolvió un token de acceso.');
    localStorage.setItem(TOKEN_KEY, data.token);
    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  const registrarse = useCallback(async (datos) => {
    const data = await authService.registrar(datos);
    if (data.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      setUsuario(data.usuario);
    }
    return data;
  }, []);

  useEffect(() => {
    let activo = true;
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setCargando(false);
      return () => { activo = false; };
    }
    authService.obtenerPerfil()
      .then((data) => { if (activo) setUsuario(data.usuario); })
      .catch(() => { localStorage.removeItem(TOKEN_KEY); if (activo) setUsuario(null); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, []);

  useEffect(() => {
    window.addEventListener('auth:expired', cerrarSesion);
    return () => window.removeEventListener('auth:expired', cerrarSesion);
  }, [cerrarSesion]);

  const rol = String(usuario?.rol || '').toLowerCase();
  const value = useMemo(() => ({
    usuario, cargando, estaAutenticado: Boolean(usuario),
    esOrganizador: rol === 'organizador', esEstudiante: rol === 'estudiante',
    iniciarSesion, registrarse, cerrarSesion
  }), [usuario, cargando, rol, iniciarSesion, registrarse, cerrarSesion]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  return contexto;
}
