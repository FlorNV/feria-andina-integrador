import type { RequestHandler } from 'express';
import { obtenerCompradorIdSesion } from '../middleware/auth';
import { crearPedido } from '../servicios/pedidos.servicio';
import { validarPedidoEntrada } from '../validaciones/pedidos.validacion';

export const crearPedidoControlador: RequestHandler = async (req, res, next) => {
  try {
    const compradorIdSesion = obtenerCompradorIdSesion(req);
    const entrada = validarPedidoEntrada(req.body);
    const pedidoCreado = await crearPedido(
      req.app.locals.repositorio,
      compradorIdSesion,
      entrada,
    );
    res.status(201).json(pedidoCreado);
  } catch (error) {
    next(error);
  }
};
