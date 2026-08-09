import { Router } from 'express';
import { editarTecnico, eliminarTecnico, obtenerTecnicos, registrarTecnico } from '../controllers/tecnicos.controller.js';
import { autenticarJWT, permitirRoles } from '../middleware/autenticacion.js';

const router = Router();

router.get('/', autenticarJWT, permitirRoles('administrador', 'supervisor'), obtenerTecnicos);
router.post('/', autenticarJWT, permitirRoles('administrador'), registrarTecnico);
router.put('/:id', autenticarJWT, permitirRoles('administrador'), editarTecnico);
router.delete('/:id', autenticarJWT, permitirRoles('administrador'), eliminarTecnico);

export default router;
