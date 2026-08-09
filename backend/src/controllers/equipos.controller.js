import {
  actualizarEquipo,
  actualizarEstadoEquipo,
  crearEquipo,
  eliminarEquipoSeguro,
  listarEquipos
} from '../models/equipo.model.js';
import { validarEstadoEquipo } from '../services/estados/EstadoEquipo.js';
import { errorValidacion } from '../utils/respuesta.js';

export function crearEquiposController({
  listar = listarEquipos,
  crear = crearEquipo,
  actualizar = actualizarEquipo,
  actualizarEstado = actualizarEstadoEquipo,
  eliminarSeguro = eliminarEquipoSeguro
} = {}) {
  return {
    async obtenerEquipos(_req, res, next) {
      try {
        return res.json(await listar());
      } catch (error) {
        return next(error);
      }
    },

    async registrarEquipo(req, res, next) {
      try {
        if (!req.body.codigo_inventario || !req.body.nombre) {
          throw errorValidacion('Codigo de inventario y nombre son obligatorios');
        }
        if (req.body.estado) validarEstadoEquipo(req.body.estado);
        return res.status(201).json(await crear(req.body));
      } catch (error) {
        return next(error);
      }
    },

    async editarEquipo(req, res, next) {
      try {
        if (!req.body.codigo_inventario || !req.body.nombre) {
          throw errorValidacion('Codigo de inventario y nombre son obligatorios');
        }
        if (req.body.estado) validarEstadoEquipo(req.body.estado);
        return res.json(await actualizar(req.params.id, req.body));
      } catch (error) {
        return next(error);
      }
    },

    async cambiarEstadoEquipo(req, res, next) {
      try {
        validarEstadoEquipo(req.body.estado);
        await actualizarEstado(req.params.id, req.body.estado, req.body.observaciones);
        return res.json({ id_equipo: Number(req.params.id), estado: req.body.estado });
      } catch (error) {
        return next(error);
      }
    },

    async eliminarEquipo(req, res, next) {
      try {
        await eliminarSeguro(req.params.id);
        return res.status(204).send();
      } catch (error) {
        return next(error);
      }
    }
  };
}

export const { obtenerEquipos, registrarEquipo, editarEquipo, cambiarEstadoEquipo, eliminarEquipo } =
  crearEquiposController();
