const estadosEquipo = ['Disponible', 'En mantenimiento', 'Reparado', 'Fuera de servicio'];

// State simple para mantener estados de equipo consistentes.
export function validarEstadoEquipo(estado) {
  if (!estadosEquipo.includes(estado)) {
    throw Object.assign(new Error('Estado de equipo no permitido'), { estado: 400 });
  }
}

