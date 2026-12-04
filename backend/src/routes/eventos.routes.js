import { Router } from 'express';
import {
  obtenerEventos,
  crearEvento,
  actualizarEvento,
  eliminarEvento
} from '../controllers/eventos.controller.js';

const router = Router();

router.get('/', obtenerEventos);
router.post('/', crearEvento);
router.put('/:id', actualizarEvento);
router.delete('/:id', eliminarEvento);

export default router;