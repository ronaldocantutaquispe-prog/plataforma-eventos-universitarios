import { useCallback, useEffect, useState } from 'react';
import {
  obtenerEventos,
  obtenerMisInscripciones,
  inscribirse,
  cancelarInscripcion,
} from '../services/eventosApi';
import { obtenerUsuario } from '../services/sesion';
import Mensaje from '../components/Mensaje';
import '../styles/vistas.css';

export default function EventosPage() {
  const usuario = obtenerUsuario();
  const [eventos, setEventos] = useState([]);
  const [inscripciones, setInscripciones] = useState({}); // evento_id -> inscripcion_id
  const [msg, setMsg] = useState({ tipo: '', texto: '' });
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    try {
      const datos = await obtenerEventos();
      setEventos(datos.eventos || []);
      if (usuario) {
        const mias = await obtenerMisInscripciones(usuario.id);
        const mapa = {};
        (mias.inscripciones || []).forEach((i) => {
          if (i.evento) mapa[i.evento.id] = i.id;
        });
        setInscripciones(mapa);
      }
    } catch (e) {
      setMsg({ tipo: 'error', texto: e.message });
    } finally {
      setCargando(false);
    }
  }, [usuario?.id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleInscribir = async (eventoId) => {
    setMsg({ tipo: '', texto: '' });
    try {
      await inscribirse(usuario.id, eventoId);
      setMsg({ tipo: 'ok', texto: 'Te inscribiste al evento.' });
      await cargar();
    } catch (e) {
      setMsg({ tipo: 'error', texto: e.message });
    }
  };

  const handleCancelar = async (eventoId) => {
    setMsg({ tipo: '', texto: '' });
    try {
      await cancelarInscripcion(inscripciones[eventoId]);
      setMsg({ tipo: 'ok', texto: 'Cancelaste tu inscripción.' });
      await cargar();
    } catch (e) {
      setMsg({ tipo: 'error', texto: e.message });
    }
  };

  return (
    <main className="vista">
      <h1>Eventos disponibles</h1>
      <Mensaje tipo={msg.tipo} texto={msg.texto} />
      {!usuario && (
        <Mensaje tipo="error" texto="Inicia sesión para inscribirte a un evento." />
      )}
      {cargando && <p className="vacio">Cargando eventos…</p>}
      {!cargando && eventos.length === 0 && (
        <p className="vacio">Todavía no hay eventos publicados.</p>
      )}

      {eventos.map((ev) => {
        const restantes = ev.cupos_disponibles;
        const lleno = restantes === 0;
        const yaInscrito = Boolean(inscripciones[ev.id]);
        return (
          <article key={ev.id} className="tarjeta">
            <h3>{ev.titulo}</h3>
            <p>{ev.descripcion}</p>
            <p className="detalle">
              {ev.lugar} · {new Date(ev.fecha).toLocaleString()}
            </p>
            <p className={`cupos ${lleno ? 'lleno' : ''}`}>
              {lleno
                ? 'Cupo lleno'
                : restantes !== undefined
                ? `Cupos disponibles: ${restantes} de ${ev.cupo}`
                : `Cupo total: ${ev.cupo}`}
            </p>
            {usuario &&
              (yaInscrito ? (
                <button
                  className="boton boton-cancelar"
                  onClick={() => handleCancelar(ev.id)}
                >
                  Cancelar inscripción
                </button>
              ) : (
                <button
                  className="boton"
                  disabled={lleno}
                  onClick={() => handleInscribir(ev.id)}
                >
                  Inscribirme
                </button>
              ))}
          </article>
        );
      })}
    </main>
  );
}
