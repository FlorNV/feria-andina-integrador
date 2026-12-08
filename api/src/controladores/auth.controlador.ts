import type { RequestHandler } from 'express';
import { NoAutenticado } from '../errores/errores';
import { iniciarSesion } from '../servicios/auth.servicio';
import { validarLoginInput } from '../validaciones/auth.validacion';

export const loginControlador: RequestHandler = async (req, res, next) => {
  try {
    const credenciales = validarLoginInput(req.body);
    const resultado = await iniciarSesion(
      req.app.locals.repositorio,
      req.app.locals.sesiones,
      credenciales,
    );
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

export const meControlador: RequestHandler = (req, res, next) => {
  if (!req.usuario) {
    next(new NoAutenticado('No autenticado'));
    return;
  }

  res.status(200).json(req.usuario);
};
