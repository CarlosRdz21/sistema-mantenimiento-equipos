import bcrypt from 'bcryptjs';
import { eliminarTecnicoPorUsuario, guardarTecnicoDesdeUsuario } from '../models/tecnico.model.js';
import {
  actualizarContrasenaUsuario,
  actualizarUsuario,
  crearUsuario,
  eliminarUsuarioPermanente,
  listarUsuarios,
  obtenerUsuarioPorId
} from '../models/usuario.model.js';
import { errorValidacion } from '../utils/respuesta.js';

const rolesPermitidos = ['administrador', 'supervisor', 'tecnico'];

function validarGestionUsuarios(req, rolSolicitado, usuarioExistente = null) {
  if (req.usuario?.rol === 'administrador') {
    return;
  }

  if (req.usuario?.rol === 'supervisor' && rolSolicitado === 'tecnico' && (!usuarioExistente || usuarioExistente.rol === 'tecnico')) {
    return;
  }

  throw Object.assign(new Error('Solo puedes gestionar usuarios con rol tecnico'), { estado: 403 });
}

export async function obtenerUsuarios(req, res, next) {
  try {
    const usuarios = await listarUsuarios();
    res.json(req.usuario?.rol === 'supervisor' ? usuarios.filter((usuario) => usuario.rol === 'tecnico') : usuarios);
  } catch (error) {
    next(error);
  }
}

export async function registrarUsuario(req, res, next) {
  try {
    const { nombre, correo, contrasena, rol, especialidad, telefono } = req.body;
    if (!nombre || !correo || !contrasena) {
      throw errorValidacion('Nombre, correo y contrasena son obligatorios');
    }
    if (rol && !rolesPermitidos.includes(rol)) {
      throw errorValidacion('Rol no permitido');
    }
    validarGestionUsuarios(req, rol || 'supervisor');

    const contrasenaCifrada = await bcrypt.hash(contrasena, 10);
    const usuario = await crearUsuario({ nombre, correo, contrasena: contrasenaCifrada, rol });
    if ((rol || 'supervisor') === 'tecnico') {
      await guardarTecnicoDesdeUsuario({
        nombre,
        correo,
        especialidad,
        telefono,
        activo: true
      });
    }
    res.status(201).json(usuario);
  } catch (error) {
    next(error);
  }
}

export async function editarUsuario(req, res, next) {
  try {
    const { nombre, correo, rol, activo, contrasena, especialidad, telefono } = req.body;
    if (!nombre || !correo || !rol) {
      throw errorValidacion('Nombre, correo y rol son obligatorios');
    }
    if (!rolesPermitidos.includes(rol)) {
      throw errorValidacion('Rol no permitido');
    }
    if (contrasena && contrasena.length < 8) {
      throw errorValidacion('La contrasena debe tener al menos 8 caracteres');
    }

    const usuarioExistente = await obtenerUsuarioPorId(req.params.id);
    if (!usuarioExistente) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
    validarGestionUsuarios(req, rol, usuarioExistente);

    const usuario = await actualizarUsuario(req.params.id, {
      nombre,
      correo,
      rol,
      activo: Boolean(activo)
    });

    if (contrasena) {
      const contrasenaCifrada = await bcrypt.hash(contrasena, 10);
      await actualizarContrasenaUsuario(req.params.id, contrasenaCifrada);
    }

    if (rol === 'tecnico') {
      await guardarTecnicoDesdeUsuario({
        nombre,
        correo,
        especialidad,
        telefono,
        activo: Boolean(activo)
      }, usuarioExistente.correo, usuarioExistente.nombre);
    } else if (usuarioExistente.rol === 'tecnico') {
      await eliminarTecnicoPorUsuario(usuarioExistente.correo, usuarioExistente.nombre);
    }

    res.json(usuario);
  } catch (error) {
    next(error);
  }
}

export async function cambiarContrasenaUsuario(req, res, next) {
  try {
    const { contrasena } = req.body;
    if (!contrasena || contrasena.length < 8) {
      throw errorValidacion('La contrasena debe tener al menos 8 caracteres');
    }

    const usuarioExistente = await obtenerUsuarioPorId(req.params.id);
    if (!usuarioExistente) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
    validarGestionUsuarios(req, usuarioExistente.rol, usuarioExistente);

    const contrasenaCifrada = await bcrypt.hash(contrasena, 10);
    await actualizarContrasenaUsuario(req.params.id, contrasenaCifrada);
    res.json({ mensaje: 'Contrasena actualizada correctamente' });
  } catch (error) {
    next(error);
  }
}

export async function eliminarUsuario(req, res, next) {
  try {
    if (Number(req.params.id) === req.usuario?.id_usuario) {
      throw errorValidacion('No puedes eliminar tu propio usuario');
    }

    const usuarioExistente = await obtenerUsuarioPorId(req.params.id);
    if (!usuarioExistente) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    await eliminarUsuarioPermanente(req.params.id);
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (error) {
    next(error);
  }
}
