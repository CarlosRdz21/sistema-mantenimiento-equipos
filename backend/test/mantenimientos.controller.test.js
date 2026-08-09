import test from 'node:test';
import assert from 'node:assert/strict';
import { crearMantenimientosController } from '../src/controllers/mantenimientos.controller.js';
import { crearNext, crearReq, crearRes } from './helpers.js';

test('tecnico consulta unicamente mantenimientos asignados', async () => {
  let filtrosRecibidos;
  const controller = crearMantenimientosController({
    obtenerTecnicoCorreo: async () => ({ id_tecnico: 7 }),
    listar: async (filtros) => {
      filtrosRecibidos = filtros;
      return [{ id_mantenimiento: 1, id_tecnico: 7 }];
    }
  });

  const res = crearRes();
  await controller.obtenerMantenimientos(
    crearReq({ usuario: { rol: 'tecnico', correo: 'tec@test.com' }, query: {} }),
    res,
    crearNext()
  );

  assert.equal(filtrosRecibidos.id_tecnico, 7);
  assert.equal(res.body[0].id_tecnico, 7);
});

test('supervisor consulta mantenimientos sin filtro de tecnico', async () => {
  let filtrosRecibidos;
  const controller = crearMantenimientosController({
    listar: async (filtros) => {
      filtrosRecibidos = filtros;
      return [];
    }
  });

  await controller.obtenerMantenimientos(
    crearReq({ usuario: { rol: 'supervisor', correo: 'sup@test.com' }, query: { estado: 'Asignado' } }),
    crearRes(),
    crearNext()
  );

  assert.equal(filtrosRecibidos.id_tecnico, undefined);
  assert.equal(filtrosRecibidos.estado, 'Asignado');
});

test('historial de mantenimiento bloquea tecnico no asignado', async () => {
  const controller = crearMantenimientosController({
    obtenerTecnicoCorreo: async () => ({ id_tecnico: 5 }),
    obtenerMantenimiento: async () => ({ id_mantenimiento: 9, id_tecnico: 8 })
  });
  const next = crearNext();

  await controller.obtenerHistorial(
    crearReq({ usuario: { rol: 'tecnico', correo: 'tec@test.com' }, params: { id: '9' } }),
    crearRes(),
    next
  );

  assert.equal(next.llamadas[0].estado, 403);
});

test('historial de mantenimiento asignado se devuelve correctamente', async () => {
  const controller = crearMantenimientosController({
    obtenerTecnicoCorreo: async () => ({ id_tecnico: 5 }),
    obtenerMantenimiento: async () => ({ id_mantenimiento: 9, id_tecnico: 5 }),
    historial: async () => [{ estado_nuevo: 'En proceso' }]
  });
  const res = crearRes();

  await controller.obtenerHistorial(
    crearReq({ usuario: { rol: 'tecnico', correo: 'tec@test.com' }, params: { id: '9' } }),
    res,
    crearNext()
  );

  assert.equal(res.body[0].estado_nuevo, 'En proceso');
});

test('crear mantenimiento con tecnico dispara notificacion simulada', async () => {
  const notificaciones = [];
  const controller = crearMantenimientosController({
    crear: async (datos) => ({ id_mantenimiento: 10, ...datos }),
    obtenerTecnicoId: async () => ({ id_tecnico: 3, correo: 'tec@test.com' }),
    obtenerUsuarioCorreo: async () => ({ id_usuario: 99 }),
    observador: {
      notificarCambioMantenimiento: async (datos) => {
        notificaciones.push(datos);
        return { estado: 'enviada', modo_prueba: true };
      }
    }
  });
  const res = crearRes();

  await controller.registrarMantenimiento(
    crearReq({
      usuario: { id_usuario: 1, correo: 'admin@test.com' },
      body: { id_equipo: 1, id_tecnico: 3, tipo: 'preventivo', fecha_programada: '2026-08-02', descripcion: 'Revision' }
    }),
    res,
    crearNext()
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.estado, 'Asignado');
  assert.equal(notificaciones[0].destinatario, 'tec@test.com');
});

