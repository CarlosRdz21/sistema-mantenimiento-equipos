export function crearReq({ body = {}, params = {}, query = {}, usuario = null, headers = {}, ip = '127.0.0.1' } = {}) {
  return {
    body,
    params,
    query,
    usuario,
    headers,
    ip,
    socket: { remoteAddress: ip }
  };
}

export function crearRes() {
  return {
    statusCode: 200,
    body: undefined,
    headers: {},
    status(codigo) {
      this.statusCode = codigo;
      return this;
    },
    json(datos) {
      this.body = datos;
      return this;
    },
    send(datos) {
      this.body = datos;
      return this;
    },
    set(nombre, valor) {
      this.headers[nombre] = valor;
      return this;
    }
  };
}

export function crearNext() {
  const llamadas = [];
  const next = (error) => llamadas.push(error);
  next.llamadas = llamadas;
  return next;
}
