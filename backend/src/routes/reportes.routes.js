import { Router } from 'express';
import { obtenerReporteEstadoEquipos, obtenerReporteMantenimientos } from '../controllers/reportes.controller.js';
import { autenticarJWT } from '../middleware/autenticacion.js';

const router = Router();

router.get('/equipos/estado', autenticarJWT, obtenerReporteEstadoEquipos);
router.get('/mantenimientos/resumen', autenticarJWT, obtenerReporteMantenimientos);

export default router;

