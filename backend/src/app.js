import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import tecnicosRoutes from './routes/tecnicos.routes.js';
import equiposRoutes from './routes/equipos.routes.js';
import mantenimientosRoutes from './routes/mantenimientos.routes.js';
import reportesRoutes from './routes/reportes.routes.js';
import notificacionesRoutes from './routes/notificaciones.routes.js';
import { manejarErrores, rutaNoEncontrada } from './middleware/errores.js';

export function crearApp() {
  const app = express();

  // Middlewares globales de seguridad, CORS y lectura de JSON.
  app.use(helmet());
  app.use(cors({ origin: process.env.ORIGEN_FRONTEND || 'http://localhost:4200' }));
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

  app.use(rutaNoEncontrada);
  app.use(manejarErrores);

  return app;
}

