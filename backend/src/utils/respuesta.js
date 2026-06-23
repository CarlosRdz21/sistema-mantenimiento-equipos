// Ayuda a convertir errores de validacion en respuestas consistentes.
export function errorValidacion(mensaje) {
  const error = new Error(mensaje);
  error.estado = 400;
  return error;
}

