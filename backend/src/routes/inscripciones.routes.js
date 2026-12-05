import { Router } from 'express';
import {
  crearInscripcion,
  eliminarInscripcion,
  actualizarAsistencia
} from '../controllers/inscripciones.controller.js';
import { validarUuid } from '../middlewares/validarUuid.js';

const router = Router();

router.post('/', crearInscripcion);
router.patch('/:id/asistencia', validarUuid('id'), actualizarAsistencia);
router.delete('/:id', validarUuid('id'), eliminarInscripcion);

export default router;