import { pool } from '../config/baseDatos.js';

export async function listarTecnicos() {
  const [filas] = await pool.query('SELECT * FROM tecnicos ORDER BY creado_en DESC');
  return filas;
}

export async function sincronizarTecnicosDesdeUsuarios() {
  const [resultadoActualizados] = await pool.query(
    `UPDATE tecnicos t
     INNER JOIN usuarios u
       ON u.rol = 'tecnico'
      AND (
        LOWER(u.correo) = LOWER(t.correo)
        OR LOWER(u.nombre) = LOWER(t.nombre)
      )
     SET t.nombre = u.nombre,
         t.correo = u.correo,
         t.activo = u.activo`
  );

  const [resultadoInsertados] = await pool.query(
    `INSERT INTO tecnicos (nombre, especialidad, telefono, correo, activo)
     SELECT u.nombre, 'Sin especificar', NULL, u.correo, u.activo
     FROM usuarios u
     WHERE u.rol = 'tecnico'
       AND NOT EXISTS (
         SELECT 1
         FROM tecnicos t
         WHERE LOWER(t.correo) = LOWER(u.correo)
            OR LOWER(t.nombre) = LOWER(u.nombre)
       )`
  );

  return {
    actualizados: resultadoActualizados.affectedRows,
    insertados: resultadoInsertados.affectedRows
  };
}

export async function obtenerTecnicoPorId(idTecnico) {
  const [filas] = await pool.query('SELECT * FROM tecnicos WHERE id_tecnico = ?', [idTecnico]);
  return filas[0];
}

export async function obtenerTecnicoPorCorreo(correo) {
  const [filas] = await pool.query('SELECT * FROM tecnicos WHERE correo = ? AND activo = 1 LIMIT 1', [correo]);
  return filas[0];
}

export async function crearTecnico(datos) {
  const [resultado] = await pool.query(
    'INSERT INTO tecnicos (nombre, especialidad, telefono, correo) VALUES (?, ?, ?, ?)',
    [datos.nombre, datos.especialidad, datos.telefono || null, datos.correo || null]
  );
  return { id_tecnico: resultado.insertId, ...datos };
}

export async function actualizarTecnico(idTecnico, datos) {
  await pool.query(
    'UPDATE tecnicos SET nombre = ?, especialidad = ?, telefono = ?, correo = ?, activo = ? WHERE id_tecnico = ?',
    [datos.nombre, datos.especialidad, datos.telefono || null, datos.correo || null, datos.activo, idTecnico]
  );
  return obtenerTecnicoPorId(idTecnico);
}

export async function sincronizarTecnicoPorCorreo(correoActual, datos, nombreActual = '') {
  if (!correoActual && !nombreActual) {
    return 0;
  }

  const [resultadoCorreo] = await pool.query(
    `UPDATE tecnicos
     SET nombre = ?,
         correo = ?,
         activo = ?,
         especialidad = COALESCE(?, especialidad),
         telefono = COALESCE(?, telefono)
     WHERE correo = ?`,
    [datos.nombre, datos.correo, datos.activo, datos.especialidad || null, datos.telefono || null, correoActual]
  );

  if (resultadoCorreo.affectedRows > 0 || !nombreActual) {
    return resultadoCorreo.affectedRows;
  }

  const [resultadoNombre] = await pool.query(
    `UPDATE tecnicos
     SET nombre = ?,
         correo = ?,
         activo = ?,
         especialidad = COALESCE(?, especialidad),
         telefono = COALESCE(?, telefono)
     WHERE nombre = ?`,
    [datos.nombre, datos.correo, datos.activo, datos.especialidad || null, datos.telefono || null, nombreActual]
  );

  return resultadoNombre.affectedRows;
}

export async function guardarTecnicoDesdeUsuario(datos, correoActual = '', nombreActual = '') {
  const actualizados = await sincronizarTecnicoPorCorreo(correoActual || datos.correo, datos, nombreActual || datos.nombre);
  if (actualizados > 0) {
    return actualizados;
  }

  const [resultado] = await pool.query(
    'INSERT INTO tecnicos (nombre, especialidad, telefono, correo, activo) VALUES (?, ?, ?, ?, ?)',
    [
      datos.nombre,
      datos.especialidad || 'Sin especificar',
      datos.telefono || null,
      datos.correo || null,
      datos.activo ?? true
    ]
  );
  return resultado.affectedRows;
}

export async function eliminarTecnicoPorUsuario(correo, nombre) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    await conexion.query(
      `UPDATE mantenimientos
       SET id_tecnico = NULL
       WHERE id_tecnico IN (
         SELECT id_tecnico
         FROM tecnicos
         WHERE LOWER(correo) = LOWER(?) OR LOWER(nombre) = LOWER(?)
       )`,
      [correo, nombre]
    );
    const [resultado] = await conexion.query(
      'DELETE FROM tecnicos WHERE LOWER(correo) = LOWER(?) OR LOWER(nombre) = LOWER(?)',
      [correo, nombre]
    );
    await conexion.commit();
    return resultado.affectedRows;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

export async function eliminarTecnico(idTecnico) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    await conexion.query('UPDATE mantenimientos SET id_tecnico = NULL WHERE id_tecnico = ?', [idTecnico]);
    await conexion.query('DELETE FROM tecnicos WHERE id_tecnico = ?', [idTecnico]);
    await conexion.commit();
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
