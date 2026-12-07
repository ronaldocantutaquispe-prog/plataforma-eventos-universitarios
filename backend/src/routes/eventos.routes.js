import { Router } from 'express';

import {
    obtenerEventos,
    crearEvento,
    actualizarEvento,
    eliminarEvento
} from '../controllers/eventos.controller.js';

import {
    verificarToken,
    verificarRol
} from '../middlewares/auth.middleware.js';

const router = Router();

// consultar eventos
router.get('/', obtenerEventos);

// crear eventos
router.post(
    '/',
    verificarToken,
    verificarRol('Organizador'),
    crearEvento
);

//actualizar eventos
router.put(
    '/:id',
    verificarToken,
    verificarRol('Organizador'),
    actualizarEvento
);

//eeliminar eventos
router.delete(
    '/:id',
    verificarToken,
    verificarRol('Organizador'),
    eliminarEvento
);

export default router;