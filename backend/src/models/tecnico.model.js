import { pool } from '../config/baseDatos.js';

export async function listarTecnicos() {
  const [filas] = await pool.query('SELECT * FROM tecnicos ORDER BY creado_en DESC');
  return filas;
}

export async function crearTecnico(datos) {
  const [resultado] = await pool.query(
    'INSERT INTO tecnicos (nombre, especialidad, telefono, correo) VALUES (?, ?, ?, ?)',
    [datos.nombre, datos.especialidad, datos.telefono || null, datos.correo || null]
  );
  return { id_tecnico: resultado.insertId, ...datos };
}

