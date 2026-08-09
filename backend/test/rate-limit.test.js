import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { crearReq, crearRes } from './helpers.js';

async function importarRateLimit() {
  process.env.LOGIN_RATE_LIMIT_MAX = '2';
  process.env.LOGIN_RATE_LIMIT_VENTANA_MS = '60000';
  const url = pathToFileURL(`${process.cwd()}/src/middleware/rateLimitLogin.js`);
  return import(`${url.href}?caso=${Date.now()}-${Math.random()}`);
}

test('rate limiting bloquea intentos repetidos de login por IP', async () => {
  const { limitarIntentosLogin } = await importarRateLimit();
  let llamadas = 0;
  const next = () => {
    llamadas += 1;
  };

  limitarIntentosLogin(crearReq({ ip: '10.0.0.10' }), crearRes(), next);
  limitarIntentosLogin(crearReq({ ip: '10.0.0.10' }), crearRes(), next);
  const res = crearRes();
  limitarIntentosLogin(crearReq({ ip: '10.0.0.10' }), res, next);

  assert.equal(llamadas, 2);
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.mensaje.includes('Demasiados intentos'), true);
});
