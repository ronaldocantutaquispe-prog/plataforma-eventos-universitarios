import { Router } from 'express';
import {
  crearInscripcion,
  eliminarInscripcion
} from '../controllers/inscripciones.controller.js';

const router = Router();

router.post('/', crearInscripcion);
router.delete('/:id', eliminarInscripcion);

export default router;