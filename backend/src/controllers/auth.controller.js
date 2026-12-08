import { supabase, crearClienteAuth } from '../config/supabase.js';

const CAMPOS_USUARIO = 'id, nombre, correo, rol, creado_en';

export const registrar = async (req, res) => {
  const nombre = typeof req.body.nombre === 'string' ? req.body.nombre.trim() : '';
  const correo = typeof req.body.correo === 'string' ? req.body.correo.trim().toLowerCase() : '';
  const password = req.body.password;

  if (nombre.length < 2 || nombre.length > 80) return res.status(400).json({ error: 'El nombre debe tener entre 2 y 80 caracteres.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
  if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres.' });

  try {
    // El rol no se recibe del formulario: todo registro público nace como estudiante.
    const { data: creado, error: errorAuth } = await supabase.auth.admin.createUser({
      email: correo, password, email_confirm: true, user_metadata: { nombre }
    });
    if (errorAuth) {
      const duplicado = /already|registered|exists/i.test(errorAuth.message);
      return res.status(duplicado ? 409 : 400).json({
        error: duplicado ? 'Ese correo ya está registrado.' : 'No se pudo crear la cuenta.',
        detalle: errorAuth.message
      });
    }

    const { data: usuario, error: errorPerfil } = await supabase
      .from('usuarios')
      .insert({ id: creado.user.id, nombre, correo, rol: 'estudiante' })
      .select(CAMPOS_USUARIO).single();

    if (errorPerfil) {
  console.error('ERROR AL GUARDAR PERFIL:', errorPerfil);
  await supabase.auth.admin.deleteUser(creado.user.id);
  return res.status(500).json({
    error: 'No se pudo guardar el perfil de la cuenta.',
    detalle: errorPerfil.message
  });

    }

    const clienteAuth = crearClienteAuth();
    const { data: sesion, error: errorSesion } = await clienteAuth.auth.signInWithPassword({ email: correo, password });
    if (errorSesion || !sesion.session) {
      return res.status(201).json({ mensaje: 'Cuenta creada correctamente. Inicia sesión para continuar.', usuario });
    }

    return res.status(201).json({ mensaje: 'Cuenta creada correctamente.', token: sesion.session.access_token, usuario });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al registrar la cuenta.' });
  }
};

export const iniciarSesion = async (req, res) => {
  const correo = typeof req.body.correo === 'string' ? req.body.correo.trim().toLowerCase() : '';
  const password = req.body.password;
  if (!correo || typeof password !== 'string' || !password) return res.status(400).json({ error: 'Correo y contraseña son obligatorios.' });

  try {
    const clienteAuth = crearClienteAuth();
    const { data, error } = await clienteAuth.auth.signInWithPassword({ email: correo, password });
    if (error || !data.session) return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });

    const { data: usuario, error: errorPerfil } = await supabase
      .from('usuarios').select(CAMPOS_USUARIO).eq('id', data.user.id).single();

    if (errorPerfil || !usuario) return res.status(403).json({ error: 'La cuenta no tiene un perfil registrado. Contacta al administrador.' });
    return res.status(200).json({ token: data.session.access_token, usuario });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al iniciar sesión.' });
  }
};

export const obtenerPerfil = (req, res) => res.status(200).json({ usuario: req.usuario });
