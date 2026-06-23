const transiciones = {
  Pendiente: ['En proceso'],
  'En proceso': ['Finalizado'],
  Finalizado: ['Cerrado'],
  Cerrado: []
};

// State: valida que el flujo del mantenimiento avance por estados permitidos.
export function validarTransicionMantenimiento(estadoActual, estadoNuevo) {
  if (!transiciones[estadoActual]?.includes(estadoNuevo)) {
    throw Object.assign(new Error(`No se puede cambiar de ${estadoActual} a ${estadoNuevo}`), { estado: 400 });
  }
}

