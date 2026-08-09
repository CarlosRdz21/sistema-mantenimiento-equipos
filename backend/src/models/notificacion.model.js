import { pool } from '../config/baseDatos.js';

export async function listarNotificaciones(correoUsuario, bandeja = 'recibidas') {
  const campo = bandeja === 'enviadas' ? 'remitente' : 'destinatario';
  const [filas] = await pool.query(
    `SELECT n.*, ur.nombre AS nombre_remitente, ud.nombre AS nombre_destinatario
     FROM notificaciones n
     LEFT JOIN usuarios ur ON ur.id_usuario = n.id_remitente
     LEFT JOIN usuarios ud ON ud.id_usuario = n.id_destinatario
     WHERE n.${campo} = ?
     ORDER BY n.creada_en DESC`,
    [correoUsuario]
  );
  return filas;
}

export async function crearNotificacion(datos) {
  const estado = datos.estado || 'pendiente';
  const [resultado] = await pool.query(
    `INSERT INTO notificaciones
      (id_mantenimiento, id_remitente, id_destinatario, id_notificacion_respuesta, remitente, destinatario, asunto, mensaje, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      datos.id_mantenimiento || null,
      datos.id_remitente || null,
      datos.id_destinatario || null,
      datos.id_notificacion_respuesta || null,
      datos.remitente || null,
      datos.destinatario,
      datos.asunto,
      datos.mensaje,
      estado
    ]
  );
  return { id_notificacion: resultado.insertId, ...datos, estado };
}

export async function marcarNotificacion(idNotificacion, estado, errorEnvio = null) {
  try {
    await pool.query(
      `UPDATE notificaciones
       SET estado = ?, error_envio = ?, enviada_en = IF(? = 'enviada', NOW(), enviada_en)
       WHERE id_notificacion = ?`,
      [estado, errorEnvio, estado, idNotificacion]
    );
  } catch (error) {
    if (error.code !== 'ER_BAD_FIELD_ERROR') {
      throw error;
    }

    await pool.query(
      `UPDATE notificaciones
       SET estado = ?, detalle_error = ?
       WHERE id_notificacion = ?`,
      [estado, errorEnvio, idNotificacion]
    );
  }
}

export async function obtenerNotificacionPorId(idNotificacion) {
  const [filas] = await pool.query('SELECT * FROM notificaciones WHERE id_notificacion = ?', [idNotificacion]);
  return filas[0];
}

export async function marcarNotificacionLeida(idNotificacion, correoUsuario) {
  await pool.query(
    `UPDATE notificaciones
     SET leida = TRUE, leida_en = COALESCE(leida_en, NOW())
     WHERE id_notificacion = ? AND destinatario = ?`,
    [idNotificacion, correoUsuario]
  );
}

export async function contarNoLeidas(correoUsuario) {
  const [filas] = await pool.query(
    'SELECT COUNT(*) AS total FROM notificaciones WHERE destinatario = ? AND leida = FALSE',
    [correoUsuario]
  );
  return filas[0]?.total || 0;
}
