import { Router } from 'express';
import {
  cambiarEstadoEquipo,
  editarEquipo,
  eliminarEquipo,
  obtenerEquipos,
  registrarEquipo
} from '../controllers/equipos.controller.js';
import { autenticarJWT, permitirRoles } from '../middleware/autenticacion.js';

const router = Router();

router.get('/', autenticarJWT, permitirRoles('administrador', 'supervisor', 'tecnico'), obtenerEquipos);
router.post('/', autenticarJWT, permitirRoles('administrador', 'supervisor'), registrarEquipo);
router.put('/:id', autenticarJWT, permitirRoles('administrador', 'supervisor'), editarEquipo);
router.patch('/:id/estado', autenticarJWT, permitirRoles('administrador', 'supervisor'), cambiarEstadoEquipo);
router.delete('/:id', autenticarJWT, permitirRoles('administrador', 'supervisor'), eliminarEquipo);

export default router;
