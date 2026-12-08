import { useEffect, useState } from 'react';
import { obtenerEventos, obtenerInscritos, marcarAsistencia } from '../services/eventosApi';
import { obtenerUsuario } from '../services/sesion';
import Mensaje from '../components/Mensaje';
import '../styles/vistas.css';

export default function PanelOrganizadorPage() {
  const usuario = obtenerUsuario();
  const [eventos, setEventos] = useState([]);
  const [eventoId, setEventoId] = useState('');
  const [resumen, setResumen] = useState(null);
  const [msg, setMsg] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    obtenerEventos()
      .then((d) => setEventos(d.eventos || []))
      .catch((e) => setMsg({ tipo: 'error', texto: e.message }));
  }, []);

  const cargarInscritos = async (id) => {
    if (!id) {
      setResumen(null);
      return;
    }
    try {
      setResumen(await obtenerInscritos(id));
    } catch (e) {
      setMsg({ tipo: 'error', texto: e.message });
    }
  };

  const handleElegir = (e) => {
    setMsg({ tipo: '', texto: '' });
    setEventoId(e.target.value);
    cargarInscritos(e.target.value);
  };

  const handleAsistencia = async (inscripcion) => {
    setMsg({ tipo: '', texto: '' });
    try {
      await marcarAsistencia(inscripcion.id, !inscripcion.asistencia);
      setMsg({ tipo: 'ok', texto: 'Asistencia guardada.' });
      await cargarInscritos(eventoId);
    } catch (e) {
      setMsg({ tipo: 'error', texto: e.message });
    }
  };

  if (!usuario || usuario.rol !== 'Organizador') {
    return (
      <main className="vista">
        <h1>Panel del organizador</h1>
        <Mensaje tipo="error" texto="Esta sección es solo para organizadores." />
      </main>
    );
  }

  return (
    <main className="vista">
      <h1>Panel del organizador</h1>
      <Mensaje tipo={msg.tipo} texto={msg.texto} />

      <label htmlFor="evento">Evento</label>
      <br />
      <select id="evento" value={eventoId} onChange={handleElegir}>
        <option value="">Elige un evento</option>
        {eventos.map((ev) => (
          <option key={ev.id} value={ev.id}>
            {ev.titulo}
          </option>
        ))}
      </select>

      {resumen && (
        <>
          <p className="cupos">
            Inscritos: {resumen.total_inscritos} de {resumen.cupo}
          </p>
          {resumen.inscritos.length === 0 ? (
            <p className="vacio">Nadie se ha inscrito a este evento todavía.</p>
          ) : (
            <div className="tabla-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Asistió</th>
                  </tr>
                </thead>
                <tbody>
                  {resumen.inscritos.map((i) => (
                    <tr key={i.id}>
                      <td>{i.usuario?.nombre}</td>
                      <td>{i.usuario?.correo}</td>
                      <td>
                        <input
                          type="checkbox"
                          checked={i.asistencia}
                          onChange={() => handleAsistencia(i)}
                          aria-label={`Asistencia de ${i.usuario?.nombre}`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </main>
  );
}
