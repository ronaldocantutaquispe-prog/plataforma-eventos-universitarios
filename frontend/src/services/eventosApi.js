import api from './api';

export const obtenerEventos = () => api.get('/eventos').then((r) => r.data);
export const obtenerEvento = (id) => api.get('/eventos/' + id).then((r) => r.data);
export const crearEvento = (datos) => api.post('/eventos', datos).then((r) => r.data);
export const actualizarEvento = (id, datos) => api.put('/eventos/' + id, datos).then((r) => r.data);
export const eliminarEvento = (id) => api.delete('/eventos/' + id).then((r) => r.data);
export const inscribirse = (evento_id) => api.post('/inscripciones', { evento_id }).then((r) => r.data);
export const cancelarInscripcion = (id) => api.delete('/inscripciones/' + id).then((r) => r.data);
export const obtenerMisInscripciones = (id) => api.get('/usuarios/' + id + '/inscripciones').then((r) => r.data);
export const obtenerInscritos = (id) => api.get('/eventos/' + id + '/inscritos').then((r) => r.data);
export const marcarAsistencia = (id, asistencia) => api.patch('/inscripciones/' + id + '/asistencia', { asistencia }).then((r) => r.data);
