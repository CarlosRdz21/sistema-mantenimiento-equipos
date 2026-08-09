// Punto central para cambiar la URL del backend por ambiente.
const hostBackend = globalThis.location?.hostname || 'localhost';
const puertoFrontend = globalThis.location?.port || '';

export const environment = {
  apiUrl: puertoFrontend === '4200' ? `http://${hostBackend}:3000/api` : '/api'
};
