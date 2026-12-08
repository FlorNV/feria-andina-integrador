import { Router } from 'express';
import {
  cambiarEstadoPedidoControlador,
  crearPedidoControlador,
  listarPedidosControlador,
} from '../controladores/pedidos.controlador';
import { requerirAutenticacion, requerirRol } from '../middleware/auth';

export function pedidosRutas(): Router {
  const router = Router();

  router.get('/pedidos', requerirAutenticacion, listarPedidosControlador);

  router.post(
    '/pedidos',
    requerirAutenticacion,
    requerirRol('comprador'),
    crearPedidoControlador,
  );

  router.patch(
    '/pedidos/:id/estado',
    requerirAutenticacion,
    requerirRol('cooperativa'),
    cambiarEstadoPedidoControlador,
  );

  return router;
}
