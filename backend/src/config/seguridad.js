// Configuracion centralizada de seguridad para evitar valores inseguros por defecto.
export function obtenerJwtSecreto() {
  const secreto = process.env.JWT_SECRETO;

  if (!secreto) {
    throw Object.assign(new Error('JWT_SECRETO es obligatorio en backend/.env'), { estado: 500 });
  }

  return secreto;
}

// Valida variables criticas al arrancar el servidor.
export function validarVariablesSeguridad() {
  obtenerJwtSecreto();
}
