import { supabase } from '../config/supabase.js';

// READ: GET /api/eventos
export const obtenerEventos = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('eventos')
      .select('*')
      .order('fecha', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'Error al obtener eventos', detalle: error.message });
    }

    return res.status(200).json({ eventos: data });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

// CREATE: POST /api/eventos
export const crearEvento = async (req, res) => {
  try {
    const { titulo, descripcion, fecha, lugar, cupo } = req.body;

    if (!titulo || !descripcion || !fecha || !lugar || cupo === undefined) {
      return res.status(400).json({
        error: 'Los campos titulo, descripcion, fecha, lugar y cupo son obligatorios'
      });
    }

    const cupoNumero = Number(cupo);
    if (!Number.isInteger(cupoNumero) || cupoNumero < 0) {
      return res.status(400).json({
        error: 'El campo cupo debe ser un número entero mayor o igual a 0'
      });
    }

    const { data, error } = await supabase
      .from('eventos')
      .insert([{ titulo, descripcion, fecha, lugar, cupo: cupoNumero }])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: 'No se pudo crear el evento', detalle: error.message });
    }

    return res.status(201).json({ mensaje: 'Evento creado correctamente', evento: data });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

// UPDATE: PUT /api/eventos/:id
export const actualizarEvento = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, fecha, lugar, cupo } = req.body;

    const camposActualizar = {};
    if (titulo !== undefined) camposActualizar.titulo = titulo;
    if (descripcion !== undefined) camposActualizar.descripcion = descripcion;
    if (fecha !== undefined) camposActualizar.fecha = fecha;
    if (lugar !== undefined) camposActualizar.lugar = lugar;
    if (cupo !== undefined) {
      const cupoNumero = Number(cupo);
      if (!Number.isInteger(cupoNumero) || cupoNumero < 0) {
        return res.status(400).json({ error: 'El campo cupo debe ser un entero >= 0' });
      }
      camposActualizar.cupo = cupoNumero;
    }

    if (Object.keys(camposActualizar).length === 0) {
      return res.status(400).json({ error: 'Debes enviar al menos un campo para actualizar' });
    }

    const { data, error } = await supabase
      .from('eventos')
      .update(camposActualizar)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(404).json({ error: 'Evento no encontrado o error al actualizar', detalle: error.message });
    }

    return res.status(200).json({ mensaje: 'Evento actualizado', evento: data });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

// DELETE: DELETE /api/eventos/:id
export const eliminarEvento = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('eventos')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(404).json({ error: 'Evento no encontrado o no se pudo eliminar', detalle: error.message });
    }

    return res.status(200).json({ mensaje: 'Evento eliminado correctamente', evento: data });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

//Obtener detalle de un evento con conteo de cupos
export const obtenerEventoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: evento, error } = await supabase
      .from('eventos')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !evento) {
      return res.status(404).json({ error: 'Evento no encontrado' });
    }

    const { count: inscritosActuales, error: errorConteo } = await supabase
      .from('inscripciones')
      .select('*', { count: 'exact', head: true })
      .eq('evento_id', id);

    if (errorConteo) {
      return res.status(500).json({
        error: 'Error al calcular los inscritos del evento',
        detalle: errorConteo.message
      });
    }

    const cuposDisponibles =
      typeof evento.cupo === 'number'
        ? Math.max(evento.cupo - (inscritosActuales || 0), 0)
        : null;

    return res.status(200).json({
      ...evento,
      inscritos_actuales: inscritosActuales || 0,
      cupos_disponibles: cuposDisponibles
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};