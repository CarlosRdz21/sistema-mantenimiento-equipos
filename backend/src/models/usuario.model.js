import { pool } from '../config/baseDatos.js';

export async function listarUsuarios() {
  const [filas] = await pool.query(
    `SELECT
       u.id_usuario,
       u.nombre,
       u.correo,
       u.rol,
       u.activo,
       u.creado_en,
       (
         SELECT t.especialidad
         FROM tecnicos t
         WHERE LOWER(t.correo) = LOWER(u.correo) OR LOWER(t.nombre) = LOWER(u.nombre)
         ORDER BY t.id_tecnico DESC
         LIMIT 1
       ) AS especialidad,
       (
         SELECT t.telefono
         FROM tecnicos t
         WHERE LOWER(t.correo) = LOWER(u.correo) OR LOWER(t.nombre) = LOWER(u.nombre)
         ORDER BY t.id_tecnico DESC
         LIMIT 1
       ) AS telefono
     FROM usuarios u
     ORDER BY u.creado_en DESC`
  );
  return filas;
}

export async function listarUsuariosActivos() {
  const [filas] = await pool.query(
    'SELECT id_usuario, nombre, correo, rol FROM usuarios WHERE activo = TRUE ORDER BY nombre ASC'
  );
  return filas;
}

export async function listarUsuariosActivosPorRol(rol) {
  const [filas] = await pool.query(
    'SELECT id_usuario, nombre, correo, rol FROM usuarios WHERE activo = TRUE AND rol = ? ORDER BY nombre ASC',
    [rol]
  );
  return filas;
}

export async function obtenerUsuarioPorCorreo(correo) {
  const [filas] = await pool.query('SELECT * FROM usuarios WHERE correo = ?', [correo]);
  return filas[0];
}

export async function obtenerUsuarioPorId(idUsuario) {
  const [filas] = await pool.query(
    'SELECT id_usuario, nombre, correo, rol, activo, creado_en FROM usuarios WHERE id_usuario = ?',
    [idUsuario]
  );
  return filas[0];
}

export async function crearUsuario(datos) {
  const [resultado] = await pool.query(
    'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
    [datos.nombre, datos.correo, datos.contrasena, datos.rol || 'supervisor']
  );
  return { id_usuario: resultado.insertId, ...datos, contrasena: undefined };
}

export async function actualizarUsuario(idUsuario, datos) {
  await pool.query(
    'UPDATE usuarios SET nombre = ?, correo = ?, rol = ?, activo = ? WHERE id_usuario = ?',
    [datos.nombre, datos.correo, datos.rol, datos.activo, idUsuario]
  );
  return obtenerUsuarioPorId(idUsuario);
}

export async function actualizarContrasenaUsuario(idUsuario, contrasenaCifrada) {
  await pool.query('UPDATE usuarios SET contrasena = ? WHERE id_usuario = ?', [contrasenaCifrada, idUsuario]);
}

export async function desactivarUsuario(idUsuario) {
  await pool.query('UPDATE usuarios SET activo = FALSE WHERE id_usuario = ?', [idUsuario]);
}

export async function eliminarUsuarioPermanente(idUsuario) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();

    const [usuarios] = await conexion.query('SELECT nombre, correo, rol FROM usuarios WHERE id_usuario = ?', [idUsuario]);
    const usuario = usuarios[0];

    if (!usuario) {
      await conexion.rollback();
      return false;
    }

    // Se conservan mantenimientos e historial, pero sin apuntar al usuario eliminado.
    await conexion.query('UPDATE mantenimientos SET creado_por = NULL WHERE creado_por = ?', [idUsuario]);
    await conexion.query('UPDATE historial_mantenimientos SET registrado_por = NULL WHERE registrado_por = ?', [idUsuario]);
    await conexion.query('UPDATE notificaciones SET id_remitente = NULL WHERE id_remitente = ?', [idUsuario]);
    await conexion.query('UPDATE notificaciones SET id_destinatario = NULL WHERE id_destinatario = ?', [idUsuario]);

    if (usuario.rol === 'tecnico') {
      await conexion.query(
        `UPDATE mantenimientos
         SET id_tecnico = NULL
         WHERE id_tecnico IN (
           SELECT id_tecnico
           FROM tecnicos
           WHERE LOWER(correo) = LOWER(?) OR LOWER(nombre) = LOWER(?)
         )`,
        [usuario.correo, usuario.nombre]
      );
      await conexion.query('DELETE FROM tecnicos WHERE LOWER(correo) = LOWER(?) OR LOWER(nombre) = LOWER(?)', [
        usuario.correo,
        usuario.nombre
      ]);
    }

    await conexion.query('DELETE FROM usuarios WHERE id_usuario = ?', [idUsuario]);
    await conexion.commit();
    return true;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
