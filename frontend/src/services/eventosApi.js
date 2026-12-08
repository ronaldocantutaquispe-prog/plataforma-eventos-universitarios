const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function request(ruta, opciones = {}) {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...opciones,
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisa que el backend esté encendido.');
  }
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos.error || 'Ocurrió un error en el servidor');
  return datos;
}

export const obtenerEventos = () => request('/eventos');

export const inscribirse = (usuario_id, evento_id) =>
  request('/inscripciones', {
    method: 'POST',
    body: JSON.stringify({ usuario_id, evento_id }),
  });

export const cancelarInscripcion = (inscripcionId) =>
  request(`/inscripciones/${inscripcionId}`, { method: 'DELETE' });

export const obtenerMisInscripciones = (usuario_id) =>
  request(`/usuarios/${usuario_id}/inscripciones`);

export const obtenerInscritos = (evento_id) =>
  request(`/eventos/${evento_id}/inscritos`);

export const marcarAsistencia = (inscripcionId, asistencia) =>
  request(`/inscripciones/${inscripcionId}/asistencia`, {
    method: 'PATCH',
    body: JSON.stringify({ asistencia }),
  });
