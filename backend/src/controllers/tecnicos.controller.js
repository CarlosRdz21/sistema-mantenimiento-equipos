import { crearTecnico, listarTecnicos } from '../models/tecnico.model.js';
import { errorValidacion } from '../utils/respuesta.js';

export async function obtenerTecnicos(_req, res, next) {
  try {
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

