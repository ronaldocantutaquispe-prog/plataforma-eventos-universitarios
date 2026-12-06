import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PublicOnlyRoute() {
  const { estaAutenticado, cargando } = useAuth()
  if (cargando) return <p>Cargando…</p>
  return estaAutenticado ? <Navigate to="/eventos" replace /> : <Outlet />
}