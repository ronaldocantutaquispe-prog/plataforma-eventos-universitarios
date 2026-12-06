import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/AuthLayout'
import FormField from '../components/FormField'
import BotonOjo from '../components/BotonOjo'
import Alert from '../components/Alert'
import { mensajeDeError, validarRegistro } from '../utils/validators'

export default function RegisterPage() {
  const { registrarse } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmar: '',
    rol: 'estudiante',
  })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [verPassword, setVerPassword] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setErrorServidor('')

    const errs = validarRegistro(form)
    setErrores(errs)
    if (Object.keys(errs).length > 0) return

    // Solo enviamos lo que el backend necesita: "confirmar" sirve únicamente en el front
    const datos = {
      nombre: form.nombre.trim(),
      email: form.email.trim(),
      password: form.password,
      rol: form.rol,
    }

    setEnviando(true)
    try {
      await registrarse(datos)
      navigate('/eventos', { replace: true })
    } catch (err) {
      setErrorServidor(mensajeDeError(err))
    } finally {
      setEnviando(false)
    }
  }

  const ojo = (
    <BotonOjo visible={verPassword} onClick={() => setVerPassword(!verPassword)} />
  )

  return (
    <AuthLayout>
      <h1>Crea tu cuenta</h1>
      <p className="auth-subtitulo">Inscríbete a charlas, talleres y torneos.</p>

      <form onSubmit={onSubmit} noValidate>
        <Alert>{errorServidor}</Alert>

        <FormField
          label="Nombre completo"
          name="nombre"
          placeholder="Ingresa tu nombre"
          autoComplete="name"
          value={form.nombre}
          onChange={onChange}
          error={errores.nombre}
        />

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

        <div className="campos-fila">
          <FormField
            label="Contraseña"
            name="password"
            type={verPassword ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="new-password"
            value={form.password}
            onChange={onChange}
            error={errores.password}
            accion={ojo}
          />

          <FormField
            label="Repite la contraseña"
            name="confirmar"
            type={verPassword ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="new-password"
            value={form.confirmar}
            onChange={onChange}
            error={errores.confirmar}
            accion={ojo}
          />
        </div>

        <FormField
          as="select"
          label="Tipo de cuenta"
          name="rol"
          value={form.rol}
          onChange={onChange}
          error={errores.rol}
        >
          <option value="estudiante">Estudiante: quiero inscribirme a eventos</option>
          <option value="organizador">Organizador: quiero crear eventos</option>
        </FormField>

        <button className="btn-auth" disabled={enviando}>
          {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>

      <p className="auth-pie">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </AuthLayout>
  )
}