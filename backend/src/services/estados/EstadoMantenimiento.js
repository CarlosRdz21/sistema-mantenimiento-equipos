export const estadosMantenimiento = ['Pendiente', 'Asignado', 'En proceso', 'Finalizado', 'Cerrado', 'Cancelado'];

export const transicionesMantenimiento = {
  Pendiente: ['Asignado', 'Cancelado'],
  Asignado: ['En proceso', 'Cancelado'],
  'En proceso': ['Finalizado', 'Cancelado'],
  Finalizado: ['Cerrado', 'Pendiente'],
  Cerrado: [],
  Cancelado: []
};

export function validarEstadoMantenimiento(estado) {
  if (!estadosMantenimiento.includes(estado)) {
    throw Object.assign(new Error('Estado de mantenimiento no permitido'), { estado: 400 });
  }
}

// Valida que el flujo del mantenimiento avance por estados permitidos.
export function validarTransicionMantenimiento(estadoActual, estadoNuevo) {
  validarEstadoMantenimiento(estadoNuevo);

  if (!transicionesMantenimiento[estadoActual]?.includes(estadoNuevo)) {
    throw Object.assign(new Error(`No se puede cambiar de ${estadoActual} a ${estadoNuevo}`), { estado: 400 });
  }
}
