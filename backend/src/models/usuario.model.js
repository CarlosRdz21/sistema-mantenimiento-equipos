import { pool } from '../config/baseDatos.js';

export async function listarUsuarios() {
  const [filas] = await pool.query(
    'SELECT id_usuario, nombre, correo, rol, activo, creado_en FROM usuarios ORDER BY creado_en DESC'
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
