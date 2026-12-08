import { supabase } from '../config/supabase.js';

const traducirErrorInscripcion = (mensaje = '') => {
  if (mensaje.includes('EVENTO_NO_EXISTE')) return { estado: 404, error: 'El evento no existe.' };
  if (mensaje.includes('USUARIO_NO_VALIDO')) return { estado: 403, error: 'Solo los estudiantes pueden inscribirse.' };
  if (mensaje.includes('YA_INSCRITO')) return { estado: 409, error: 'Ya estás inscrito en este evento.' };
  if (mensaje.includes('CUPO_COMPLETO')) return { estado: 409, error: 'El evento ya alcanzó su cupo máximo.' };
  return { estado: 400, error: 'No se pudo registrar la inscripción.', detalle: mensaje };
};

export const crearInscripcion = async (req, res) => {
  const eventoId = req.body.evento_id;
  if (!eventoId) return res.status(400).json({ error: 'El campo evento_id es obligatorio.' });

  try {
    // La función SQL bloquea la fila del evento y realiza la comprobación e inserción en una transacción.
    const { data, error } = await supabase.rpc('inscribir_usuario_evento', {
      p_usuario_id: req.usuario.id,
      p_evento_id: eventoId
    });

    if (error) {
      const traducido = traducirErrorInscripcion(error.message);
      return res.status(traducido.estado).json(traducido);
    }

    const inscripcion = Array.isArray(data) ? data[0] : data;
    return res.status(201).json({
      mensaje: 'Inscripción registrada correctamente.',
      inscripcion
    });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al registrar la inscripción.' });
  }
};

export const eliminarInscripcion = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('inscripciones')
      .delete()
      .eq('id', req.params.id)
      .eq('usuario_id', req.usuario.id)
      .select('id, evento_id, usuario_id')
      .maybeSingle();

    if (error) return res.status(500).json({ error: 'No se pudo cancelar la inscripción.', detalle: error.message });
    if (!data) return res.status(404).json({ error: 'No se encontró una inscripción tuya con ese identificador.' });

    return res.status(200).json({
      mensaje: 'Inscripción cancelada. El cupo quedó disponible nuevamente.',
      inscripcion: data
    });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al cancelar la inscripción.' });
  }
};

export const obtenerInscritosPorEvento = async (req, res) => {
  try {
    const { data: evento, error: errorEvento } = await supabase
      .from('eventos')
      .select('id, titulo, cupo, organizador_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (errorEvento) return res.status(500).json({ error: 'No se pudo consultar el evento.' });
    if (!evento) return res.status(404).json({ error: 'Evento no encontrado.' });
    if (evento.organizador_id !== req.usuario.id) {
      return res.status(403).json({ error: 'Solo el organizador del evento puede ver sus inscritos.' });
    }

    const { data: inscritos, error } = await supabase
      .from('inscripciones')
      .select('id, asistencia, creado_en, usuario:usuarios(id, nombre, correo, rol)')
      .eq('evento_id', req.params.id)
      .order('creado_en', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'No se pudo obtener la lista de inscritos.', detalle: error.message });
    }

    return res.status(200).json({
      evento_id: evento.id,
      titulo: evento.titulo,
      cupo: evento.cupo,
      total_inscritos: inscritos.length,
      inscritos
    });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al obtener inscritos.' });
  }
};

export const actualizarAsistencia = async (req, res) => {
  if (typeof req.body.asistencia !== 'boolean') {
    return res.status(400).json({ error: 'El campo asistencia debe ser true o false.' });
  }

  try {
    const { data: inscripcion, error: errorInscripcion } = await supabase
      .from('inscripciones')
      .select('id, evento:eventos!inner(organizador_id)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (errorInscripcion) return res.status(500).json({ error: 'No se pudo consultar la inscripción.' });
    if (!inscripcion) return res.status(404).json({ error: 'Inscripción no encontrada.' });

    const evento = Array.isArray(inscripcion.evento) ? inscripcion.evento[0] : inscripcion.evento;
    if (evento?.organizador_id !== req.usuario.id) {
      return res.status(403).json({ error: 'Solo el organizador del evento puede marcar asistencia.' });
    }

    const { data, error } = await supabase
      .from('inscripciones')
      .update({ asistencia: req.body.asistencia })
      .eq('id', req.params.id)
      .select('id, asistencia')
      .single();

    if (error) return res.status(400).json({ error: 'No se pudo actualizar la asistencia.', detalle: error.message });
    return res.status(200).json({ mensaje: 'Asistencia actualizada.', inscripcion: data });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al actualizar asistencia.' });
  }
};

export const obtenerInscripcionesPorUsuario = async (req, res) => {
  if (req.params.id !== req.usuario.id) {
    return res.status(403).json({ error: 'Solo puedes consultar tus propias inscripciones.' });
  }

  try {
    const { data, error } = await supabase
      .from('inscripciones')
      .select('id, asistencia, creado_en, evento:eventos(id, titulo, descripcion, fecha, lugar, cupo)')
      .eq('usuario_id', req.usuario.id)
      .order('creado_en', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'No se pudieron obtener tus inscripciones.', detalle: error.message });
    }

    return res.status(200).json({
      usuario: req.usuario,
      total_inscripciones: data.length,
      inscripciones: data
    });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al obtener tus inscripciones.' });
  }
};
