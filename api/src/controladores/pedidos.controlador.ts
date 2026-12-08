import type { RequestHandler } from 'express';
import { NoAutenticado } from '../errores/errores';
import {
  obtenerCompradorIdSesion,
  obtenerCooperativaIdSesion,
} from '../middleware/auth';
import {
  cambiarEstadoPedido,
  crearPedido,
  listarPedidosPorUsuario,
} from '../servicios/pedidos.servicio';
import {
  validarCambioEstadoEntrada,
  validarPedidoEntrada,
} from '../validaciones/pedidos.validacion';

export const listarPedidosControlador: RequestHandler = async (req, res, next) => {
  try {
    if (!req.usuario) {
      throw new NoAutenticado('No autenticado');
    }

    const pedidos = await listarPedidosPorUsuario(
      req.app.locals.repositorio,
      req.usuario,
    );
    res.status(200).json(pedidos);
  } catch (error) {
    next(error);
  }
};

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

export const cambiarEstadoPedidoControlador: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const cooperativaIdSesion = obtenerCooperativaIdSesion(req);
    const pedidoId = req.params.id ?? '';
    const nuevoEstado = validarCambioEstadoEntrada(req.body);
    const pedidoActualizado = await cambiarEstadoPedido(
      req.app.locals.repositorio,
      cooperativaIdSesion,
      pedidoId,
      nuevoEstado,
    );
    res.status(200).json(pedidoActualizado);
  } catch (error) {
    next(error);
  }
};
