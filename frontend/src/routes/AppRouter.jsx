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
      {/* Pantallas de acceso: ocupan toda la pantalla, sin Navbar */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
      </Route>

      {/* Resto de la aplicación, con Navbar */}
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/eventos" replace />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/eventos" element={<EventosPage />} />
          <Route path="/eventos/:id" element={<EventoDetallePage />} />
        </Route>

        <Route element={<ProtectedRoute roles={['estudiante']} />}>
          <Route path="/mis-inscripciones" element={<MisInscripcionesPage />} />
        </Route>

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