import { Router } from 'express';
import { registrar, iniciarSesion, obtenerPerfil } from '../controllers/auth.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/register', registrar);
router.post('/login', iniciarSesion);
router.get('/me', verificarToken, obtenerPerfil);

export default router;
