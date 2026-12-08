import { Router } from 'express';
import { obtenerInscripcionesPorUsuario } from '../controllers/inscripciones.controller.js';
import { validarUuid } from '../middlewares/validarUuid.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/:id/inscripciones', verificarToken, permitirRoles('estudiante'), validarUuid('id'), obtenerInscripcionesPorUsuario);

export default router;
