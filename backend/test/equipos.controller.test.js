import test from 'node:test';
import assert from 'node:assert/strict';
import { crearEquiposController } from '../src/controllers/equipos.controller.js';
import { crearNext, crearReq, crearRes } from './helpers.js';

test('CRUD de equipos: crear, consultar, editar, cambiar estado y eliminar', async () => {
  const llamadas = [];
  const controller = crearEquiposController({
    listar: async () => [{ id_equipo: 1, nombre: 'Laptop' }],
    crear: async (datos) => ({ id_equipo: 2, ...datos }),
    actualizar: async (id, datos) => ({ id_equipo: Number(id), ...datos }),
    actualizarEstado: async (id, estado) => llamadas.push(['estado', id, estado]),
    eliminarSeguro: async (id) => llamadas.push(['eliminar', id])
  });

  const listarRes = crearRes();
  await controller.obtenerEquipos(crearReq(), listarRes, crearNext());
  assert.equal(listarRes.body.length, 1);

  const resCrear = crearRes();
  await controller.registrarEquipo(
    crearReq({ body: { codigo_inventario: 'EQ-1', nombre: 'PC', estado: 'Disponible' } }),
    resCrear,
    crearNext()
  );
  assert.equal(resCrear.statusCode, 201);
  assert.equal(resCrear.body.id_equipo, 2);

  const editarRes = crearRes();
  await controller.editarEquipo(
    crearReq({ params: { id: '2' }, body: { codigo_inventario: 'EQ-2', nombre: 'PC', estado: 'Reparado' } }),
    editarRes,
    crearNext()
  );
  assert.equal(editarRes.body.estado, 'Reparado');

  const estadoRes = crearRes();
  await controller.cambiarEstadoEquipo(
    crearReq({ params: { id: '2' }, body: { estado: 'Fuera de servicio' } }),
    estadoRes,
    crearNext()
  );
  assert.equal(estadoRes.body.estado, 'Fuera de servicio');

  const eliminarRes = crearRes();
  await controller.eliminarEquipo(crearReq({ params: { id: '2' } }), eliminarRes, crearNext());
  assert.equal(eliminarRes.statusCode, 204);
  assert.deepEqual(llamadas, [
    ['estado', '2', 'Fuera de servicio'],
    ['eliminar', '2']
  ]);
});

test('CRUD de equipos reporta errores de validacion', async () => {
  const controller = crearEquiposController();
  const next = crearNext();

  await controller.registrarEquipo(crearReq({ body: { nombre: '' } }), crearRes(), next);

  assert.equal(next.llamadas[0].estado, 400);
});
