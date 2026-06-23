import { Router } from 'express';
import { enviarNotificacionManual, obtenerNotificaciones } from '../controllers/notificaciones.controller.js';
import { autenticarJWT } from '../middleware/autenticacion.js';

const router = Router();

router.get('/', autenticarJWT, obtenerNotificaciones);
router.post('/enviar', autenticarJWT, enviarNotificacionManual);

export default router;

