const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validarLogin({ email, password }) {
  const errores = {}
  if (!email.trim()) errores.email = 'Ingresa tu correo.'
  else if (!EMAIL_RE.test(email)) errores.email = 'El correo no tiene un formato válido.'
  if (!password) errores.password = 'Ingresa tu contraseña.'
  return errores
}

// Convierte el error de axios en un mensaje legible
export function mensajeDeError(error) {
  if (!error.response) {
    return 'No se pudo conectar con el servidor.'
  }
  const data = error.response.data
  if (Array.isArray(data?.errores)) {
    return data.errores.map((e) => e.mensaje || e.msg || e).join(' ')
  }
  if (data?.mensaje || data?.message) return data.mensaje || data.message
  if (error.response.status >= 500) return 'El servidor no está disponible o tuvo un problema.'
  return 'Ocurrió un error inesperado.'
}

export function validarRegistro({ nombre, email, password, confirmar, rol }) {
  const errores = {}

  if (nombre.trim().length < 3) {
    errores.nombre = 'El nombre debe tener al menos 3 caracteres.'
  }

  if (!EMAIL_RE.test(email)) {
    errores.email = 'El correo no tiene un formato válido.'
  }

  if (password.length < 6) {
    errores.password = 'La contraseña debe tener al menos 6 caracteres.'
  }

  if (confirmar !== password) {
    errores.confirmar = 'Las contraseñas no coinciden.'
  }

  if (!['estudiante', 'organizador'].includes(rol)) {
    errores.rol = 'Elige un tipo de cuenta.'
  }

  return errores
}