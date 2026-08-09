import { Router } from 'express';
import {
  cambiarContrasenaUsuario,
  editarUsuario,
  eliminarUsuario,
  obtenerUsuarios,
  registrarUsuario
} from '../controllers/usuarios.controller.js';
import { autenticarJWT, permitirRoles } from '../middleware/autenticacion.js';

const router = Router();

router.post('/registro', autenticarJWT, permitirRoles('administrador'), registrarUsuario);
router.get('/', autenticarJWT, permitirRoles('administrador'), obtenerUsuarios);
router.put('/:id', autenticarJWT, permitirRoles('administrador'), editarUsuario);
router.patch('/:id/contrasena', autenticarJWT, permitirRoles('administrador'), cambiarContrasenaUsuario);
router.delete('/:id', autenticarJWT, permitirRoles('administrador'), eliminarUsuario);

export default router;
