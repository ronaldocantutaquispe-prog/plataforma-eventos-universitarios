
import { supabase } from '../config/supabase.js';

// Middleware_para asi  verificar el token de autenticacion
export const verificarToken = async (req, res, next) => {
  try {
    // Obtener el token enviado en la petición
    const authHeader = req.headers.authorization;

    // Comprobamos que exista el token
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'No se proporcionó un token de autenticación'
      });
    }

    // Extraer el token
    const token = authHeader.split(' ')[1];

    // Verificar_el_token con Supabase
    const { data: { user }, error } =
      await supabase.auth.getUser(token);

    // Comprobamos_si el token es valido
    if (error || !user) {
      return res.status(401).json({
        error: 'Token inválido o expirado'
      });
    }

    // Aqui lo que hace es guardar los datos del usuario en la petición
    req.usuario = user;

    // Permitir que continúe la peticion
    next();

  } catch (err) {
    return res.status(500).json({
      error: 'Error al verificar la autenticación',
      detalle: err.message
    });
  }
};
// Middleware para verificar el rol del usuario
export const verificarRol = (...rolesPermitidos) => {
    return async (req, res, next) => {
        try {
            if (!req.usuario) {
                return res.status(401).json({
                    error: 'Usuario no autenticado'
                });
            }

            // Consultar el rol en la base de datos
            const { data, error } = await supabase
                .from('usuarios')
                .select('rol')
                .eq('id', req.usuario.id)
                .single();

            if (error || !data) {
    console.error('Error consultando rol:', error);

    return res.status(500).json({
        error: 'No se pudo consultar el rol del usuario',
        detalle: error?.message || 'Usuario no encontrado',
        codigo: error?.code
    });
}

            // Comprobar los permisos del usuario
            if (!rolesPermitidos.includes(data.rol)) {
                return res.status(403).json({
                    error: 'No tienes permisos para realizar esta acción'
                });
            }

            next();

        } catch (err) {
            return res.status(500).json({
                error: 'Error al verificar los permisos'
            });
        }
    };
};