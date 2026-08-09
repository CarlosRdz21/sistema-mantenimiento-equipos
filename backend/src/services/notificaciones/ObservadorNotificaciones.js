import { configurarSendGrid, sgMail } from '../../config/sendgrid.js';
import { crearNotificacion, marcarNotificacion } from '../../models/notificacion.model.js';

// Los eventos de mantenimiento pueden disparar notificaciones automaticas.
export class ObservadorNotificaciones {
  constructor({
    prepararSendGrid = configurarSendGrid,
    correo = sgMail,
    crearRegistro = crearNotificacion,
    marcarRegistro = marcarNotificacion
  } = {}) {
    this.prepararSendGrid = prepararSendGrid;
    this.correo = correo;
    this.crearRegistro = crearRegistro;
    this.marcarRegistro = marcarRegistro;
  }

  async notificarCambioMantenimiento({
    id_mantenimiento,
    id_remitente,
    id_destinatario,
    id_notificacion_respuesta,
    remitente,
    destinatario,
    asunto,
    mensaje
  }) {
    if (!destinatario) {
      return null;
    }

    const registro = await this.crearRegistro({
      id_mantenimiento,
      id_remitente,
      id_destinatario,
      id_notificacion_respuesta,
      remitente,
      destinatario,
      asunto,
      mensaje
    });
    const sendGridListo = this.prepararSendGrid();
    const modoPrueba = process.env.NOTIFICACIONES_MODO_PRUEBA === 'true' || process.env.NODE_ENV === 'test';

    if (modoPrueba) {
      await this.marcarRegistro(registro.id_notificacion, 'enviada');
      return { ...registro, estado: 'enviada', modo_prueba: true };
    }

    if (!sendGridListo) {
      const mensajeError = 'SendGrid no esta configurado. Revisa SENDGRID_API_KEY en backend/.env';
      await this.marcarRegistro(registro.id_notificacion, 'error', mensajeError);
      return { ...registro, estado: 'error', error_envio: mensajeError };
    }

    try {
      await this.correo.send({
        to: destinatario,
        from: process.env.CORREO_REMITENTE,
        subject: asunto,
        text: mensaje
      });
      await this.marcarRegistro(registro.id_notificacion, 'enviada');
      return { ...registro, estado: 'enviada' };
    } catch (error) {
      const detalle = error.response?.body?.errors?.[0]?.message || error.message;
      await this.marcarRegistro(registro.id_notificacion, 'error', detalle);
      return { ...registro, estado: 'error', error_envio: `SendGrid no pudo enviar el correo: ${detalle}` };
    }
  }
}
