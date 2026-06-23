import bcrypt from 'bcryptjs';
import { crearUsuario, listarUsuarios } from '../models/usuario.model.js';
import { errorValidacion } from '../utils/respuesta.js';

export async function obtenerUsuarios(_req, res, next) {
  try {
    res.json(await listarUsuarios());
  } catch (error) {
    next(error);
  }
}

export async function registrarUsuario(req, res, next) {
  try {
    const { nombre, correo, contrasena, rol } = req.body;
    if (!nombre || !correo || !contrasena) {
      throw errorValidacion('Nombre, correo y contrasena son obligatorios');
    }

    const contrasenaCifrada = await bcrypt.hash(contrasena, 10);
    const usuario = await crearUsuario({ nombre, correo, contrasena: contrasenaCifrada, rol });
    res.status(201).json(usuario);
  } catch (error) {
    next(error);
  }
}

