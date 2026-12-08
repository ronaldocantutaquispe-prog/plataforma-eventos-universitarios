import { Router } from 'express';
import {
  crearInscripcion,
  eliminarInscripcion,
  actualizarAsistencia
} from '../controllers/inscripciones.controller.js';
import { validarUuid } from '../middlewares/validarUuid.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarToken);
router.post('/', permitirRoles('estudiante'), crearInscripcion);
router.patch('/:id/asistencia', permitirRoles('organizador'), validarUuid('id'), actualizarAsistencia);
router.delete('/:id', permitirRoles('estudiante'), validarUuid('id'), eliminarInscripcion);

export default router;
