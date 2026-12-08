import type { Request, RequestHandler } from 'express';
import { AccesoDenegado, NoAutenticado } from '../errores/errores';
import { obtenerUsuarioPorToken } from '../servicios/auth.servicio';
import type { Rol } from '../tipos/dominio';

export function extraerTokenBearer(encabezado: string | undefined): string | null {
  if (!encabezado) {
    return null;
  }

  const partes = encabezado.trim().split(/\s+/);
  if (partes.length !== 2) {
    return null;
  }

  const [esquema, token] = partes;
  if (!esquema || esquema.toLowerCase() !== 'bearer' || !token) {
    return null;
  }

  return token;
}

export const requerirAutenticacion: RequestHandler = async (req, _res, next) => {
  try {
    const token = extraerTokenBearer(req.header('Authorization'));
    if (!token) {
      throw new NoAutenticado('Falta token de autenticación');
    }

    const usuario = await obtenerUsuarioPorToken(
      req.app.locals.repositorio,
      req.app.locals.sesiones,
      token,
    );

    req.usuario = usuario;
    next();
  } catch (error) {
    next(error);
  }
};

export function requerirRol(...rolesPermitidos: Rol[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.usuario) {
      next(new NoAutenticado('No autenticado'));
      return;
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      next(new AccesoDenegado('No tenés permisos para realizar esta acción'));
      return;
    }

    next();
  };
}

export function obtenerCooperativaIdSesion(req: Request): string {
  if (!req.usuario) {
    throw new NoAutenticado('No autenticado');
  }

  if (req.usuario.rol !== 'cooperativa' || !req.usuario.cooperativaId) {
    throw new AccesoDenegado('Se requiere una sesión de cooperativa válida');
  }

  return req.usuario.cooperativaId;
}

export function obtenerCompradorIdSesion(req: Request): string {
  if (!req.usuario) {
    throw new NoAutenticado('No autenticado');
  }

  if (req.usuario.rol !== 'comprador') {
    throw new AccesoDenegado('Se requiere una sesión de comprador válida');
  }

  return req.usuario.id;
}

export function verificarPropiedadCooperativa(
  req: Request,
  cooperativaIdRecurso: string,
): void {
  const cooperativaIdSesion = obtenerCooperativaIdSesion(req);
  if (cooperativaIdSesion !== cooperativaIdRecurso) {
    throw new AccesoDenegado('No tenés permisos sobre recursos de otra cooperativa');
  }
}
