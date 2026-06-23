import { Router } from 'express';
import { obtenerTecnicos, registrarTecnico } from '../controllers/tecnicos.controller.js';
import { autenticarJWT } from '../middleware/autenticacion.js';

const router = Router();

router.get('/', autenticarJWT, obtenerTecnicos);
router.post('/', autenticarJWT, registrarTecnico);

export default router;

