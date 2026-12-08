import { Router } from 'express';
import {
  crearProductoControlador,
  eliminarProductoControlador,
  listarCooperativasControlador,
  listarProductosDeCooperativaControlador,
  modificarProductoControlador,
} from '../controladores/productos.controlador';
import { requerirAutenticacion, requerirRol } from '../middleware/auth';

export function productosRutas(): Router {
  const router = Router();

  // Catálogo público
  router.get('/cooperativas', listarCooperativasControlador);
  router.get(
    '/cooperativas/:cooperativaId/productos',
    listarProductosDeCooperativaControlador,
  );

  // ABM protegido solo para rol cooperativa
  router.post(
    '/productos',
    requerirAutenticacion,
    requerirRol('cooperativa'),
    crearProductoControlador,
  );
  router.put(
    '/productos/:id',
    requerirAutenticacion,
    requerirRol('cooperativa'),
    modificarProductoControlador,
  );
  router.delete(
    '/productos/:id',
    requerirAutenticacion,
    requerirRol('cooperativa'),
    eliminarProductoControlador,
  );

  return router;
}
