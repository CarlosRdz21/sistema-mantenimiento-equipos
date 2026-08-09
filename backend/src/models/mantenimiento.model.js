import { pool } from '../config/baseDatos.js';
import { validarTransicionMantenimiento } from '../services/estados/EstadoMantenimiento.js';

export async function listarMantenimientos(filtros = {}) {
  const condiciones = [];
  const valores = [];

  if (filtros.estado) {
    condiciones.push('m.estado = ?');
    valores.push(filtros.estado);
  }

  if (filtros.id_tecnico !== undefined && filtros.id_tecnico !== null) {
    condiciones.push('m.id_tecnico = ?');
    valores.push(filtros.id_tecnico);
  }

  if (filtros.id_equipo) {
    condiciones.push('m.id_equipo = ?');
    valores.push(filtros.id_equipo);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const [filas] = await pool.query(
    `SELECT m.*, e.nombre AS equipo, e.codigo_inventario, t.nombre AS tecnico
     FROM mantenimientos m
     INNER JOIN equipos e ON e.id_equipo = m.id_equipo
     LEFT JOIN tecnicos t ON t.id_tecnico = m.id_tecnico
     ${where}
     ORDER BY m.fecha_programada DESC`,
    valores
  );
  return filas;
}

export async function obtenerMantenimientoPorId(idMantenimiento) {
  const [filas] = await pool.query(
    `SELECT m.*, e.nombre AS equipo, e.codigo_inventario, t.nombre AS tecnico, t.correo AS correo_tecnico
     FROM mantenimientos m
     INNER JOIN equipos e ON e.id_equipo = m.id_equipo
     LEFT JOIN tecnicos t ON t.id_tecnico = m.id_tecnico
     WHERE m.id_mantenimiento = ?`,
    [idMantenimiento]
  );
  return filas[0];
}

export async function crearMantenimiento(datos) {
  const [resultado] = await pool.query(
    `INSERT INTO mantenimientos
      (id_equipo, id_tecnico, tipo, estado, descripcion, falla_reportada, observaciones, fecha_programada, creado_por)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      datos.id_equipo,
      datos.id_tecnico || null,
      datos.tipo,
      datos.estado || 'Pendiente',
      datos.descripcion,
      datos.falla_reportada || null,
      datos.observaciones || null,
      datos.fecha_programada,
      datos.creado_por || null
    ]
  );
  return { id_mantenimiento: resultado.insertId, ...datos };
}

export async function cambiarEstadoMantenimiento(idMantenimiento, estadoNuevo, comentario, idUsuario) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const [filas] = await conexion.query(
      `SELECT m.estado, m.id_equipo, m.id_tecnico, m.descripcion, e.nombre AS equipo, e.codigo_inventario, t.nombre AS tecnico, t.correo AS correo_tecnico
       FROM mantenimientos m
       INNER JOIN equipos e ON e.id_equipo = m.id_equipo
       LEFT JOIN tecnicos t ON t.id_tecnico = m.id_tecnico
       WHERE m.id_mantenimiento = ?`,
      [idMantenimiento]
    );
    const mantenimiento = filas[0];
    if (!mantenimiento) {
      throw Object.assign(new Error('Mantenimiento no encontrado'), { estado: 404 });
    }

    validarTransicionMantenimiento(mantenimiento.estado, estadoNuevo);

    if (estadoNuevo === 'Asignado' && !mantenimiento.id_tecnico) {
      throw Object.assign(new Error('No se puede marcar como Asignado un mantenimiento sin tecnico'), { estado: 400 });
    }

    await conexion.query(
      `UPDATE mantenimientos
       SET estado = ?,
           fecha_inicio = IF(? = 'En proceso' AND fecha_inicio IS NULL, NOW(), fecha_inicio),
           fecha_finalizacion = CASE
             WHEN ? = 'Pendiente' THEN NULL
             WHEN ? IN ('Finalizado', 'Cerrado', 'Cancelado') AND fecha_finalizacion IS NULL THEN NOW()
             ELSE fecha_finalizacion
           END
       WHERE id_mantenimiento = ?`,
      [estadoNuevo, estadoNuevo, estadoNuevo, estadoNuevo, idMantenimiento]
    );

    const estadoEquipo = {
      Pendiente: 'En mantenimiento',
      'En proceso': 'En mantenimiento',
      Finalizado: 'Reparado',
      Cerrado: 'Disponible',
      Cancelado: 'Disponible'
    }[estadoNuevo];

    if (estadoEquipo) {
      await conexion.query('UPDATE equipos SET estado = ? WHERE id_equipo = ?', [estadoEquipo, mantenimiento.id_equipo]);
    }

    await conexion.query(
      `INSERT INTO historial_mantenimientos
       (id_mantenimiento, estado_anterior, estado_nuevo, comentario, registrado_por)
       VALUES (?, ?, ?, ?, ?)`,
      [idMantenimiento, mantenimiento.estado, estadoNuevo, comentario || null, idUsuario || null]
    );

    await conexion.commit();
    return {
      id_mantenimiento: Number(idMantenimiento),
      estado_anterior: mantenimiento.estado,
      estado: estadoNuevo,
      id_tecnico: mantenimiento.id_tecnico,
      equipo: mantenimiento.equipo,
      codigo_inventario: mantenimiento.codigo_inventario,
      tecnico: mantenimiento.tecnico,
      correo_tecnico: mantenimiento.correo_tecnico,
      descripcion: mantenimiento.descripcion
    };
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

export async function listarHistorial(idMantenimiento) {
  const [filas] = await pool.query(
    `SELECT h.*, u.nombre AS usuario
     FROM historial_mantenimientos h
     LEFT JOIN usuarios u ON u.id_usuario = h.registrado_por
     WHERE h.id_mantenimiento = ?
     ORDER BY h.registrado_en DESC`,
    [idMantenimiento]
  );
  return filas;
}
