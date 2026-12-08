import type { ErrorRequestHandler } from 'express';
import { ErrorHttp } from '../errores/errores';

export const manejadorErrores: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next,
) => {
  if (error instanceof ErrorHttp) {
    res.status(error.codigo).json({ error: error.message });
    return;
  }

  if (error instanceof SyntaxError) {
    res.status(400).json({ error: 'JSON inválido' });
    return;
  }

  res.status(500).json({ error: 'Error interno del servidor' });
};
