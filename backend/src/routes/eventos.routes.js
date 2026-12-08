import { Router } from 'express';
import {
  obtenerEventos,
  obtenerEventoPorId,
  crearEvento,
  actualizarEvento,
  eliminarEvento
} from '../controllers/eventos.controller.js';
import { obtenerInscritosPorEvento } from '../controllers/inscripciones.controller.js';
import { validarUuid } from '../middlewares/validarUuid.js';

const router = Router();

router.get('/', obtenerEventos);
router.get('/:id', validarUuid('id'), obtenerEventoPorId);
router.post('/', crearEvento);
router.put('/:id', validarUuid('id'), actualizarEvento);
router.delete('/:id', validarUuid('id'), eliminarEvento);
router.get('/:id/inscritos', validarUuid('id'), obtenerInscritosPorEvento);

export default router;