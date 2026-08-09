import {
  actualizarTecnico,
  crearTecnico,
  eliminarTecnico as eliminarTecnicoModelo,
  listarTecnicos,
  obtenerTecnicoPorId,
  sincronizarTecnicosDesdeUsuarios
} from '../models/tecnico.model.js';
import { errorValidacion } from '../utils/respuesta.js';

export async function obtenerTecnicos(_req, res, next) {
  try {
    await sincronizarTecnicosDesdeUsuarios();
    res.json(await listarTecnicos());
  } catch (error) {
    next(error);
  }
}

export async function registrarTecnico(req, res, next) {
  try {
    if (!req.body.nombre || !req.body.especialidad) {
      throw errorValidacion('Nombre y especialidad son obligatorios');
    }
    res.status(201).json(await crearTecnico(req.body));
  } catch (error) {
    next(error);
  }
}

export async function editarTecnico(req, res, next) {
  try {
    const { nombre, especialidad, telefono, correo, activo } = req.body;
    if (!nombre || !especialidad) {
      throw errorValidacion('Nombre y especialidad son obligatorios');
    }

    const tecnicoExistente = await obtenerTecnicoPorId(req.params.id);
    if (!tecnicoExistente) {
      return res.status(404).json({ mensaje: 'Tecnico no encontrado' });
    }

    const tecnico = await actualizarTecnico(req.params.id, {
      nombre,
      especialidad,
      telefono,
      correo,
      activo: Boolean(activo)
    });
    res.json(tecnico);
  } catch (error) {
    next(error);
  }
}

export async function eliminarTecnico(req, res, next) {
  try {
    const tecnicoExistente = await obtenerTecnicoPorId(req.params.id);
    if (!tecnicoExistente) {
      return res.status(404).json({ mensaje: 'Tecnico no encontrado' });
    }

    await eliminarTecnicoModelo(req.params.id);
    res.json({ mensaje: 'Tecnico eliminado correctamente' });
  } catch (error) {
    next(error);
  }
}
