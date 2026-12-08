import { supabase } from '../config/supabase.js';

export const verificarToken = async (req, res, next) => {
  const encabezado = req.headers.authorization;

  if (!encabezado || !encabezado.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Debes iniciar sesión para realizar esta operación.' });
  }

  const token = encabezado.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Token de autenticación no proporcionado.' });
  }

  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ error: 'La sesión no es válida o ha expirado.' });
    }

    const { data: perfil, error: errorPerfil } = await supabase
      .from('usuarios')
      .select('id, nombre, correo, rol, creado_en')
      .eq('id', data.user.id)
      .single();

    if (errorPerfil || !perfil) {
      return res.status(403).json({ error: 'No existe un perfil para esta cuenta.' });
    }

    req.usuario = perfil;
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'No se pudo verificar la sesión.' });
  }
};

export const permitirRoles = (...rolesPermitidos) => (req, res, next) => {
  if (!req.usuario) {
    return res.status(401).json({ error: 'Debes iniciar sesión.' });
  }

  const rol = String(req.usuario.rol || '').toLowerCase();
  const permitidos = rolesPermitidos.map((item) => String(item).toLowerCase());

  if (!permitidos.includes(rol)) {
    return res.status(403).json({ error: 'No tienes permisos para realizar esta operación.' });
  }

  return next();
};
