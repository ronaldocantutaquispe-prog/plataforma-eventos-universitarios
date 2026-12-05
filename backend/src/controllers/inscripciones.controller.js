import { supabase } from '../config/supabase.js';

//Inscribir un usuario a un evento
export const crearInscripcion = async (req, res) => {
  try {
    const { usuario_id, evento_id } = req.body;

    if (!usuario_id || !evento_id) {
      return res.status(400).json({
        error: 'Los campos usuario_id y evento_id son obligatorios'
      });
    }

    const { data: usuario, error: errorUsuario } = await supabase
      .from('usuarios')
      .select('id, nombre, correo, rol')
      .eq('id', usuario_id)
      .single();

    if (errorUsuario || !usuario) {
      return res.status(404).json({ error: 'El usuario especificado no existe' });
    }

    const { data: evento, error: errorEvento } = await supabase
      .from('eventos')
      .select('id, titulo, cupo')
      .eq('id', evento_id)
      .single();

    if (errorEvento || !evento) {
      return res.status(404).json({ error: 'El evento especificado no existe' });
    }

    const { data: inscripcion, error: errorInsert } = await supabase
      .from('inscripciones')
      .insert([{ usuario_id, evento_id, asistencia: false }])
      .select()
      .single();

    if (errorInsert) {
      return res.status(400).json({
        error: 'No se pudo registrar la inscripción',
        detalle: errorInsert.message
      });
    }

    return res.status(201).json({
      mensaje: 'Inscripción registrada correctamente',
      inscripcion
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

// eliminar una inscripción
export const eliminarInscripcion = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('inscripciones')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({
        error: 'Inscripción no encontrada o no se pudo eliminar',
        detalle: error?.message
      });
    }

    return res.status(200).json({
      mensaje: 'Inscripción cancelada correctamente',
      inscripcion: data
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

//Listar inscritos de un evento
export const obtenerInscritosPorEvento = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: evento, error: errorEvento } = await supabase
      .from('eventos')
      .select('id, titulo, cupo')
      .eq('id', id)
      .single();

    if (errorEvento || !evento) {
      return res.status(404).json({ error: 'Evento no encontrado' });
    }

    const { data: inscritos, error } = await supabase
      .from('inscripciones')
      .select(`
        id,
        asistencia,
        creado_en,
        usuario:usuarios (
          id,
          nombre,
          correo,
          rol
        )
      `)
      .eq('evento_id', id)
      .order('creado_en', { ascending: true });

    if (error) {
      return res.status(500).json({
        error: 'Error al obtener los inscritos del evento',
        detalle: error.message
      });
    }

    return res.status(200).json({
      evento_id: evento.id,
      titulo: evento.titulo,
      total_inscritos: inscritos.length,
      inscritos
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};