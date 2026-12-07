
import { supabase } from '../config/supabase.js';

//REGISTRO DE USUARIOS
export const registrarUsuario = async (req, res) => {
  try {
    const { nombre, correo, password, rol } = req.body;

    //validar campos obligatorios
    if (!nombre || !correo || !password) {
      return res.status(400).json({
        error: 'Nombre, correo y contraseña son obligatorios'
      });
    }

    //validar rol
    const rolUsuario = rol || 'Estudiante';

    if (!['Estudiante', 'Organizador'].includes(rolUsuario)) {
      return res.status(400).json({
        error: 'El rol debe ser Estudiante u Organizador'
      });
    }

    //registrar usuario en Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email: correo,
      password,
      options: {
        data: {
          nombre,
          rol: rolUsuario
        }
      }
    });

    if (error) {
      return res.status(400).json({
        error: 'No se pudo registrar el usuario',
        detalle: error.message
      });
    }

    //guardar información en la tabla usuarios
    const { error: errorPerfil } = await supabase
      .from('usuarios')
      .upsert({
        id: data.user.id,
        nombre,
        correo,
        rol: rolUsuario
      });

    if (errorPerfil) {
      return res.status(400).json({
        error: 'Usuario creado, pero no se pudo guardar su perfil',
        detalle: errorPerfil.message
      });
    }

    return res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: data.user,
      sesion: data.session
    });

  } catch (err) {
    return res.status(500).json({
      error: 'Error interno del servidor',
      detalle: err.message
    });
  }
};


//  INICIO DE SESIÓN
export const iniciarSesion = async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({
        error: 'Correo y contraseña son obligatorios'
      });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: correo,
      password
    });

    if (error) {
      return res.status(401).json({
        error: 'Credenciales incorrectas',
        detalle: error.message
      });
    }

    return res.status(200).json({
      mensaje: 'Inicio de sesión exitoso',
      usuario: data.user,
      token: data.session.access_token
    });

  } catch (err) {
    return res.status(500).json({
      error: 'Error interno del servidor',
      detalle: err.message
    });
  }
};
