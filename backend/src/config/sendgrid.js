import 'dotenv/config';
import sgMail from '@sendgrid/mail';

// Configuracion central de SendGrid para que el resto del sistema no conozca detalles de la API externa.
export function configurarSendGrid() {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (apiKey && !apiKey.startsWith('SG_coloca')) {
    sgMail.setApiKey(apiKey);
    return true;
  }
  return false;
}

export { sgMail };
