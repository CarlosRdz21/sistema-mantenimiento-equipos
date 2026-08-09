import 'dotenv/config';

// Preparacion para HTTPS/TLS usando certificados definidos en variables de entorno.
export function obtenerConfiguracionHttps() {
  return {
    usarHttps: String(process.env.USAR_HTTPS || 'false').toLowerCase() === 'true',
    certPath: process.env.TLS_CERT_PATH || './certificados/cert.pem',
    keyPath: process.env.TLS_KEY_PATH || './certificados/key.pem'
  };
}
