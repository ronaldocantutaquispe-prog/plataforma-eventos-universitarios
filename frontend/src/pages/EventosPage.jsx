import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelarInscripcion, inscribirse, obtenerEventos, obtenerMisInscripciones } from '../services/eventosApi';
import { useAuth } from '../context/AuthContext';

const fechaBonita = (fecha) => new Date(fecha).toLocaleString('es-BO', { dateStyle: 'medium', timeStyle: 'short' });

export default function EventosPage() {
  const { usuario, esEstudiante } = useAuth();
  const [eventos, setEventos] = useState([]);
  const [inscripciones, setInscripciones] = useState({});
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = useCallback(async () => {
    try {
      const datos = await obtenerEventos();
      setEventos(datos.eventos || []);
      if (usuario && esEstudiante) {
        const mias = await obtenerMisInscripciones(usuario.id);
        const mapa = {};
        (mias.inscripciones || []).forEach((i) => { if (i.evento) mapa[i.evento.id] = i.id; });
        setInscripciones(mapa);
      } else setInscripciones({});
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudieron cargar los eventos.');
    } finally {
      setCargando(false);
    }
  }, [usuario, esEstudiante]);

  useEffect(() => { cargar(); }, [cargar]);

  const ejecutar = async (evento, cancelar = false) => {
    setProcesando(evento.id);
    setMensaje('');
    try {
      if (cancelar) {
        await cancelarInscripcion(inscripciones[evento.id]);
        setMensaje('Tu inscripción fue cancelada y el cupo quedó disponible.');
      } else {
        await inscribirse(evento.id);
        setMensaje('¡Inscripción realizada correctamente!');
      }
      await cargar();
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudo completar la operación.');
      await cargar();
    } finally {
      setProcesando('');
    }
  };

  const visibles = eventos.filter((ev) =>
    (ev.titulo + ' ' + ev.descripcion + ' ' + ev.lugar).toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <main className="contenedor">
      <section className="portada">
        <div className="portada-contenido">
          <span className="sobretitulo">CONECTA · PARTICIPA · APRENDE</span>
          <h1>Lo que pasa en tu universidad, <span>empieza aquí.</span></h1>
          <p>Descubre charlas, talleres y actividades. Encuentra tu próximo evento y reserva tu lugar.</p>
          {!usuario && <Link className="boton" to="/registro">Únete a la comunidad <span aria-hidden="true">→</span></Link>}
        </div>
        <div className="portada-grafico" aria-hidden="true">
          <div className="grafico-circulo"><span>EVENTOS</span><strong>U</strong><small>UNIVERSITARIOS</small></div>
          <span className="grafico-punto punto-uno" /><span className="grafico-punto punto-dos" />
        </div>
      </section>

      <section className="seccion-eventos">
        <div className="encabezado-seccion">
          <div><span className="sobretitulo">AGENDA UNIVERSITARIA</span><h2>Próximos eventos</h2><p>Explora las actividades disponibles.</p></div>
          <label className="buscador"><span aria-hidden="true">⌕</span><input aria-label="Buscar eventos" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre o lugar…" /></label>
        </div>

        {mensaje && <div className="alerta alerta-info" role="status">{mensaje}</div>}
        {cargando && <div className="estado-vacio">Cargando eventos…</div>}
        {!cargando && visibles.length === 0 && <div className="estado-vacio"><h3>No encontramos eventos</h3><p>Prueba con otra búsqueda o vuelve más tarde.</p></div>}

        <div className="eventos-grid">
          {visibles.map((ev) => {
            const restantes = Number(ev.cupos_disponibles ?? ev.cupo);
            const lleno = restantes <= 0;
            const miInscripcion = inscripciones[ev.id];
            return (
              <article className="evento-card" key={ev.id}>
                <div className="evento-barra"><span className="evento-etiqueta">EVENTO UNIVERSITARIO</span><span className={lleno ? 'estado-cupo estado-lleno' : 'estado-cupo'}>{lleno ? 'Cupo completo' : restantes + ' lugares'}</span></div>
                <h3>{ev.titulo}</h3>
                <p className="evento-descripcion">{ev.descripcion}</p>
                <div className="evento-datos">
                  <span><b>Fecha</b>{fechaBonita(ev.fecha)}</span>
                  <span><b>Lugar</b>{ev.lugar}</span>
                </div>
                <div className="evento-pie">
                  <span className="evento-aforo">{ev.inscritos_actuales ?? (ev.cupo - restantes)} / {ev.cupo} inscritos</span>
                  {esEstudiante && (miInscripcion ? (
                    <button className="boton boton-cancelar" disabled={procesando === ev.id} onClick={() => ejecutar(ev, true)}>{procesando === ev.id ? 'Procesando…' : 'Cancelar'}</button>
                  ) : (
                    <button className="boton" disabled={lleno || procesando === ev.id} onClick={() => ejecutar(ev)}>{procesando === ev.id ? 'Procesando…' : 'Inscribirme'}</button>
                  ))}
                </div>
                {!usuario && <p className="evento-aviso"><Link to="/login">Inicia sesión</Link> para inscribirte.</p>}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
