import { pool } from '../config/baseDatos.js';

export async function listarEquipos() {
  const [filas] = await pool.query('SELECT * FROM equipos ORDER BY creado_en DESC');
  return filas;
}

export async function obtenerEquipoPorId(idEquipo) {
  const [filas] = await pool.query('SELECT * FROM equipos WHERE id_equipo = ?', [idEquipo]);
  return filas[0];
}

export async function crearEquipo(datos) {
  const [resultado] = await pool.query(
    `INSERT INTO equipos
      (codigo_inventario, nombre, marca, modelo, numero_serie, ubicacion, estado, observaciones)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      datos.codigo_inventario,
      datos.nombre,
      datos.marca || null,
      datos.modelo || null,
      datos.numero_serie || null,
      datos.ubicacion || null,
      datos.estado || 'Disponible',
      datos.observaciones || null
    ]
  );
  return { id_equipo: resultado.insertId, ...datos };
}

export async function actualizarEquipo(idEquipo, datos) {
  const [resultado] = await pool.query(
    `UPDATE equipos
     SET codigo_inventario = ?,
         nombre = ?,
         marca = ?,
         modelo = ?,
         numero_serie = ?,
         ubicacion = ?,
         estado = ?,
         observaciones = ?
     WHERE id_equipo = ?`,
    [
      datos.codigo_inventario,
      datos.nombre,
      datos.marca || null,
      datos.modelo || null,
      datos.numero_serie || null,
      datos.ubicacion || null,
      datos.estado || 'Disponible',
      datos.observaciones || null,
      idEquipo
    ]
  );

  if (!resultado.affectedRows) {
    throw Object.assign(new Error('Equipo no encontrado'), { estado: 404 });
  }

  return obtenerEquipoPorId(idEquipo);
}

export async function actualizarEstadoEquipo(idEquipo, estado, observaciones) {
  const [resultado] = await pool.query('UPDATE equipos SET estado = ?, observaciones = COALESCE(?, observaciones) WHERE id_equipo = ?', [
    estado,
    observaciones || null,
    idEquipo
  ]);

  if (!resultado.affectedRows) {
    throw Object.assign(new Error('Equipo no encontrado'), { estado: 404 });
  }
}

export async function eliminarEquipoSeguro(idEquipo) {
  const [mantenimientos] = await pool.query('SELECT COUNT(*) AS total FROM mantenimientos WHERE id_equipo = ?', [
    idEquipo
  ]);

  if (mantenimientos[0].total > 0) {
    throw Object.assign(new Error('No se puede eliminar un equipo con mantenimientos registrados'), { estado: 409 });
  }

  const [resultado] = await pool.query('DELETE FROM equipos WHERE id_equipo = ?', [idEquipo]);

  if (!resultado.affectedRows) {
    throw Object.assign(new Error('Equipo no encontrado'), { estado: 404 });
  }
}
