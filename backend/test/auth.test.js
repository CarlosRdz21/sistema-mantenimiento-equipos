import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { crearLoginHandler } from '../src/controllers/auth.controller.js';
import { autenticarJWT, permitirRoles } from '../src/middleware/autenticacion.js';
import { crearNext, crearReq, crearRes } from './helpers.js';

test('login correcto devuelve token y datos del usuario', async () => {
  const login = crearLoginHandler({
    buscarUsuarioPorCorreo: async () => ({
      id_usuario: 1,
      nombre: 'Admin',
      correo: 'admin@test.com',
      contrasena: 'hash',
      rol: 'administrador',
      activo: 1
    }),
    compararContrasena: async () => true,
    firmarJwt: () => 'token-test',
    obtenerSecreto: () => 'secreto-test'
  });

  const res = crearRes();
  await login(crearReq({ body: { correo: 'admin@test.com', contrasena: '123' } }), res, crearNext());

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.token, 'token-test');
  assert.equal(res.body.usuario.rol, 'administrador');
});

test('login incorrecto responde 401', async () => {
  const login = crearLoginHandler({
    buscarUsuarioPorCorreo: async () => ({ activo: 1, contrasena: 'hash' }),
    compararContrasena: async () => false
  });

  const res = crearRes();
  await login(crearReq({ body: { correo: 'admin@test.com', contrasena: 'mal' } }), res, crearNext());

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.mensaje, 'Credenciales invalidas');
});

test('login sin datos genera error de validacion', async () => {
  const login = crearLoginHandler();
  const next = crearNext();

  await login(crearReq({ body: { correo: '' } }), crearRes(), next);

  assert.equal(next.llamadas[0].estado, 400);
});

test('autenticacion JWT acepta token valido', () => {
  process.env.JWT_SECRETO = 'secreto-test';
  const token = jwt.sign({ id_usuario: 2, rol: 'supervisor' }, process.env.JWT_SECRETO);
  const req = crearReq({ headers: { authorization: `Bearer ${token}` } });
  const res = crearRes();
  let paso = false;

  autenticarJWT(req, res, () => {
    paso = true;
  });

  assert.equal(paso, true);
  assert.equal(req.usuario.rol, 'supervisor');
});

test('autorizacion por rol bloquea usuario sin permiso', () => {
  const req = crearReq({ usuario: { rol: 'tecnico' } });
  const res = crearRes();

  permitirRoles('administrador')(req, res, () => {});

  assert.equal(res.statusCode, 403);
});
