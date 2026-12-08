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
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', obtenerEventos);
router.get('/:id', validarUuid('id'), obtenerEventoPorId);
router.post('/', verificarToken, permitirRoles('organizador'), crearEvento);
router.put('/:id', verificarToken, permitirRoles('organizador'), validarUuid('id'), actualizarEvento);
router.delete('/:id', verificarToken, permitirRoles('organizador'), validarUuid('id'), eliminarEvento);
router.get('/:id/inscritos', verificarToken, permitirRoles('organizador'), validarUuid('id'), obtenerInscritosPorEvento);

export default router;