test('cambio de estado registra respuesta y notificacion controlada', async () => {
  const controller = crearMantenimientosController({
    obtenerTecnicoCorreo: async () => ({ id_tecnico: 5 }),
    obtenerMantenimiento: async () => ({ id_mantenimiento: 10, id_tecnico: 5 }),
    cambiarEstado: async () => ({
      id_mantenimiento: 10,
      estado_anterior: 'Asignado',
      estado: 'En proceso',
      correo_tecnico: 'tec@test.com'
    }),
    obtenerUsuarioCorreo: async () => ({ id_usuario: 99 }),
    observador: {
      notificarCambioMantenimiento: async () => ({ estado: 'enviada' })
    }
  });
  const res = crearRes();

  await controller.actualizarEstadoMantenimiento(
    crearReq({
      usuario: { rol: 'supervisor', id_usuario: 2, correo: 'sup@test.com' },
      params: { id: '10' },
      body: { estado_nuevo: 'En proceso' }
    }),
    res,
    crearNext()
  );

  assert.equal(res.body.estado, 'En proceso');
  assert.equal(res.body.notificacion.estado, 'enviada');
});

test('tecnico no puede cerrar mantenimiento finalizado', async () => {
  let cambioEjecutado = false;
  const controller = crearMantenimientosController({
    obtenerTecnicoCorreo: async () => ({ id_tecnico: 5 }),
    obtenerMantenimiento: async () => ({ id_mantenimiento: 10, id_tecnico: 5 }),
    cambiarEstado: async () => {
      cambioEjecutado = true;
      return {};
    }
  });
  const next = crearNext();

  await controller.actualizarEstadoMantenimiento(
    crearReq({
      usuario: { rol: 'tecnico', id_usuario: 4, correo: 'tec@test.com' },
      params: { id: '10' },
      body: { estado_nuevo: 'Cerrado' }
    }),
    crearRes(),
    next
  );

  assert.equal(cambioEjecutado, false);
  assert.equal(next.llamadas[0].estado, 403);
});

test('finalizar mantenimiento notifica a supervisores y no al tecnico', async () => {
  const notificaciones = [];
  const controller = crearMantenimientosController({
    obtenerTecnicoCorreo: async () => ({ id_tecnico: 5 }),
    obtenerMantenimiento: async () => ({ id_mantenimiento: 10, id_tecnico: 5 }),
    cambiarEstado: async () => ({
      id_mantenimiento: 10,
      estado_anterior: 'En proceso',
      estado: 'Finalizado',
      equipo: 'Laptop',
      codigo_inventario: 'GER-01',
      correo_tecnico: 'tec@test.com'
    }),
    listarUsuariosRol: async (rol) => [{ id_usuario: 3, correo: `${rol}@test.com`, rol }],
    observador: {
      notificarCambioMantenimiento: async (datos) => {
        notificaciones.push(datos);
        return { estado: 'enviada' };
      }
    }
  });
  const res = crearRes();

  await controller.actualizarEstadoMantenimiento(
    crearReq({
      usuario: { rol: 'tecnico', id_usuario: 4, correo: 'tec@test.com' },
      params: { id: '10' },
      body: { estado_nuevo: 'Finalizado' }
    }),
    res,
    crearNext()
  );

  assert.equal(res.body.estado, 'Finalizado');
  assert.equal(notificaciones.length, 1);
  assert.equal(notificaciones[0].destinatario, 'supervisor@test.com');
  assert.equal(notificaciones[0].id_destinatario, 3);
  assert.match(notificaciones[0].mensaje, /pendiente por cerrar/i);
});

test('rechazar cierre vuelve a Pendiente y notifica al tecnico', async () => {
  const notificaciones = [];
  const controller = crearMantenimientosController({
    obtenerMantenimiento: async () => ({ id_mantenimiento: 10, id_tecnico: 5 }),
    cambiarEstado: async () => ({
      id_mantenimiento: 10,
      estado_anterior: 'Finalizado',
      estado: 'Pendiente',
      equipo: 'Laptop',
      codigo_inventario: 'GER-01',
      correo_tecnico: 'tec@test.com'
    }),
    obtenerUsuarioCorreo: async () => ({ id_usuario: 4 }),
    observador: {
      notificarCambioMantenimiento: async (datos) => {
        notificaciones.push(datos);
        return { estado: 'enviada' };
      }
    }
  });
  const res = crearRes();

  await controller.actualizarEstadoMantenimiento(
    crearReq({
      usuario: { rol: 'supervisor', id_usuario: 2, correo: 'sup@test.com' },
      params: { id: '10' },
      body: { estado_nuevo: 'Pendiente', comentario: 'Falta validar limpieza interna' }
    }),
    res,
    crearNext()
  );

  assert.equal(res.body.estado, 'Pendiente');
  assert.equal(notificaciones.length, 1);
  assert.equal(notificaciones[0].destinatario, 'tec@test.com');
  assert.match(notificaciones[0].asunto, /rechazado/i);
  assert.match(notificaciones[0].mensaje, /Falta validar limpieza interna/);
});
