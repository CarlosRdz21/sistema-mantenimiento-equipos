import { pool } from '../config/baseDatos.js';

export async function listarEquipos() {
  const [filas] = await pool.query('SELECT * FROM equipos ORDER BY creado_en DESC');
  return filas;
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

export async function actualizarEstadoEquipo(idEquipo, estado, observaciones) {
  await pool.query('UPDATE equipos SET estado = ?, observaciones = COALESCE(?, observaciones) WHERE id_equipo = ?', [
    estado,
    observaciones || null,
    idEquipo
  ]);
}

