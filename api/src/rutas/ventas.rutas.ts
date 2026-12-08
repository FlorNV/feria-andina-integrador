import { Router } from 'express';
import { obtenerVentasControlador } from '../controladores/ventas.controlador';
import { requerirAutenticacion, requerirRol } from '../middleware/auth';

export function ventasRutas(): Router {
  const router = Router();

  router.get(
    '/ventas',
    requerirAutenticacion,
    requerirRol('cooperativa'),
    obtenerVentasControlador,
  );

  return router;
}
