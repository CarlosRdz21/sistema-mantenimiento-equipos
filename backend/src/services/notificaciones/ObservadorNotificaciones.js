import { configurarSendGrid, sgMail } from '../../config/sendgrid.js';
import { crearNotificacion, marcarNotificacion } from '../../models/notificacion.model.js';

// Observer: los eventos de mantenimiento pueden disparar notificaciones automaticas.
export class ObservadorNotificaciones {
  async notificarCambioMantenimiento({ id_mantenimiento, destinatario, asunto, mensaje }) {
    if (!destinatario) {
      return null;
    }

    const registro = await crearNotificacion({ id_mantenimiento, destinatario, asunto, mensaje });
    const sendGridListo = configurarSendGrid();

    if (!sendGridListo) {
      return registro;
    }

    try {
      await sgMail.send({
        to: destinatario,
        from: process.env.CORREO_REMITENTE,
        subject: asunto,
        text: mensaje
      });
      await marcarNotificacion(registro.id_notificacion, 'enviada');
      return { ...registro, estado: 'enviada' };
    } catch (error) {
      await marcarNotificacion(registro.id_notificacion, 'error', error.message);
      throw error;
    }
  }
}

