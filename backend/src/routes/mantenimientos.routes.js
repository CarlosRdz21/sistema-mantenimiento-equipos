import { Router } from 'express';
import {
  actualizarEstadoMantenimiento,
  obtenerHistorial,
  obtenerMantenimientos,
  registrarMantenimiento
} from '../controllers/mantenimientos.controller.js';
import { autenticarJWT } from '../middleware/autenticacion.js';

const router = Router();

router.get('/', autenticarJWT, obtenerMantenimientos);
router.post('/', autenticarJWT, registrarMantenimiento);
router.patch('/:id/estado', autenticarJWT, actualizarEstadoMantenimiento);
router.get('/:id/historial', autenticarJWT, obtenerHistorial);

export default router;

