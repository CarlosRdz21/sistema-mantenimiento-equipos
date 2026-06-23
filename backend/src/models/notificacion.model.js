import { pool } from '../config/baseDatos.js';

export async function listarNotificaciones() {
  const [filas] = await pool.query('SELECT * FROM notificaciones ORDER BY creada_en DESC');
  return filas;
}

export async function crearNotificacion(datos) {
  const [resultado] = await pool.query(
    `INSERT INTO notificaciones (id_mantenimiento, destinatario, asunto, mensaje, estado)
     VALUES (?, ?, ?, ?, ?)`,
    [datos.id_mantenimiento || null, datos.destinatario, datos.asunto, datos.mensaje, datos.estado || 'pendiente']
  );
  return { id_notificacion: resultado.insertId, ...datos };
}

export async function marcarNotificacion(idNotificacion, estado, errorEnvio = null) {
  await pool.query(
    `UPDATE notificaciones
     SET estado = ?, error_envio = ?, enviada_en = IF(? = 'enviada', NOW(), enviada_en)
     WHERE id_notificacion = ?`,
    [estado, errorEnvio, estado, idNotificacion]
  );
}

