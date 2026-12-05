import { Router } from 'express';
import {
  crearInscripcion,
  eliminarInscripcion,
  actualizarAsistencia
} from '../controllers/inscripciones.controller.js';

const router = Router();

router.post('/', crearInscripcion);
router.patch('/:id/asistencia', actualizarAsistencia);
router.delete('/:id', eliminarInscripcion);

export default router;