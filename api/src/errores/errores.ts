export type CodigoHttp = 400 | 401 | 403 | 404 | 409;

export class ErrorHttp extends Error {
  constructor(
    public readonly codigo: CodigoHttp,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = new.target.name;
  }
}

export class ErrorValidacion extends ErrorHttp {
  constructor(mensaje = 'Datos inválidos') {
    super(400, mensaje);
  }
}

export class NoAutenticado extends ErrorHttp {
  constructor(mensaje = 'No autenticado') {
    super(401, mensaje);
  }
}

export class AccesoDenegado extends ErrorHttp {
  constructor(mensaje = 'Acceso denegado') {
    super(403, mensaje);
  }
}

export class NoEncontrado extends ErrorHttp {
  constructor(mensaje = 'Recurso no encontrado') {
    super(404, mensaje);
  }
}

export class Conflicto extends ErrorHttp {
  constructor(mensaje = 'Conflicto') {
    super(409, mensaje);
  }
}
