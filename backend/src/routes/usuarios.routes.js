import { Router } from 'express';
import { obtenerInscripcionesPorUsuario } from '../controllers/inscripciones.controller.js';
import { validarUuid } from '../middlewares/validarUuid.js';

const router = Router();

router.get('/:id/inscripciones', validarUuid('id'), obtenerInscripcionesPorUsuario);

export default router;