import express from 'express';

import {
    registrarUsuario,
    iniciarSesion
} from '../controllers/auth.controller.js';

import {
    verificarToken
} from '../middlewares/auth.middleware.js';

const router = express.Router();

// Ruta para registrar usuarios
router.post('/registro', registrarUsuario);

// Ruta para iniciar sesión
router.post('/login', iniciarSesion);

// Ruta protegida para consultar el perfil
router.get('/perfil', verificarToken, (req, res) => {
    res.status(200).json({
        mensaje: 'Acceso autorizado',
        usuario: req.usuario
    });
});

export default router;