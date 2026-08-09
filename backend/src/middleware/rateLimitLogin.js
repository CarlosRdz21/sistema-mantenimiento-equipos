const intentosPorIp = new Map();

const ventanaMs = Number(process.env.LOGIN_RATE_LIMIT_VENTANA_MS || 15 * 60 * 1000);
const maxIntentos = Number(process.env.LOGIN_RATE_LIMIT_MAX || 5);

// Limita intentos de inicio de sesion por IP para reducir ataques de fuerza bruta.
export function limitarIntentosLogin(req, res, next) {
  const ahora = Date.now();
  const clave = req.ip || req.socket?.remoteAddress || 'desconocido';
  const registro = intentosPorIp.get(clave);

  if (!registro || registro.expiraEn <= ahora) {
    intentosPorIp.set(clave, { intentos: 1, expiraEn: ahora + ventanaMs });
    return next();
  }

  if (registro.intentos >= maxIntentos) {
    const reintentarEn = Math.ceil((registro.expiraEn - ahora) / 1000);
    res.set('Retry-After', String(reintentarEn));
    return res.status(429).json({
      mensaje: 'Demasiados intentos de inicio de sesion. Intenta de nuevo mas tarde'
    });
  }

  registro.intentos += 1;
  intentosPorIp.set(clave, registro);
  return next();
}
