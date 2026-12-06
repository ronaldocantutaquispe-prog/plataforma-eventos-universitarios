import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/AuthLayout'
import FormField from '../components/FormField'
import Alert from '../components/Alert'
import BotonOjo from '../components/BotonOjo'
import { mensajeDeError, validarLogin } from '../utils/validators'


export default function LoginPage() {
  const { iniciarSesion } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = location.state?.desde?.pathname || '/eventos'

  const [form, setForm] = useState({ email: '', password: '' })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [verPassword, setVerPassword] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setErrorServidor('')

    const errs = validarLogin(form)
    setErrores(errs)
    if (Object.keys(errs).length > 0) return

    setEnviando(true)
    try {
      await iniciarSesion({ email: form.email.trim(), password: form.password })
      navigate(destino, { replace: true })
    } catch (err) {
      setErrorServidor(mensajeDeError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout>
      <h1>Bienvenido de vuelta</h1>
      <p className="auth-subtitulo">Inicia sesión para ver y reservar tus eventos.</p>

      <form onSubmit={onSubmit} noValidate>
        <Alert>{errorServidor}</Alert>

        <FormField
          label="Correo electrónico"
          name="email"
          type="email"
          placeholder="Ingresa tu correo"
          autoComplete="email"
          value={form.email}
          onChange={onChange}
          error={errores.email}
        />

        <FormField
          label="Contraseña"
          name="password"
          type={verPassword ? 'text' : 'password'}
          placeholder="••••••••"
          autoComplete="current-password"
          value={form.password}
          onChange={onChange}
          error={errores.password}
          accion={<BotonOjo visible={verPassword} onClick={() => setVerPassword(!verPassword)} />}
        />

        <button className="btn-auth" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>

      <p className="auth-pie">
        ¿Aún no tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </AuthLayout>
  )
}