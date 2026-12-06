import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ roles }) {
  const { estaAutenticado, usuario, cargando } = useAuth()
  const location = useLocation()

  if (cargando) return <p>Verificando sesión…</p>

  if (!estaAutenticado) {
    return <Navigate to="/login" replace state={{ desde: location }} />
  }

  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/no-autorizado" replace />
  }

  return <Outlet />
}