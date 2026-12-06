import { NavLink } from 'react-router-dom'
import calendario from '../assets/images/calendario.svg'
import './AuthLayout.css'

export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <aside className="auth-card__lado">
          <p className="auth-marca">Eventos universitarios</p>

          <div className="auth-ilustracion" aria-hidden="true">
            <img src={calendario} alt="" />
          </div>

          <div>
            <p className="auth-card__lema">
              Charlas, talleres y torneos de tu universidad, en un solo lugar.
            </p>
            <p className="auth-card__detalle">
              Inscríbete, reserva tu cupo y no te pierdas nada.
            </p>
          </div>
        </aside>

        <section className="auth-card__form">
          <nav className="auth-tabs" aria-label="Acceso">
            <div className="auth-tabs__grupo">
              <NavLink to="/login">Iniciar sesión</NavLink>
              <NavLink to="/registro">Registrarse</NavLink>
            </div>
          </nav>

          <div className="auth-card__contenido">{children}</div>
        </section>
      </div>
    </div>
  )
}