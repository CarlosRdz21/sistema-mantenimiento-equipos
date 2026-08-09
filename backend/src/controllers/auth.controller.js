import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { obtenerJwtSecreto } from '../config/seguridad.js';
import { obtenerUsuarioPorCorreo } from '../models/usuario.model.js';
import { errorValidacion } from '../utils/respuesta.js';

export function crearLoginHandler({
  buscarUsuarioPorCorreo = obtenerUsuarioPorCorreo,
  compararContrasena = bcrypt.compare,
  firmarJwt = jwt.sign,
  obtenerSecreto = obtenerJwtSecreto
} = {}) {
  return async function loginHandler(req, res, next) {
    try {
      const { correo, contrasena } = req.body;
      if (!correo || !contrasena) {
        throw errorValidacion('Correo y contrasena son obligatorios');
      }

      const usuario = await buscarUsuarioPorCorreo(correo);
      const credencialesValidas = usuario && (await compararContrasena(contrasena, usuario.contrasena));

      if (!credencialesValidas || !usuario.activo) {
        return res.status(401).json({ mensaje: 'Credenciales invalidas' });
      }

      const token = firmarJwt(
        { id_usuario: usuario.id_usuario, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol },
        obtenerSecreto(),
        { expiresIn: process.env.JWT_EXPIRA_EN || '8h' }
      );

      return res.json({
        token,
        usuario: {
          id_usuario: usuario.id_usuario,
          nombre: usuario.nombre,
          correo: usuario.correo,
          rol: usuario.rol
        }
      });
    } catch (error) {
      return next(error);
    }
  };
}

export const login = crearLoginHandler();
