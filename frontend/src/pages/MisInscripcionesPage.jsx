import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelarInscripcion, obtenerMisInscripciones } from '../services/eventosApi';
import { useAuth } from '../context/AuthContext';

export default function MisInscripcionesPage() {
  const { usuario } = useAuth();
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [procesando, setProcesando] = useState('');

  const cargar = useCallback(async () => {
    try {
      const data = await obtenerMisInscripciones(usuario.id);
      setLista(data.inscripciones || []);
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudieron cargar tus inscripciones.');
    } finally {
      setCargando(false);
    }
  }, [usuario.id]);

  useEffect(() => { cargar(); }, [cargar]);

  const cancelar = async (id) => {
    setProcesando(id);
    setMensaje('');
    try {
      await cancelarInscripcion(id);
      setMensaje('Inscripción cancelada. El cupo fue liberado.');
      await cargar();
    } catch (e) {
      setMensaje(e.response?.data?.error || e.message || 'No se pudo cancelar la inscripción.');
    } finally {
      setProcesando('');
    }
  };

  return (
    <main className="contenedor pagina-interior">
      <div className="encabezado-seccion"><div><span className="sobretitulo">TU ACTIVIDAD</span><h1>Mis inscripciones</h1><p>Administra los eventos a los que te has apuntado.</p></div><Link className="boton boton-secundario" to="/">Explorar eventos</Link></div>
      {mensaje && <div className="alerta alerta-info" role="status">{mensaje}</div>}
      {cargando && <div className="estado-vacio">Cargando tus inscripciones…</div>}
      {!cargando && lista.length === 0 && <div className="estado-vacio"><h3>Aún no tienes inscripciones</h3><p>Encuentra una actividad que te interese y reserva tu lugar.</p><Link className="boton" to="/">Ver eventos</Link></div>}
      <div className="eventos-grid">
        {lista.map((item) => (
          <article className="evento-card" key={item.id}>
            <span className="evento-etiqueta">MI INSCRIPCIÓN</span>
            <h3>{item.evento?.titulo || 'Evento'}</h3>
            <p className="evento-descripcion">{item.evento?.descripcion}</p>
            <div className="evento-datos">
              <span><b>Fecha</b>{item.evento?.fecha ? new Date(item.evento.fecha).toLocaleString('es-BO') : 'Sin fecha'}</span>
              <span><b>Lugar</b>{item.evento?.lugar}</span>
            </div>
            <div className="evento-pie">
              <span className="evento-aforo">{item.asistencia ? 'Asistencia registrada' : 'Asistencia pendiente'}</span>
              <button className="boton boton-cancelar" disabled={procesando === item.id} onClick={() => cancelar(item.id)}>{procesando === item.id ? 'Procesando…' : 'Cancelar inscripción'}</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
