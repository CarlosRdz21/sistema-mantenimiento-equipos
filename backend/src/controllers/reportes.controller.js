import { pool } from '../config/baseDatos.js';

export async function obtenerDashboardReportes(req, res, next) {
  try {
    const codigoEquipo = req.query.codigo_equipo?.trim();
    const filtroEquipoSql = codigoEquipo ? 'AND e.codigo_inventario LIKE ?' : '';
    const filtroEquipoWhereSql = codigoEquipo ? 'WHERE e.codigo_inventario LIKE ?' : '';
    const valoresFiltro = codigoEquipo ? [`%${codigoEquipo}%`] : [];

    const [[totales]] = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM equipos e ${filtroEquipoWhereSql}) AS total_equipos,
        (SELECT COUNT(*) FROM equipos e WHERE e.estado = 'Disponible' ${filtroEquipoSql}) AS equipos_disponibles,
        (SELECT COUNT(*) FROM equipos e WHERE e.estado = 'En mantenimiento' ${filtroEquipoSql}) AS equipos_en_mantenimiento,
        (SELECT COUNT(*) FROM equipos e WHERE e.estado = 'Fuera de servicio' ${filtroEquipoSql}) AS equipos_fuera_servicio,
        (SELECT COUNT(*) FROM mantenimientos m INNER JOIN equipos e ON e.id_equipo = m.id_equipo ${filtroEquipoWhereSql}) AS total_mantenimientos,
        (SELECT COUNT(*) FROM mantenimientos m INNER JOIN equipos e ON e.id_equipo = m.id_equipo WHERE m.estado = 'Pendiente' ${filtroEquipoSql}) AS mantenimientos_pendientes,
        (SELECT COUNT(*) FROM mantenimientos m INNER JOIN equipos e ON e.id_equipo = m.id_equipo WHERE m.estado = 'Asignado' ${filtroEquipoSql}) AS mantenimientos_asignados,
        (SELECT COUNT(*) FROM mantenimientos m INNER JOIN equipos e ON e.id_equipo = m.id_equipo WHERE m.estado = 'En proceso' ${filtroEquipoSql}) AS mantenimientos_en_proceso,
        (SELECT COUNT(*) FROM mantenimientos m INNER JOIN equipos e ON e.id_equipo = m.id_equipo WHERE m.estado = 'Finalizado' ${filtroEquipoSql}) AS mantenimientos_finalizados,
        (SELECT COUNT(*) FROM mantenimientos m INNER JOIN equipos e ON e.id_equipo = m.id_equipo WHERE m.estado = 'Cerrado' ${filtroEquipoSql}) AS mantenimientos_cerrados,
        (SELECT COUNT(*) FROM mantenimientos m INNER JOIN equipos e ON e.id_equipo = m.id_equipo WHERE m.estado = 'Cancelado' ${filtroEquipoSql}) AS mantenimientos_cancelados`,
      [
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro,
        ...valoresFiltro
      ]
    );

    const [equiposPorEstado] = await pool.query(
      `SELECT estado, COUNT(*) AS total
       FROM equipos e
       ${filtroEquipoWhereSql}
       GROUP BY estado
       ORDER BY FIELD(estado, 'Disponible', 'En mantenimiento', 'Reparado', 'Fuera de servicio')`,
      valoresFiltro
    );

    const [mantenimientosPorEstado] = await pool.query(
      `SELECT m.estado, COUNT(*) AS total
       FROM mantenimientos m
       INNER JOIN equipos e ON e.id_equipo = m.id_equipo
       ${filtroEquipoWhereSql}
       GROUP BY m.estado
       ORDER BY FIELD(m.estado, 'Pendiente', 'Asignado', 'En proceso', 'Finalizado', 'Cerrado', 'Cancelado')`,
      valoresFiltro
    );

    const [mantenimientosPorTipo] = await pool.query(
      `SELECT m.tipo, COUNT(*) AS total
       FROM mantenimientos m
       INNER JOIN equipos e ON e.id_equipo = m.id_equipo
       ${filtroEquipoWhereSql}
       GROUP BY m.tipo
       ORDER BY m.tipo`,
      valoresFiltro
    );

    const [proximosMantenimientos] = await pool.query(
      `SELECT
         m.id_mantenimiento,
         m.tipo,
         m.estado,
         m.fecha_programada,
         DATEDIFF(m.fecha_programada, NOW()) AS dias_restantes,
         e.nombre AS equipo,
         e.codigo_inventario,
         e.marca,
         t.nombre AS tecnico
       FROM mantenimientos m
       INNER JOIN equipos e ON e.id_equipo = m.id_equipo
       LEFT JOIN tecnicos t ON t.id_tecnico = m.id_tecnico
       WHERE m.estado IN ('Pendiente', 'Asignado', 'En proceso')
       ${filtroEquipoSql}
       ORDER BY m.fecha_programada ASC
       LIMIT 8`,
      valoresFiltro
    );

    const [equiposAtencion] = await pool.query(
      `SELECT id_equipo, codigo_inventario, nombre, marca, modelo, ubicacion, estado, observaciones
       FROM equipos e
       WHERE estado IN ('En mantenimiento', 'Fuera de servicio')
       ${filtroEquipoSql}
       ORDER BY FIELD(estado, 'Fuera de servicio', 'En mantenimiento'), nombre
       LIMIT 8`,
      valoresFiltro
    );

    const [actividadReciente] = await pool.query(
      `SELECT
         h.id_historial,
         h.estado_anterior,
         h.estado_nuevo,
         h.comentario,
         h.registrado_en,
         m.id_mantenimiento,
         e.nombre AS equipo,
         e.codigo_inventario,
         e.marca,
         u.nombre AS usuario
       FROM historial_mantenimientos h
       INNER JOIN mantenimientos m ON m.id_mantenimiento = h.id_mantenimiento
       INNER JOIN equipos e ON e.id_equipo = m.id_equipo
       LEFT JOIN usuarios u ON u.id_usuario = h.registrado_por
       ${filtroEquipoWhereSql}
       ORDER BY h.registrado_en DESC
       LIMIT 8`,
      valoresFiltro
    );

    const [equiposEncontrados] = await pool.query(
      `SELECT id_equipo, codigo_inventario, nombre, marca, modelo, ubicacion, estado, observaciones
       FROM equipos e
       ${filtroEquipoWhereSql}
       ORDER BY codigo_inventario
       LIMIT 10`,
      valoresFiltro
    );

    res.json({
      totales,
      filtro: { codigo_equipo: codigoEquipo || '' },
      equiposEncontrados,
      equiposPorEstado,
      mantenimientosPorEstado,
      mantenimientosPorTipo,
      proximosMantenimientos,
      equiposAtencion,
      actividadReciente
    });
  } catch (error) {
    next(error);
  }
}

export async function obtenerReporteEstadoEquipos(_req, res, next) {
  try {
    const [filas] = await pool.query(
      `SELECT estado, COUNT(*) AS total
       FROM equipos
       GROUP BY estado
       ORDER BY estado`
    );
    res.json(filas);
  } catch (error) {
    next(error);
  }
}

export async function obtenerReporteMantenimientos(_req, res, next) {
  try {
    const [filas] = await pool.query(
      `SELECT estado, tipo, COUNT(*) AS total
       FROM mantenimientos
       GROUP BY estado, tipo
       ORDER BY estado, tipo`
    );
    res.json(filas);
  } catch (error) {
    next(error);
  }
}
