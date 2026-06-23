import { pool } from '../config/baseDatos.js';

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

