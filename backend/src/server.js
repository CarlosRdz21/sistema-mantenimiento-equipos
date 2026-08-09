import 'dotenv/config';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { crearApp } from './app.js';
import { obtenerConfiguracionHttps } from './config/https.js';
import { validarVariablesSeguridad } from './config/seguridad.js';

validarVariablesSeguridad();

const app = crearApp();
const puerto = Number(process.env.PORT || process.env.PUERTO || 3000);
const httpsConfig = obtenerConfiguracionHttps();

// Punto unico para levantar HTTP o HTTPS segun variables de entorno.
const servidor = httpsConfig.usarHttps
  ? https.createServer(
      {
        cert: fs.readFileSync(httpsConfig.certPath),
        key: fs.readFileSync(httpsConfig.keyPath)
      },
      app
    )
  : http.createServer(app);

servidor.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`El puerto ${puerto} ya esta en uso. Cierra el backend anterior o cambia PUERTO en backend/.env`);
    process.exit(1);
  }

  console.error(error);
  process.exit(1);
});

servidor.listen(puerto, '0.0.0.0', () => {
  const protocolo = httpsConfig.usarHttps ? 'https' : 'http';
  console.log(`API de mantenimiento disponible en ${protocolo}://localhost:${puerto}/api`);
});
