import jwt from 'jsonwebtoken';
import { obtenerJwtSecreto } from '../config/seguridad.js';

// Protege rutas privadas validando el token JWT enviado en Authorization: Bearer (token).
export function autenticarJWT(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const token = encabezado.startsWith('Bearer ') ? encabezado.slice(7) : null;

  if (!token) {
    return res.status(401).json({ mensaje: 'Token requerido' });
  }

  try {
    req.usuario = jwt.verify(token, obtenerJwtSecreto());
    return next();
  } catch {
    return res.status(401).json({ mensaje: 'Token invalido o expirado' });
  }
}

// Permite restringir acciones por rol cuando sea necesario.
export function permitirRoles(...rolesPermitidos) {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario?.rol)) {
      return res.status(403).json({ mensaje: 'No tienes permisos para esta accion' });
    }
    return next();
  };
}
