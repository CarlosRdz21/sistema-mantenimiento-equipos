import { Router } from 'express';
import {
  obtenerDashboardReportes,
  obtenerReporteEstadoEquipos,
  obtenerReporteMantenimientos
} from '../controllers/reportes.controller.js';
import { autenticarJWT, permitirRoles } from '../middleware/autenticacion.js';

const router = Router();

router.get('/dashboard', autenticarJWT, permitirRoles('administrador', 'supervisor'), obtenerDashboardReportes);
router.get('/equipos/estado', autenticarJWT, permitirRoles('administrador', 'supervisor'), obtenerReporteEstadoEquipos);
router.get('/mantenimientos/resumen', autenticarJWT, permitirRoles('administrador', 'supervisor'), obtenerReporteMantenimientos);

export default router;
