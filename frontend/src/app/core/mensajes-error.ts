import { HttpErrorResponse } from '@angular/common/http';

// Convierte errores HTTP frecuentes en mensajes claros para el usuario.
export function obtenerMensajeError(error: unknown, mensajeBase = 'No se pudo completar la accion') {
  if (!(error instanceof HttpErrorResponse)) return mensajeBase;

  if (error.status === 403) return error.error?.mensaje || 'No tienes permisos para realizar esta accion';
  if (error.status === 429) return error.error?.mensaje || 'Demasiados intentos. Intenta de nuevo mas tarde';
  if (error.status === 401) return error.error?.mensaje || 'Tu sesion no es valida. Inicia sesion nuevamente';

  return error.error?.mensaje || mensajeBase;
}
