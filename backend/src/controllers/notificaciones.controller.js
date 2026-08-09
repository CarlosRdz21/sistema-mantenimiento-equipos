import {
  contarNoLeidas,
  listarNotificaciones,
  marcarNotificacionLeida,
  obtenerNotificacionPorId
} from '../models/notificacion.model.js';
import { obtenerMantenimientoPorId } from '../models/mantenimiento.model.js';
import { listarUsuariosActivos, obtenerUsuarioPorId } from '../models/usuario.model.js';
import { ObservadorNotificaciones } from '../services/notificaciones/ObservadorNotificaciones.js';
import { errorValidacion } from '../utils/respuesta.js';

const observador = new ObservadorNotificaciones();

export async function obtenerNotificaciones(req, res, next) {
  try {
    res.json(await listarNotificaciones(req.usuario.correo, req.query.bandeja));
  } catch (error) {
    next(error);
  }
}

export async function obtenerDestinatarios(req, res, next) {
  try {
    const usuarios = await listarUsuariosActivos();
    res.json(usuarios.filter((usuario) => usuario.id_usuario !== req.usuario.id_usuario));
  } catch (error) {
    next(error);
  }
}

export async function obtenerConteoNoLeidas(req, res, next) {
  try {
    res.json({ total: await contarNoLeidas(req.usuario.correo) });
  } catch (error) {
    next(error);
  }
}

export async function enviarNotificacionManual(req, res, next) {
  try {
    const { id_destinatario, asunto, mensaje, id_mantenimiento } = req.body;
    if (!id_destinatario || !asunto || !mensaje) {
      throw errorValidacion('Destinatario, asunto y mensaje son obligatorios');
    }

    const destinatario = await obtenerUsuarioPorId(id_destinatario);
    if (!destinatario || !destinatario.activo) {
      throw errorValidacion('El destinatario no existe o esta inactivo');
    }

    const idMantenimientoLimpio = id_mantenimiento ? Number(id_mantenimiento) : null;
    if (idMantenimientoLimpio) {
      const mantenimiento = await obtenerMantenimientoPorId(idMantenimientoLimpio);
      if (!mantenimiento) {
        throw errorValidacion('El mantenimiento indicado no existe. Deja el campo vacio o usa un ID valido');
      }
    }

    const resultado = await observador.notificarCambioMantenimiento({
      id_mantenimiento: idMantenimientoLimpio,
      id_remitente: req.usuario.id_usuario,
      id_destinatario: destinatario.id_usuario,
      remitente: req.usuario.correo,
      destinatario: destinatario.correo,
      asunto,
      mensaje
    });
    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function marcarComoLeida(req, res, next) {
  try {
    await marcarNotificacionLeida(req.params.id, req.usuario.correo);
    res.json({ mensaje: 'Notificacion marcada como leida' });
  } catch (error) {
    next(error);
  }
}

export async function responderNotificacion(req, res, next) {
  try {
    const { mensaje } = req.body;
    if (!mensaje) {
      throw errorValidacion('El mensaje de respuesta es obligatorio');
    }

    const original = await obtenerNotificacionPorId(req.params.id);
    if (!original || original.destinatario !== req.usuario.correo) {
      return res.status(404).json({ mensaje: 'Notificacion no encontrada' });
    }

    const resultado = await observador.notificarCambioMantenimiento({
      id_mantenimiento: original.id_mantenimiento,
      id_remitente: req.usuario.id_usuario,
      id_destinatario: original.id_remitente,
      id_notificacion_respuesta: original.id_notificacion,
      remitente: req.usuario.correo,
      destinatario: original.remitente,
      asunto: original.asunto.startsWith('RE:') ? original.asunto : `RE: ${original.asunto}`,
      mensaje
    });

    await marcarNotificacionLeida(req.params.id, req.usuario.correo);
    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
}
