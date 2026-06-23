import {
  cambiarEstadoMantenimiento,
  crearMantenimiento,
  listarHistorial,
  listarMantenimientos
} from '../models/mantenimiento.model.js';
import { MantenimientoFactory } from '../services/fabricas/MantenimientoFactory.js';
import { ObservadorNotificaciones } from '../services/notificaciones/ObservadorNotificaciones.js';
import { errorValidacion } from '../utils/respuesta.js';

const observadorNotificaciones = new ObservadorNotificaciones();

export async function obtenerMantenimientos(req, res, next) {
  try {
    res.json(await listarMantenimientos({ estado: req.query.estado }));
  } catch (error) {
    next(error);
  }
}

export async function registrarMantenimiento(req, res, next) {
  try {
    if (!req.body.id_equipo || !req.body.tipo || !req.body.fecha_programada) {
      throw errorValidacion('Equipo, tipo y fecha programada son obligatorios');
    }

    const datos = MantenimientoFactory.crear(req.body.tipo, {
      ...req.body,
      creado_por: req.usuario?.id_usuario
    });

    const mantenimiento = await crearMantenimiento(datos);
    res.status(201).json(mantenimiento);
  } catch (error) {
    next(error);
  }
}

export async function actualizarEstadoMantenimiento(req, res, next) {
  try {
    if (!req.body.estado_nuevo) {
      throw errorValidacion('Estado nuevo es obligatorio');
    }

    const resultado = await cambiarEstadoMantenimiento(
      req.params.id,
      req.body.estado_nuevo,
      req.body.comentario,
      req.usuario?.id_usuario
    );

    if (req.body.correo_destinatario) {
      await observadorNotificaciones.notificarCambioMantenimiento({
        id_mantenimiento: req.params.id,
        destinatario: req.body.correo_destinatario,
        asunto: `Mantenimiento ${req.body.estado_nuevo}`,
        mensaje: `El mantenimiento #${req.params.id} cambio a estado ${req.body.estado_nuevo}.`
      });
    }

    res.json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function obtenerHistorial(req, res, next) {
  try {
    res.json(await listarHistorial(req.params.id));
  } catch (error) {
    next(error);
  }
}
