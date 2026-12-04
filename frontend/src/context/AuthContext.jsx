import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as authService from '../services/authServices'
import { TOKEN_KEY } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUsuario(null)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setCargando(false)
      return
    }
    authService
      .obtenerPerfil()
      .then((data) => setUsuario(data.usuario))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setCargando(false))
  }, [])

  useEffect(() => {
    window.addEventListener('auth:expired', cerrarSesion)
    return () => window.removeEventListener('auth:expired', cerrarSesion)
  }, [cerrarSesion])

  const iniciarSesion = async (credenciales) => {
    const { token, usuario } = await authService.login(credenciales)
    localStorage.setItem(TOKEN_KEY, token)
    setUsuario(usuario)
    return usuario
  }

  const registrarse = async (datos) => {
    const { token, usuario } = await authService.registrar(datos)
    localStorage.setItem(TOKEN_KEY, token)
    setUsuario(usuario)
    return usuario
  }

  const value = {
    usuario,
    cargando,
    estaAutenticado: !!usuario,
    esOrganizador: usuario?.rol === 'organizador',
    esEstudiante: usuario?.rol === 'estudiante',
    iniciarSesion,
    registrarse,
    cerrarSesion,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}