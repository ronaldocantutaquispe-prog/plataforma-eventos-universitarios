import { Router } from 'express';
import { obtenerInscripcionesPorUsuario } from '../controllers/inscripciones.controller.js';

const router = Router();

router.get('/:id/inscripciones', obtenerInscripcionesPorUsuario);

export default router;