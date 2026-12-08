import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import EventosPage from './pages/EventosPage';
import MisInscripcionesPage from './pages/MisInscripcionesPage';
import PanelOrganizadorPage from './pages/PanelOrganizadorPage';
import AuthPage from './pages/AuthPage';
import './index.css';

function RutaProtegida({ children, rol }) {
  const { usuario, cargando } = useAuth();
  if (cargando) return <div className="pantalla-carga">Comprobando tu sesión…</div>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (rol && String(usuario.rol).toLowerCase() !== rol) return <Navigate to="/" replace />;
  return children;
}

function BarraNavegacion() {
  const { usuario, cerrarSesion, esOrganizador } = useAuth();
  const navegar = useNavigate();
  const salir = () => { cerrarSesion(); navegar('/'); };

  return (
    <header className="barra">
      <div className="barra-contenido">
        <Link className="marca" to="/">
          <span className="marca-icono">EU</span>
          <span>Eventos<span className="marca-acento">U</span></span>
        </Link>
        <nav className="navegacion" aria-label="Navegación principal">
          <NavLink to="/" end>Eventos</NavLink>
          {usuario && !esOrganizador && <NavLink to="/mis-inscripciones">Mis inscripciones</NavLink>}
          {usuario && esOrganizador && <NavLink to="/organizador">Panel organizador</NavLink>}
        </nav>
        <div className="cuenta">
          {usuario ? (
            <>
              <span className="saludo">Hola, {usuario.nombre.split(' ')[0]}</span>
              <button className="boton boton-secundario boton-pequeno" onClick={salir}>Cerrar sesión</button>
            </>
          ) : (
            <>
              <Link className="enlace-login" to="/login">Iniciar sesión</Link>
              <Link className="boton boton-pequeno" to="/registro">Crear cuenta</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Contenido() {
  return (
    <>
      <BarraNavegacion />
      <Routes>
        <Route path="/" element={<EventosPage />} />
        <Route path="/login" element={<AuthPage modo="login" />} />
        <Route path="/registro" element={<AuthPage modo="registro" />} />
        <Route path="/mis-inscripciones" element={<RutaProtegida rol="estudiante"><MisInscripcionesPage /></RutaProtegida>} />
        <Route path="/organizador" element={<RutaProtegida rol="organizador"><PanelOrganizadorPage /></RutaProtegida>} />
        <Route path="*" element={<main className="contenedor"><div className="estado-vacio"><h2>Página no encontrada</h2><Link to="/">Volver a eventos</Link></div></main>} />
      </Routes>
      <footer className="pie">Plataforma de Eventos Universitarios · Proyecto académico</footer>
    </>
  );
}

export default function App() {
  return <AuthProvider><Contenido /></AuthProvider>;
}
