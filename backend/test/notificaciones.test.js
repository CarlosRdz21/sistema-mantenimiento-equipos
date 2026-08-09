import test from 'node:test';
import assert from 'node:assert/strict';
import { ObservadorNotificaciones } from '../src/services/notificaciones/ObservadorNotificaciones.js';

test('notificaciones con modo prueba no envian correo real', async () => {
  const anterior = process.env.NOTIFICACIONES_MODO_PRUEBA;
  process.env.NOTIFICACIONES_MODO_PRUEBA = 'true';
  let envioReal = false;
  const marcas = [];

  const observador = new ObservadorNotificaciones({
    prepararSendGrid: () => true,
    correo: {
      send: async () => {
        envioReal = true;
      }
    },
    crearRegistro: async (datos) => ({ id_notificacion: 1, ...datos }),
    marcarRegistro: async (...args) => marcas.push(args)
  });

  const resultado = await observador.notificarCambioMantenimiento({
    destinatario: 'tec@test.com',
    asunto: 'Prueba',
    mensaje: 'Mensaje'
  });

  process.env.NOTIFICACIONES_MODO_PRUEBA = anterior;
  assert.equal(envioReal, false);
  assert.equal(resultado.modo_prueba, true);
  assert.deepEqual(marcas[0], [1, 'enviada']);
});

test('falla de SendGrid queda controlada y no lanza excepcion', async () => {
  const anterior = process.env.NOTIFICACIONES_MODO_PRUEBA;
  process.env.NOTIFICACIONES_MODO_PRUEBA = 'false';
  const marcas = [];
  const observador = new ObservadorNotificaciones({
    prepararSendGrid: () => true,
    correo: {
      send: async () => {
        throw new Error('api caida');
      }
    },
    crearRegistro: async (datos) => ({ id_notificacion: 2, ...datos }),
    marcarRegistro: async (...args) => marcas.push(args)
  });

  const resultado = await observador.notificarCambioMantenimiento({
    destinatario: 'tec@test.com',
    asunto: 'Prueba',
    mensaje: 'Mensaje'
  });

  process.env.NOTIFICACIONES_MODO_PRUEBA = anterior;
  assert.equal(resultado.estado, 'error');
  assert.equal(resultado.error_envio.includes('api caida'), true);
  assert.equal(marcas[0][1], 'error');
});
