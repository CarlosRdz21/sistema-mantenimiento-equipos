import 'dotenv/config';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { crearApp } from './app.js';
import { obtenerConfiguracionHttps } from './config/https.js';

const app = crearApp();
const puerto = Number(process.env.PUERTO || 3000);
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

servidor.listen(puerto, () => {
  const protocolo = httpsConfig.usarHttps ? 'https' : 'http';
  console.log(`API de mantenimiento disponible en ${protocolo}://localhost:${puerto}/api`);
});
