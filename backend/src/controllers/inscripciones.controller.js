import { supabase } from '../config/supabase.js';

//Inscribir un usuario a un evento (con validación de duplicados y cupo)
export const crearInscripcion = async (req, res) => {
  try {
    const { usuario_id, evento_id } = req.body;

    if (!usuario_id || !evento_id) {
      return res.status(400).json({
        error: 'Los campos usuario_id y evento_id son obligatorios'
      });
    }

    //Verificar que el usuario exista
    const { data: usuario, error: errorUsuario } = await supabase
      .from('usuarios')
      .select('id, nombre, correo, rol')
      .eq('id', usuario_id)
      .single();

    if (errorUsuario || !usuario) {
      return res.status(404).json({ error: 'El usuario especificado no existe' });
    }

    //Verificar que el evento exista y obtener su cupo
    const { data: evento, error: errorEvento } = await supabase
      .from('eventos')
      .select('id, titulo, cupo')
      .eq('id', evento_id)
      .single();

    if (errorEvento || !evento) {
      return res.status(404).json({ error: 'El evento especificado no existe' });
    }

    //Evitar inscripciones duplicadas del mismo usuario
    const { data: inscripcionExistente, error: errorDuplicado } = await supabase
      .from('inscripciones')
      .select('id')
      .eq('usuario_id', usuario_id)
      .eq('evento_id', evento_id)
      .maybeSingle();

    if (errorDuplicado) {
      return res.status(500).json({
        error: 'Error al verificar inscripciones previas',
        detalle: errorDuplicado.message
      });
    }

    if (inscripcionExistente) {
      return res.status(409).json({
        error: 'El usuario ya está inscrito en este evento'
      });
    }

    // Verificar cupo disponible
    const { count: inscritosActuales, error: errorConteo } = await supabase
      .from('inscripciones')
      .select('*', { count: 'exact', head: true })
      .eq('evento_id', evento_id);

    if (errorConteo) {
      return res.status(500).json({
        error: 'Error al verificar el cupo del evento',
        detalle: errorConteo.message
      });
    }

    if (typeof evento.cupo === 'number' && inscritosActuales >= evento.cupo) {
      return res.status(400).json({
        error: 'El evento ya alcanzó su cupo máximo',
        cupo: evento.cupo,
        inscritos_actuales: inscritosActuales
      });
    }

    //Registrar la inscripción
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

//Cancelar / eliminar una inscripción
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
      cupo: evento.cupo,
      total_inscritos: inscritos.length,
      inscritos
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

//Marcar o actualizar asistencia
export const actualizarAsistencia = async (req, res) => {
  try {
    const { id } = req.params;
    const { asistencia } = req.body;

    if (typeof asistencia !== 'boolean') {
      return res.status(400).json({
        error: 'El campo asistencia es obligatorio y debe ser booleano (true o false)'
      });
    }

    const { data, error } = await supabase
      .from('inscripciones')
      .update({ asistencia })
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({
        error: 'Inscripción no encontrada o no se pudo actualizar',
        detalle: error?.message
      });
    }

    return res.status(200).json({
      mensaje: 'Asistencia actualizada correctamente',
      inscripcion: data
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

//Listar eventos en los que está inscrito un usuario
export const obtenerInscripcionesPorUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: usuario, error: errorUsuario } = await supabase
      .from('usuarios')
      .select('id, nombre, correo, rol')
      .eq('id', id)
      .single();

    if (errorUsuario || !usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const { data: inscripciones, error } = await supabase
      .from('inscripciones')
      .select(`
        id,
        asistencia,
        creado_en,
        evento:eventos (
          id,
          titulo,
          descripcion,
          fecha,
          lugar,
          cupo
        )
      `)
      .eq('usuario_id', id)
      .order('creado_en', { ascending: false });

    if (error) {
      return res.status(500).json({
        error: 'Error al obtener las inscripciones del usuario',
        detalle: error.message
      });
    }

    return res.status(200).json({
      usuario,
      total_inscripciones: inscripciones.length,
      inscripciones
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};