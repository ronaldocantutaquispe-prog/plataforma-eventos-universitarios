import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ modo }) {
  const registro = modo === 'registro';
  const { usuario, iniciarSesion, registrarse } = useAuth();
  const navegar = useNavigate();
  const location = useLocation();
  const [formulario, setFormulario] = useState({ nombre: '', correo: '', password: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;
  const cambiar = (e) => setFormulario({ ...formulario, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      if (registro) {
        const data = await registrarse(formulario);
        if (data.token) navegar('/', { replace: true });
        else navegar('/login', { replace: true, state: { mensaje: data.mensaje } });
      } else {
        await iniciarSesion({ correo: formulario.correo, password: formulario.password });
        navegar('/', { replace: true });
      }
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'No se pudo completar la operación.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="auth-fondo">
      <section className="auth-tarjeta">
        <div className="auth-icono">EU</div>
        <p className="sobretitulo">PLATAFORMA UNIVERSITARIA</p>
        <h1>{registro ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}</h1>
        <p className="auth-descripcion">{registro ? 'Regístrate para descubrir e inscribirte a eventos.' : 'Ingresa para continuar con tus actividades.'}</p>

        {!registro && location.state?.mensaje && <div className="alerta alerta-info" role="status">{location.state.mensaje}</div>}
        {error && <div className="alerta alerta-error" role="alert">{error}</div>}

        <form onSubmit={enviar} className="formulario">
          {registro && (
            <label>Nombre completo
              <input name="nombre" value={formulario.nombre} onChange={cambiar} placeholder="Ej. Ana Pérez" minLength={2} maxLength={80} required />
            </label>
          )}
          <label>Correo electrónico
            <input type="email" name="correo" value={formulario.correo} onChange={cambiar} placeholder="tu@universidad.edu" autoComplete="email" required />
          </label>
          <label>Contraseña
            <input type="password" name="password" value={formulario.password} onChange={cambiar} placeholder="Mínimo 8 caracteres" minLength={8} autoComplete={registro ? 'new-password' : 'current-password'} required />
          </label>
          <button className="boton boton-ancho" type="submit" disabled={cargando}>
            {cargando ? 'Procesando…' : registro ? 'Crear cuenta de estudiante' : 'Iniciar sesión'}
          </button>
        </form>
        <p className="auth-pie">
          {registro ? '¿Ya tienes una cuenta?' : '¿Todavía no tienes una cuenta?'}{' '}
          <Link to={registro ? '/login' : '/registro'}>{registro ? 'Inicia sesión' : 'Regístrate'}</Link>
        </p>
        {registro && <p className="nota-seguridad">Las cuentas nuevas se registran como estudiantes. El rol de organizador lo asigna el administrador.</p>}
      </section>
    </main>
  );
}
