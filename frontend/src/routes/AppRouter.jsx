import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from '../components/Layout'
import ProtectedRoute from './ProtectedRoute'
import PublicOnlyRoute from './PublicOnlyRoute'

import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import EventosPage from '../pages/EventosPage'
import EventoDetallePage from '../pages/EventoDetallePage'
import MisInscripcionesPage from '../pages/MisInscripcionesPage'
import EventoFormPage from '../pages/EventoFormPage'
import InscritosPage from '../pages/InscritosPage'
import NoAutorizadoPage from '../pages/NoAutorizadoPage'
import NotFoundPage from '../pages/NotFoundPage'

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/eventos" replace />} />

        {/* Solo visitantes sin sesión */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
        </Route>

        {/* Cualquier usuario con sesión */}
        <Route element={<ProtectedRoute />}>
          <Route path="/eventos" element={<EventosPage />} />
          <Route path="/eventos/:id" element={<EventoDetallePage />} />
        </Route>

        {/* Solo estudiante */}
        <Route element={<ProtectedRoute roles={['estudiante']} />}>
          <Route path="/mis-inscripciones" element={<MisInscripcionesPage />} />
        </Route>

        {/* Solo organizador */}
        <Route element={<ProtectedRoute roles={['organizador']} />}>
          <Route path="/eventos/nuevo" element={<EventoFormPage />} />
          <Route path="/eventos/:id/editar" element={<EventoFormPage />} />
          <Route path="/eventos/:id/inscritos" element={<InscritosPage />} />
        </Route>

        <Route path="/no-autorizado" element={<NoAutorizadoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}