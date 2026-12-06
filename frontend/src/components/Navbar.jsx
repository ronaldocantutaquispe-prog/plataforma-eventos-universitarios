import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { usuario, estaAutenticado, esOrganizador, esEstudiante, cerrarSesion } = useAuth()
  const navigate = useNavigate()

  const salir = () => {
    cerrarSesion()
    navigate('/login')
  }

  return (
    <header>
      <Link to="/">Eventos universitarios</Link>

      <nav>
        {estaAutenticado && <NavLink to="/eventos" end>Eventos</NavLink>}
        {esEstudiante && <NavLink to="/mis-inscripciones">Mis inscripciones</NavLink>}
        {esOrganizador && <NavLink to="/eventos/nuevo">Crear evento</NavLink>}
      </nav>

      <div>
        {estaAutenticado ? (
          <>
            <span>{usuario.nombre} ({usuario.rol})</span>
            <button onClick={salir}>Cerrar sesión</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Iniciar sesión</NavLink>
            <NavLink to="/registro">Crear cuenta</NavLink>
          </>
        )}
      </div>
    </header>
  )
}