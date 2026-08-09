import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import tecnicosRoutes from './routes/tecnicos.routes.js';
import equiposRoutes from './routes/equipos.routes.js';
import mantenimientosRoutes from './routes/mantenimientos.routes.js';
import reportesRoutes from './routes/reportes.routes.js';
import notificacionesRoutes from './routes/notificaciones.routes.js';
import { manejarErrores, rutaNoEncontrada } from './middleware/errores.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDist = path.resolve(__dirname, '../../frontend/dist/sistema-mantenimiento-frontend/browser');

function esMismoOrigen(req, origen) {
  try {
    const urlOrigen = new URL(origen);
    return urlOrigen.host === req.get('host');
  } catch {
    return false;
  }
}

export function crearApp() {
  const app = express();
  const origenesPermitidos = (process.env.ORIGEN_FRONTEND || 'http://localhost:4200')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean);
  const origenRender = process.env.RENDER_EXTERNAL_URL;

  function esOrigenLocalPermitido(origen) {
    try {
      const url = new URL(origen);
      const host = url.hostname;
      const puertoPermitido = url.port === '4200';
      const esLocalhost = host === 'localhost' || host === '127.0.0.1';
      const esRedPrivada =
        /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host) ||
        /^192\.168\.\d{1,3}\.\d{1,3}$/.test(host) ||
        /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(host);

      return puertoPermitido && (esLocalhost || esRedPrivada);
    } catch {
      return false;
    }
  }

  // Middlewares globales de seguridad, CORS y lectura de JSON.
  app.use(helmet());
  const opcionesCors = (req, callback) => {
    const origen = req.header('Origin');
    const permitido =
      !origen ||
      origenesPermitidos.includes(origen) ||
      origen === origenRender ||
      esOrigenLocalPermitido(origen) ||
      esMismoOrigen(req, origen);

    if (permitido) {
      return callback(null, { origin: true });
    }

    return callback(new Error(`Origen no permitido por CORS: ${origen}`));
  };

  app.use('/api', cors(opcionesCors));
  app.use(express.json());

  app.get('/api/salud', (_req, res) => {
    res.json({ estado: 'ok', servicio: 'Sistema de Seguimiento de Mantenimiento' });
  });

  // Rutas REST del sistema.
  app.use('/api/auth', authRoutes);
  app.use('/api/usuarios', usuariosRoutes);
  app.use('/api/tecnicos', tecnicosRoutes);
  app.use('/api/equipos', equiposRoutes);
  app.use('/api/mantenimientos', mantenimientosRoutes);
  app.use('/api/reportes', reportesRoutes);
  app.use('/api/notificaciones', notificacionesRoutes);

  // En produccion Render sirve Angular desde el mismo dominio que la API.
  if (fs.existsSync(path.join(frontendDist, 'index.html'))) {
    app.use(express.static(frontendDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }

      return res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use(rutaNoEncontrada);
  app.use(manejarErrores);

  return app;
}
