import { supabase } from '../config/supabase.js';

const CAMPOS_EVENTO = 'id, titulo, descripcion, fecha, lugar, cupo, organizador_id, creado_en';
const SELECT_EVENTOS = CAMPOS_EVENTO + ', inscripciones(count)';

const resumirEvento = (evento) => {
  const inscritos = evento.inscripciones?.[0]?.count || 0;
  const { inscripciones, ...datos } = evento;
  return {
    ...datos,
    inscritos_actuales: inscritos,
    cupos_disponibles: Math.max(evento.cupo - inscritos, 0)
  };
};

const validarDatos = (datos, parcial = false) => {
  const salida = {};

  for (const campo of ['titulo', 'descripcion', 'fecha', 'lugar']) {
    if (datos[campo] !== undefined) {
      if (typeof datos[campo] !== 'string' || !datos[campo].trim()) {
        return { error: 'El campo ' + campo + ' no puede estar vacío.' };
      }
      salida[campo] = datos[campo].trim();
    } else if (!parcial) {
      return { error: 'El campo ' + campo + ' es obligatorio.' };
    }
  }

  if (datos.fecha !== undefined && Number.isNaN(Date.parse(datos.fecha))) {
    return { error: 'La fecha del evento no es válida.' };
  }

  if (datos.cupo !== undefined) {
    const cupo = Number(datos.cupo);
    if (!Number.isInteger(cupo) || cupo < 1) {
      return { error: 'El cupo debe ser un número entero mayor que cero.' };
    }
    salida.cupo = cupo;
  } else if (!parcial) {
    return { error: 'El cupo es obligatorio.' };
  }

  return { datos: salida };
};

export const obtenerEventos = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('eventos')
      .select(SELECT_EVENTOS)
      .order('fecha', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'No se pudieron obtener los eventos.', detalle: error.message });
    }

    return res.status(200).json({ eventos: (data || []).map(resumirEvento) });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al obtener eventos.' });
  }
};

export const obtenerEventoPorId = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('eventos')
      .select(SELECT_EVENTOS)
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: 'No se pudo consultar el evento.', detalle: error.message });
    }
    if (!data) return res.status(404).json({ error: 'Evento no encontrado.' });

    return res.status(200).json(resumirEvento(data));
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al consultar el evento.' });
  }
};

export const crearEvento = async (req, res) => {
  const validacion = validarDatos(req.body);
  if (validacion.error) return res.status(400).json({ error: validacion.error });

  try {
    const { data, error } = await supabase
      .from('eventos')
      .insert({ ...validacion.datos, organizador_id: req.usuario.id })
      .select(CAMPOS_EVENTO)
      .single();

    if (error) {
      return res.status(400).json({ error: 'No se pudo crear el evento.', detalle: error.message });
    }

    return res.status(201).json({ mensaje: 'Evento creado correctamente.', evento: data });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al crear el evento.' });
  }
};

export const actualizarEvento = async (req, res) => {
  const validacion = validarDatos(req.body, true);
  if (validacion.error) return res.status(400).json({ error: validacion.error });
  if (Object.keys(validacion.datos).length === 0) {
    return res.status(400).json({ error: 'Envía al menos un campo para actualizar.' });
  }

  try {
    const { data: actual, error: errorActual } = await supabase
      .from('eventos')
      .select('id, organizador_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (errorActual) return res.status(500).json({ error: 'No se pudo consultar el evento.' });
    if (!actual) return res.status(404).json({ error: 'Evento no encontrado.' });
    if (actual.organizador_id !== req.usuario.id) {
      return res.status(403).json({ error: 'Solo puedes modificar los eventos que has creado.' });
    }

    if (validacion.datos.cupo !== undefined) {
      const { count, error } = await supabase
        .from('inscripciones')
        .select('id', { count: 'exact', head: true })
        .eq('evento_id', req.params.id);
      if (error) return res.status(500).json({ error: 'No se pudo comprobar el cupo actual.' });
      if (validacion.datos.cupo < (count || 0)) {
        return res.status(409).json({ error: 'El nuevo cupo no puede ser menor al número de estudiantes inscritos.' });
      }
    }

    const { data, error } = await supabase
      .from('eventos')
      .update(validacion.datos)
      .eq('id', req.params.id)
      .eq('organizador_id', req.usuario.id)
      .select(CAMPOS_EVENTO)
      .single();

    if (error) return res.status(400).json({ error: 'No se pudo actualizar el evento.', detalle: error.message });
    return res.status(200).json({ mensaje: 'Evento actualizado correctamente.', evento: data });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al actualizar el evento.' });
  }
};

export const eliminarEvento = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('eventos')
      .delete()
      .eq('id', req.params.id)
      .eq('organizador_id', req.usuario.id)
      .select('id, titulo')
      .maybeSingle();

    if (error) return res.status(500).json({ error: 'No se pudo eliminar el evento.', detalle: error.message });
    if (!data) return res.status(404).json({ error: 'Evento no encontrado o no pertenece a tu cuenta.' });

    return res.status(200).json({ mensaje: 'Evento eliminado correctamente.', evento: data });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al eliminar el evento.' });
  }
};
