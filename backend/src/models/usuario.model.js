import { pool } from '../config/baseDatos.js';

export async function listarUsuarios() {
  const [filas] = await pool.query(
    'SELECT id_usuario, nombre, correo, rol, activo, creado_en FROM usuarios ORDER BY creado_en DESC'
  );
  return filas;
}

export async function obtenerUsuarioPorCorreo(correo) {
  const [filas] = await pool.query('SELECT * FROM usuarios WHERE correo = ?', [correo]);
  return filas[0];
}

export async function crearUsuario(datos) {
  const [resultado] = await pool.query(
    'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
    [datos.nombre, datos.correo, datos.contrasena, datos.rol || 'supervisor']
  );
  return { id_usuario: resultado.insertId, ...datos, contrasena: undefined };
}

