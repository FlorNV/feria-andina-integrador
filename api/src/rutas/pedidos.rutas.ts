import { Router } from 'express';
import { crearPedidoControlador } from '../controladores/pedidos.controlador';
import { requerirAutenticacion, requerirRol } from '../middleware/auth';

export function pedidosRutas(): Router {
  const router = Router();

  router.post(
    '/pedidos',
    requerirAutenticacion,
    requerirRol('comprador'),
    crearPedidoControlador,
  );

  return router;
}
