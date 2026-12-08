import { useCallback, useEffect, useState } from 'react';
import {
  actualizarEvento, crearEvento, eliminarEvento, obtenerEventos, obtenerInscritos, marcarAsistencia
} from '../services/eventosApi';
import { useAuth } from '../context/AuthContext';

const vacio = { titulo: '', descripcion: '', fecha: '', lugar: '', cupo: 30 };
const fechaInput = (fecha) => {
  const d = new Date(fecha);
  const ajustada = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return ajustada.toISOString().slice(0, 16);
};

export default function PanelOrganizadorPage() {
  const { usuario } = useAuth();
  const [eventos, setEventos] = useState([]);
  const [formulario, setFormulario] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [eventoId, setEventoId] = useState('');
  const [resumen, setResumen] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const data = await obtenerEventos();
      setEventos((data.eventos || []).filter((ev) => ev.organizador_id === usuario.id));
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudieron cargar tus eventos.');
    } finally {
      setCargando(false);
    }
  }, [usuario.id]);

  useEffect(() => { cargar(); }, [cargar]);

  const cambiar = (e) => setFormulario({ ...formulario, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje('');
    try {
      const datos = {
        ...formulario,
        cupo: Number(formulario.cupo),
        fecha: new Date(formulario.fecha).toISOString()
      };
      if (editando) await actualizarEvento(editando, datos);
      else await crearEvento(datos);
      setMensaje(editando ? 'Evento actualizado correctamente.' : 'Evento creado correctamente.');
      setFormulario(vacio);
      setEditando(null);
      await cargar();
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudo guardar el evento.');
    } finally {
      setGuardando(false);
    }
  };

  const editar = (ev) => {
    setEditando(ev.id);
    setFormulario({
      titulo: ev.titulo,
      descripcion: ev.descripcion,
      fecha: fechaInput(ev.fecha),
      lugar: ev.lugar,
      cupo: ev.cupo
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminar = async (ev) => {
    if (!window.confirm('¿Eliminar el evento "' + ev.titulo + '"? También se eliminarán sus inscripciones.')) return;
    try {
      await eliminarEvento(ev.id);
      setMensaje('Evento eliminado correctamente.');
      if (eventoId === ev.id) { setEventoId(''); setResumen(null); }
      await cargar();
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudo eliminar el evento.');
    }
  };

  const verInscritos = async (id) => {
    setEventoId(id);
    setResumen(null);
    if (!id) return;
    try {
      setResumen(await obtenerInscritos(id));
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudo cargar la lista de inscritos.');
    }
  };

  const asistencia = async (item) => {
    try {
      await marcarAsistencia(item.id, !item.asistencia);
      setResumen(await obtenerInscritos(eventoId));
      setMensaje('Asistencia actualizada.');
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudo actualizar la asistencia.');
    }
  };

  const cancelarEdicion = () => { setEditando(null); setFormulario(vacio); };

  return (
    <main className="contenedor pagina-interior">
      <div className="encabezado-seccion">
        <div><span className="sobretitulo">GESTIÓN DE ACTIVIDADES</span><h1>Panel del organizador</h1><p>Publica eventos, administra sus datos y controla la asistencia.</p></div>
        <span className="rol-chip">Organizador</span>
      </div>
      {mensaje && <div className="alerta alerta-info" role="status">{mensaje}</div>}

      <section className="panel-bloque">
        <div className="panel-titulo"><div><span className="sobretitulo">{editando ? 'ACTUALIZAR PUBLICACIÓN' : 'NUEVA PUBLICACIÓN'}</span><h2>{editando ? 'Editar evento' : 'Crear un evento'}</h2></div></div>
        <form className="formulario formulario-evento" onSubmit={guardar}>
          <label>Título del evento<input name="titulo" value={formulario.titulo} onChange={cambiar} maxLength={120} required placeholder="Ej. Taller de desarrollo web" /></label>
          <label>Lugar<input name="lugar" value={formulario.lugar} onChange={cambiar} maxLength={120} required placeholder="Ej. Auditorio principal" /></label>
          <label className="campo-completo">Descripción<textarea name="descripcion" value={formulario.descripcion} onChange={cambiar} rows={3} maxLength={1000} required placeholder="Describe brevemente la actividad…" /></label>
          <label>Fecha y hora<input type="datetime-local" name="fecha" value={formulario.fecha} onChange={cambiar} required /></label>
          <label>Cupo máximo<input type="number" name="cupo" value={formulario.cupo} onChange={cambiar} min="1" max="10000" required /></label>
          <div className="acciones-form campo-completo">
            <button className="boton" type="submit" disabled={guardando}>{guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Publicar evento'}</button>
            {editando && <button className="boton boton-secundario" type="button" onClick={cancelarEdicion}>Cancelar edición</button>}
          </div>
        </form>
      </section>

      <section className="panel-bloque">
        <div className="panel-titulo"><div><span className="sobretitulo">TUS PUBLICACIONES</span><h2>Eventos creados</h2></div><span className="contador">{eventos.length} eventos</span></div>
        {cargando && <p className="texto-suave">Cargando…</p>}
        {!cargando && eventos.length === 0 && <div className="estado-vacio"><h3>Aún no publicaste eventos</h3><p>Completa el formulario para crear tu primera actividad.</p></div>}
        <div className="lista-organizador">
          {eventos.map((ev) => (
            <article className="fila-evento" key={ev.id}>
              <div className="fila-evento-info"><h3>{ev.titulo}</h3><p>{new Date(ev.fecha).toLocaleString('es-BO')} · {ev.lugar}</p><span>{ev.inscritos_actuales ?? 0} de {ev.cupo} inscritos</span></div>
              <div className="fila-evento-acciones">
                <button className="boton boton-secundario boton-pequeno" onClick={() => verInscritos(ev.id)}>Inscritos</button>
                <button className="boton boton-secundario boton-pequeno" onClick={() => editar(ev)}>Editar</button>
                <button className="boton boton-cancelar boton-pequeno" onClick={() => eliminar(ev)}>Eliminar</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel-bloque">
        <div className="panel-titulo"><div><span className="sobretitulo">CONTROL DE PARTICIPACIÓN</span><h2>Lista de inscritos</h2></div></div>
        <label className="selector-evento">Selecciona un evento
          <select value={eventoId} onChange={(e) => verInscritos(e.target.value)}>
            <option value="">Elige uno de tus eventos</option>
            {eventos.map((ev) => <option key={ev.id} value={ev.id}>{ev.titulo}</option>)}
          </select>
        </label>
        {resumen && <>
          <p className="resumen-inscritos">{resumen.total_inscritos} estudiantes inscritos de {resumen.cupo} cupos</p>
          {resumen.inscritos.length === 0 ? <p className="texto-suave">Este evento todavía no tiene inscritos.</p> : (
            <div className="tabla-scroll"><table className="tabla-inscritos">
              <thead><tr><th>Estudiante</th><th>Correo</th><th>Asistencia</th></tr></thead>
              <tbody>{resumen.inscritos.map((i) => (
                <tr key={i.id}>
                  <td>{i.usuario?.nombre}</td><td>{i.usuario?.correo}</td>
                  <td><label className="check-asistencia"><input type="checkbox" checked={i.asistencia} onChange={() => asistencia(i)} /><span>{i.asistencia ? 'Presente' : 'Pendiente'}</span></label></td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
        </>}
      </section>
    </main>
  );
}
