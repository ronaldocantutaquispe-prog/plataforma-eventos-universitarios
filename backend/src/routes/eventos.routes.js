import { Router } from 'express';
import {
  obtenerEventos,
  obtenerEventoPorId,
  crearEvento,
  actualizarEvento,
  eliminarEvento
} from '../controllers/eventos.controller.js';
import { obtenerInscritosPorEvento } from '../controllers/inscripciones.controller.js';

const router = Router();

router.get('/', obtenerEventos);
router.get('/:id', obtenerEventoPorId);
router.post('/', crearEvento);
router.put('/:id', actualizarEvento);
router.delete('/:id', eliminarEvento);
router.get('/:id/inscritos', obtenerInscritosPorEvento);

export default router;