import { useCallback, useEffect, useState } from 'react';
import { obtenerMisInscripciones, cancelarInscripcion } from '../services/eventosApi';
import { obtenerUsuario } from '../services/sesion';
import Mensaje from '../components/Mensaje';
import '../styles/vistas.css';

export default function MisInscripcionesPage() {
  const usuario = obtenerUsuario();
  const [lista, setLista] = useState([]);
  const [msg, setMsg] = useState({ tipo: '', texto: '' });
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    if (!usuario) {
      setCargando(false);
      return;
    }
    try {
      const datos = await obtenerMisInscripciones(usuario.id);
      setLista(datos.inscripciones || []);
    } catch (e) {
      setMsg({ tipo: 'error', texto: e.message });
    } finally {
      setCargando(false);
    }
  }, [usuario?.id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleCancelar = async (id) => {
    setMsg({ tipo: '', texto: '' });
    try {
      await cancelarInscripcion(id);
      setMsg({ tipo: 'ok', texto: 'Cancelaste tu inscripción.' });
      await cargar();
    } catch (e) {
      setMsg({ tipo: 'error', texto: e.message });
    }
  };

  return (
    <main className="vista">
      <h1>Mis inscripciones</h1>
      <Mensaje tipo={msg.tipo} texto={msg.texto} />
      {!usuario && <Mensaje tipo="error" texto="Inicia sesión para ver tus inscripciones." />}
      {cargando && usuario && <p className="vacio">Cargando…</p>}
      {!cargando && usuario && lista.length === 0 && (
        <p className="vacio">No estás inscrito en ningún evento. Busca uno en Eventos disponibles.</p>
      )}

      {lista.map((i) => (
        <article key={i.id} className="tarjeta">
          <h3>{i.evento?.titulo}</h3>
          <p className="detalle">
            {i.evento?.lugar} · {i.evento && new Date(i.evento.fecha).toLocaleString()}
          </p>
          <p className="cupos">{i.asistencia ? 'Asistencia registrada' : 'Asistencia pendiente'}</p>
          <button className="boton boton-cancelar" onClick={() => handleCancelar(i.id)}>
            Cancelar inscripción
          </button>
        </article>
      ))}
    </main>
  );
}
