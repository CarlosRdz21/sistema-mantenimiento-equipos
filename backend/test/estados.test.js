import test from 'node:test';
import assert from 'node:assert/strict';
import {
  transicionesMantenimiento,
  validarEstadoMantenimiento,
  validarTransicionMantenimiento
} from '../src/services/estados/EstadoMantenimiento.js';
import { MantenimientoFactory } from '../src/services/fabricas/MantenimientoFactory.js';

test('define transiciones validas del ciclo de mantenimiento', () => {
  assert.deepEqual(transicionesMantenimiento.Pendiente, ['Asignado', 'Cancelado']);
  assert.deepEqual(transicionesMantenimiento.Asignado, ['En proceso', 'Cancelado']);
  assert.deepEqual(transicionesMantenimiento.Finalizado, ['Cerrado', 'Pendiente']);
});

test('acepta transiciones validas y rechaza invalidas', () => {
  assert.doesNotThrow(() => validarTransicionMantenimiento('Asignado', 'En proceso'));
  assert.doesNotThrow(() => validarTransicionMantenimiento('Finalizado', 'Pendiente'));
  assert.throws(() => validarTransicionMantenimiento('Pendiente', 'Finalizado'), /No se puede cambiar/);
});

test('rechaza estados de mantenimiento desconocidos', () => {
  assert.throws(() => validarEstadoMantenimiento('Reabierto'), /no permitido/i);
});

test('factory crea Pendiente sin tecnico y Asignado con tecnico', () => {
  const base = { id_equipo: 1, fecha_programada: '2026-08-02 10:00:00' };
  assert.equal(MantenimientoFactory.crear('preventivo', base).estado, 'Pendiente');
  assert.equal(MantenimientoFactory.crear('correctivo', { ...base, id_tecnico: 3 }).estado, 'Asignado');
});

test('factory no permite crear mantenimiento en estado avanzado', () => {
  assert.throws(
    () => MantenimientoFactory.crear('preventivo', { id_equipo: 1, fecha_programada: 'x', estado: 'Finalizado' }),
    /solo puede crearse/
  );
});
