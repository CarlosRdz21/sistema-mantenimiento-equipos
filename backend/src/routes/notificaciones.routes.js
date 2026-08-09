import { Router } from 'express';
import {
  enviarNotificacionManual,
  marcarComoLeida,
  obtenerConteoNoLeidas,
  obtenerDestinatarios,
  obtenerNotificaciones,
  responderNotificacion
} from '../controllers/notificaciones.controller.js';
import { autenticarJWT, permitirRoles } from '../middleware/autenticacion.js';

const router = Router();

router.get('/', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), obtenerNotificaciones);
router.get('/destinatarios', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), obtenerDestinatarios);
router.get('/no-leidas', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), obtenerConteoNoLeidas);
router.post('/enviar', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), enviarNotificacionManual);
router.patch('/:id/leida', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), marcarComoLeida);
router.post('/:id/responder', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), responderNotificacion);

export default router;
