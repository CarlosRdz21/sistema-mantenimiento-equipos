import { listarNotificaciones } from '../models/notificacion.model.js';
import { ObservadorNotificaciones } from '../services/notificaciones/ObservadorNotificaciones.js';
import { errorValidacion } from '../utils/respuesta.js';

const observador = new ObservadorNotificaciones();

export async function obtenerNotificaciones(_req, res, next) {
  try {
    res.json(await listarNotificaciones());
  } catch (error) {
    next(error);
  }
}

export async function enviarNotificacionManual(req, res, next) {
  try {
    const { destinatario, asunto, mensaje, id_mantenimiento } = req.body;
    if (!destinatario || !asunto || !mensaje) {
      throw errorValidacion('Destinatario, asunto y mensaje son obligatorios');
    }

    const resultado = await observador.notificarCambioMantenimiento({
      id_mantenimiento,
      destinatario,
      asunto,
      mensaje
    });
    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
}

