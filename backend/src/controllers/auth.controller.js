import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { obtenerUsuarioPorCorreo } from '../models/usuario.model.js';
import { errorValidacion } from '../utils/respuesta.js';

export async function login(req, res, next) {
  try {
    const { correo, contrasena } = req.body;
    if (!correo || !contrasena) {
      throw errorValidacion('Correo y contrasena son obligatorios');
    }

    const usuario = await obtenerUsuarioPorCorreo(correo);
    const credencialesValidas = usuario && (await bcrypt.compare(contrasena, usuario.contrasena));

    if (!credencialesValidas || !usuario.activo) {
      return res.status(401).json({ mensaje: 'Credenciales invalidas' });
    }

    const token = jwt.sign(
      { id_usuario: usuario.id_usuario, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol },
      process.env.JWT_SECRETO || 'secreto_desarrollo',
      { expiresIn: process.env.JWT_EXPIRA_EN || '8h' }
    );

    res.json({
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });
  } catch (error) {
    next(error);
  }
}

