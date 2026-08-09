export function rutaNoEncontrada(_req, res) {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
}

export function manejarErrores(error, _req, res, _next) {
  console.error(error);

  // Errores frecuentes de MySQL convertidos a mensajes utiles para desarrollo.
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ mensaje: 'Ya existe un registro con esos datos unicos' });
  }

  if (error.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({ mensaje: 'Faltan tablas. Ejecuta database/schema.sql en MySQL' });
  }

  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ mensaje: 'El registro relacionado no existe. Revisa los ID capturados' });
  }

  if (error.code === 'WARN_DATA_TRUNCATED' && error.sqlMessage?.includes("column 'estado'")) {
    return res.status(400).json({
      mensaje:
        'La base de datos no acepta ese estado de mantenimiento. Ejecuta database/migrations/002_estados_mantenimiento.sql'
    });
  }

  if (['ER_ACCESS_DENIED_ERROR', 'ECONNREFUSED', 'ER_BAD_DB_ERROR'].includes(error.code)) {
    return res.status(500).json({
      mensaje: 'No se pudo conectar a MySQL. Revisa backend/.env y que la base de datos exista'
    });
  }

  res.status(error.estado || 500).json({
    mensaje: error.mensaje || error.message || 'Error interno del servidor'
  });
}
