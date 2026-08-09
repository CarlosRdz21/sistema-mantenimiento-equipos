import {
  cambiarEstadoMantenimiento,
  crearMantenimiento,
  listarHistorial,
  listarMantenimientos,
  obtenerMantenimientoPorId
} from '../models/mantenimiento.model.js';
import { obtenerTecnicoPorCorreo, obtenerTecnicoPorId } from '../models/tecnico.model.js';
import { listarUsuariosActivosPorRol, obtenerUsuarioPorCorreo } from '../models/usuario.model.js';
import { MantenimientoFactory } from '../services/fabricas/MantenimientoFactory.js';
import { ObservadorNotificaciones } from '../services/notificaciones/ObservadorNotificaciones.js';
import { errorValidacion } from '../utils/respuesta.js';

const observadorNotificaciones = new ObservadorNotificaciones();

export function crearMantenimientosController({
  listar = listarMantenimientos,
  crear = crearMantenimiento,
  cambiarEstado = cambiarEstadoMantenimiento,
  historial = listarHistorial,
  obtenerMantenimiento = obtenerMantenimientoPorId,
  obtenerTecnicoCorreo = obtenerTecnicoPorCorreo,
  obtenerTecnicoId = obtenerTecnicoPorId,
  obtenerUsuarioCorreo = obtenerUsuarioPorCorreo,
  listarUsuariosRol = listarUsuariosActivosPorRol,
  observador = observadorNotificaciones
} = {}) {
  async function obtenerIdTecnico(usuario) {
    if (usuario?.rol !== 'tecnico') {
      return null;
    }

    const tecnico = await obtenerTecnicoCorreo(usuario.correo);
    return tecnico?.id_tecnico || 0;
  }

  async function validarAsignacionTecnico(usuario, idMantenimiento) {
    if (usuario?.rol !== 'tecnico') {
      return;
    }

    const idTecnico = await obtenerIdTecnico(usuario);
    const mantenimiento = await obtenerMantenimiento(idMantenimiento);

    if (!mantenimiento) {
      throw Object.assign(new Error('Mantenimiento no encontrado'), { estado: 404 });
    }

    if (!idTecnico || Number(mantenimiento.id_tecnico) !== Number(idTecnico)) {
      throw Object.assign(new Error('No tienes permisos para consultar este mantenimiento'), { estado: 403 });
    }
  }

  async function notificarTecnico({ mantenimiento, tecnico, usuario, asunto, mensaje }) {
    if (!tecnico?.correo) {
      return null;
    }

    const usuarioTecnico = await obtenerUsuarioCorreo(tecnico.correo);
    return observador.notificarCambioMantenimiento({
      id_mantenimiento: mantenimiento.id_mantenimiento,
      id_remitente: usuario?.id_usuario,
      id_destinatario: usuarioTecnico?.id_usuario,
      remitente: usuario?.correo,
      destinatario: tecnico.correo,
      asunto,
      mensaje
    });
  }

  async function notificarSupervisores({ mantenimiento, usuario, asunto, mensaje }) {
    const supervisores = await listarUsuariosRol('supervisor');
    const destinatarios = supervisores.filter((supervisor) => supervisor.id_usuario !== usuario?.id_usuario);

    return Promise.all(
      destinatarios.map((supervisor) =>
        observador.notificarCambioMantenimiento({
          id_mantenimiento: mantenimiento.id_mantenimiento,
          id_remitente: usuario?.id_usuario,
          id_destinatario: supervisor.id_usuario,
          remitente: usuario?.correo,
          destinatario: supervisor.correo,
          asunto,
          mensaje
        })
      )
    );
  }

  async function notificarSinRomperOperacion(callback) {
    try {
      return await callback();
    } catch (error) {
      console.error('No se pudo registrar o enviar la notificacion automatica:', error);
      return {
        estado: 'error',
        error_envio: error.message || 'No se pudo registrar o enviar la notificacion automatica'
      };
    }
  }

  return {
    async obtenerMantenimientos(req, res, next) {
      try {
        const filtros = { estado: req.query.estado, id_equipo: req.query.id_equipo };
        const idTecnico = await obtenerIdTecnico(req.usuario);

        if (req.usuario?.rol === 'tecnico') {
          filtros.id_tecnico = idTecnico;
        }

        return res.json(await listar(filtros));
      } catch (error) {
        return next(error);
      }
    },

    async registrarMantenimiento(req, res, next) {
      try {
        if (!req.body.id_equipo || !req.body.tipo || !req.body.fecha_programada) {
          throw errorValidacion('Equipo, tipo y fecha programada son obligatorios');
        }

        const datos = MantenimientoFactory.crear(req.body.tipo, {
          ...req.body,
          creado_por: req.usuario?.id_usuario
        });

        const mantenimiento = await crear(datos);
        let notificacion = null;

        if (mantenimiento.id_tecnico) {
          const tecnico = await obtenerTecnicoId(mantenimiento.id_tecnico);
          notificacion = await notificarSinRomperOperacion(() =>
            notificarTecnico({
              mantenimiento,
              tecnico,
              usuario: req.usuario,
              asunto: 'Mantenimiento asignado',
              mensaje: `Se te asigno el mantenimiento #${mantenimiento.id_mantenimiento}: ${mantenimiento.descripcion}.`
            })
          );
        }

        return res.status(201).json({ ...mantenimiento, notificacion });
      } catch (error) {
        return next(error);
      }
    },

    async actualizarEstadoMantenimiento(req, res, next) {
      try {
        if (!req.body.estado_nuevo) {
          throw errorValidacion('Estado nuevo es obligatorio');
        }

        if (req.body.estado_nuevo === 'Cerrado' && req.usuario?.rol === 'tecnico') {
          throw Object.assign(new Error('Solo administradores y supervisores pueden cerrar mantenimientos'), {
            estado: 403
          });
        }

        if (req.body.estado_nuevo === 'Pendiente' && req.usuario?.rol === 'tecnico') {
          throw Object.assign(new Error('Solo administradores y supervisores pueden rechazar el cierre'), {
            estado: 403
          });
        }

        await validarAsignacionTecnico(req.usuario, req.params.id);

        const resultado = await cambiarEstado(
          req.params.id,
          req.body.estado_nuevo,
          req.body.comentario,
          req.usuario?.id_usuario
        );

        const esRechazoCierre = resultado.estado_anterior === 'Finalizado' && req.body.estado_nuevo === 'Pendiente';
        const asunto = esRechazoCierre ? 'Mantenimiento rechazado' : `Mantenimiento ${req.body.estado_nuevo}`;
        const mensaje = esRechazoCierre
          ? `El cierre del mantenimiento del equipo ${resultado.codigo_inventario || resultado.equipo} fue rechazado. Motivo: ${req.body.comentario || 'Sin comentario'}. Favor de revisarlo nuevamente.`
          : `El mantenimiento del equipo ${resultado.codigo_inventario || resultado.equipo} cambio de ${resultado.estado_anterior} a ${req.body.estado_nuevo}.`;
        const notificacion =
          req.body.estado_nuevo === 'Finalizado'
            ? await notificarSinRomperOperacion(() =>
                notificarSupervisores({
                  mantenimiento: resultado,
                  usuario: req.usuario,
                  asunto,
                  mensaje: `${mensaje} Esta pendiente por cerrar.`
                })
              )
            : await notificarSinRomperOperacion(() =>
                notificarTecnico({
                  mantenimiento: resultado,
                  tecnico: { correo: resultado.correo_tecnico },
                  usuario: req.usuario,
                  asunto,
                  mensaje
                })
              );

        return res.json({ ...resultado, notificacion });
      } catch (error) {
        return next(error);
      }
    },

    async obtenerHistorial(req, res, next) {
      try {
        await validarAsignacionTecnico(req.usuario, req.params.id);
        return res.json(await historial(req.params.id));
      } catch (error) {
        return next(error);
      }
    }
  };
}

export const { obtenerMantenimientos, registrarMantenimiento, actualizarEstadoMantenimiento, obtenerHistorial } =
  crearMantenimientosController();
