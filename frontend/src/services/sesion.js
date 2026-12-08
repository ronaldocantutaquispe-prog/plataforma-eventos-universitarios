// Devuelve el usuario con sesión iniciada.
// 1) Si el login guardó {id, rol} en localStorage con la clave "usuario", se usa ese.
// 2) Si no, para pruebas se usa VITE_USUARIO_ID / VITE_USUARIO_ROL del archivo .env.
// Cuando Frontend A tenga su AuthContext, solo hay que cambiar esta función.
export function obtenerUsuario() {
  try {
    const guardado = JSON.parse(localStorage.getItem('usuario'));
    if (guardado && guardado.id) return guardado;
  } catch {
    // sin sesión guardada
  }
  const id = import.meta.env.VITE_USUARIO_ID;
  if (id) {
    return { id, rol: import.meta.env.VITE_USUARIO_ROL || 'Estudiante' };
  }
  return null;
}
