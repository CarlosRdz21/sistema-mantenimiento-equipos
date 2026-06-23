import { Router } from 'express';
import { cambiarEstadoEquipo, obtenerEquipos, registrarEquipo } from '../controllers/equipos.controller.js';
import { autenticarJWT } from '../middleware/autenticacion.js';

const router = Router();

router.get('/', autenticarJWT, obtenerEquipos);
router.post('/', autenticarJWT, registrarEquipo);
router.patch('/:id/estado', autenticarJWT, cambiarEstadoEquipo);

export default router;

