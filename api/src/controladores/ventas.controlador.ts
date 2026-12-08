import type { RequestHandler } from 'express';
import { obtenerCooperativaIdSesion } from '../middleware/auth';
import { obtenerVentas } from '../servicios/ventas.servicio';
import { validarFiltroVentas } from '../validaciones/ventas.validacion';

export const obtenerVentasControlador: RequestHandler = async (req, res, next) => {
  try {
    const cooperativaIdSesion = obtenerCooperativaIdSesion(req);
    const filtro = validarFiltroVentas(req.query as Record<string, unknown>);
    const ventas = await obtenerVentas(
      req.app.locals.repositorio,
      cooperativaIdSesion,
      filtro,
    );
    res.status(200).json(ventas);
  } catch (error) {
    next(error);
  }
};
