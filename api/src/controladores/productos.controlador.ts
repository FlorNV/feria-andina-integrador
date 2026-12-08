import type { RequestHandler } from 'express';
import { obtenerCooperativaIdSesion } from '../middleware/auth';
import {
  crearProducto,
  eliminarProducto,
  listarCooperativas,
  listarProductosDeCooperativa,
  modificarProducto,
} from '../servicios/productos.servicio';
import { validarProductoEntrada } from '../validaciones/productos.validacion';

export const listarCooperativasControlador: RequestHandler = async (req, res, next) => {
  try {
    const cooperativas = await listarCooperativas(req.app.locals.repositorio);
    res.status(200).json(cooperativas);
  } catch (error) {
    next(error);
  }
};

export const listarProductosDeCooperativaControlador: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const cooperativaId = req.params.cooperativaId ?? '';
    const productos = await listarProductosDeCooperativa(
      req.app.locals.repositorio,
      cooperativaId,
    );
    res.status(200).json(productos);
  } catch (error) {
    next(error);
  }
};

export const crearProductoControlador: RequestHandler = async (req, res, next) => {
  try {
    const cooperativaIdSesion = obtenerCooperativaIdSesion(req);
    const entrada = validarProductoEntrada(req.body);
    const producto = await crearProducto(
      req.app.locals.repositorio,
      cooperativaIdSesion,
      entrada,
    );
    res.status(201).json(producto);
  } catch (error) {
    next(error);
  }
};

export const modificarProductoControlador: RequestHandler = async (req, res, next) => {
  try {
    const cooperativaIdSesion = obtenerCooperativaIdSesion(req);
    const productoId = req.params.id ?? '';
    const entrada = validarProductoEntrada(req.body);
    const producto = await modificarProducto(
      req.app.locals.repositorio,
      cooperativaIdSesion,
      productoId,
      entrada,
    );
    res.status(200).json(producto);
  } catch (error) {
    next(error);
  }
};

export const eliminarProductoControlador: RequestHandler = async (req, res, next) => {
  try {
    const cooperativaIdSesion = obtenerCooperativaIdSesion(req);
    const productoId = req.params.id ?? '';
    await eliminarProducto(
      req.app.locals.repositorio,
      cooperativaIdSesion,
      productoId,
    );
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
