import { ErrorValidacion } from '../errores/errores';

export interface LoginInput {
  email: string;
  password: string;
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarLoginInput(body: unknown): LoginInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ErrorValidacion('El cuerpo de la petición debe ser un objeto JSON');
  }

  const { email, password } = body as Record<string, unknown>;

  if (typeof email !== 'string' || !REGEX_EMAIL.test(email.trim())) {
    throw new ErrorValidacion('El campo email es obligatorio y debe tener un formato válido');
  }

  if (typeof password !== 'string' || password.length === 0) {
    throw new ErrorValidacion('El campo password es obligatorio');
  }

  return {
    email: email.trim().toLowerCase(),
    password,
  };
}
