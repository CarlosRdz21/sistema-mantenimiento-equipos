import { Router } from 'express';
import { login } from '../controllers/auth.controller.js';
import { limitarIntentosLogin } from '../middleware/rateLimitLogin.js';

const router = Router();

// Inicio de sesion publico.
router.post('/login', limitarIntentosLogin, login);

export default router;
