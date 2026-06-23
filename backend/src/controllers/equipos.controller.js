import { crearEquipo, listarEquipos, actualizarEstadoEquipo } from '../models/equipo.model.js';
import { validarEstadoEquipo } from '../services/estados/EstadoEquipo.js';
import { errorValidacion } from '../utils/respuesta.js';

export async function obtenerEquipos(_req, res, next) {
  try {
    res.json(await listarEquipos());
  } catch (error) {
    next(error);
  }
}

export async function registrarEquipo(req, res, next) {
  try {
    if (!req.body.codigo_inventario || !req.body.nombre) {
      throw errorValidacion('Codigo de inventario y nombre son obligatorios');
    }
    if (req.body.estado) validarEstadoEquipo(req.body.estado);
    res.status(201).json(await crearEquipo(req.body));
  } catch (error) {
    next(error);
  }
}

export async function cambiarEstadoEquipo(req, res, next) {
  try {
    validarEstadoEquipo(req.body.estado);
    await actualizarEstadoEquipo(req.params.id, req.body.estado, req.body.observaciones);
    res.json({ id_equipo: Number(req.params.id), estado: req.body.estado });
  } catch (error) {
    next(error);
  }
}

