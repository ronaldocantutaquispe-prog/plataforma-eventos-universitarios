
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
