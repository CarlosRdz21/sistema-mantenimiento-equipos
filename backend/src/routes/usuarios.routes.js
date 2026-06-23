import { Router } from 'express';
import { obtenerUsuarios, registrarUsuario } from '../controllers/usuarios.controller.js';
import { autenticarJWT, permitirRoles } from '../middleware/autenticacion.js';

const router = Router();

router.post('/registro', registrarUsuario);
router.get('/', autenticarJWT, permitirRoles('administrador'), obtenerUsuarios);

export default router;

