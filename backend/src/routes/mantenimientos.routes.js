import { Router } from 'express';
import {
  actualizarEstadoMantenimiento,
  obtenerHistorial,
  obtenerMantenimientos,
  registrarMantenimiento
} from '../controllers/mantenimientos.controller.js';
import { autenticarJWT, permitirRoles } from '../middleware/autenticacion.js';

const router = Router();

router.get('/', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), obtenerMantenimientos);
router.post('/', autenticarJWT, permitirRoles('administrador', 'supervisor'), registrarMantenimiento);
router.patch('/:id/estado', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), actualizarEstadoMantenimiento);
router.get('/:id/historial', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), obtenerHistorial);

export default router;
