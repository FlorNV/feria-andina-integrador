import { randomUUID } from 'node:crypto';
import { AccesoDenegado, NoEncontrado } from '../errores/errores';
import type { RepositorioDatos } from '../repositorios/repositorio';
import type { Cooperativa, Producto } from '../tipos/dominio';
import type { ProductoDatosEntrada } from '../validaciones/productos.validacion';

export async function listarCooperativas(
  repositorio: RepositorioDatos,
): Promise<Cooperativa[]> {
  return repositorio.transaccion((datos) =>
    datos.cooperativas.map((cooperativa) => ({ ...cooperativa })),
  );
}

export async function listarProductosDeCooperativa(
  repositorio: RepositorioDatos,
  cooperativaId: string,
): Promise<Producto[]> {
  return repositorio.transaccion((datos) => {
    const existeCooperativa = datos.cooperativas.some((c) => c.id === cooperativaId);
    if (!existeCooperativa) {
      throw new NoEncontrado('Cooperativa no encontrada');
    }

    return datos.productos
      .filter((p) => p.cooperativaId === cooperativaId && p.activo)
      .map((p) => ({ ...p }));
  });
}

export async function crearProducto(
  repositorio: RepositorioDatos,
  cooperativaIdSesion: string,
  entrada: ProductoDatosEntrada,
): Promise<Producto> {
  return repositorio.transaccion((datos) => {
    const existeCooperativa = datos.cooperativas.some((c) => c.id === cooperativaIdSesion);
    if (!existeCooperativa) {
      throw new AccesoDenegado('La cooperativa de la sesión no es válida');
    }

    const ahora = new Date().toISOString();
    const nuevo: Producto = {
      id: `prod-${randomUUID()}`,
      cooperativaId: cooperativaIdSesion,
      nombre: entrada.nombre,
      ...(entrada.descripcion !== undefined ? { descripcion: entrada.descripcion } : {}),
      precio: entrada.precio,
      stock: entrada.stock,
      activo: true,
      creadoEn: ahora,
      actualizadoEn: ahora,
    };

    datos.productos.push(nuevo);
    return { ...nuevo };
  });
}

export async function modificarProducto(
  repositorio: RepositorioDatos,
  cooperativaIdSesion: string,
  productoId: string,
  entrada: ProductoDatosEntrada,
): Promise<Producto> {
  return repositorio.transaccion((datos) => {
    const producto = datos.productos.find((p) => p.id === productoId);
    if (!producto) {
      throw new NoEncontrado('Producto no encontrado');
    }

    if (producto.cooperativaId !== cooperativaIdSesion) {
      throw new AccesoDenegado('No tenés permisos sobre productos de otra cooperativa');
    }

    if (!producto.activo) {
      throw new NoEncontrado('Producto no encontrado');
    }

    producto.nombre = entrada.nombre;
    if (entrada.descripcion !== undefined) {
      producto.descripcion = entrada.descripcion;
    } else {
      delete producto.descripcion;
    }
    producto.precio = entrada.precio;
    producto.stock = entrada.stock;
    producto.actualizadoEn = new Date().toISOString();

    return { ...producto };
  });
}

export async function eliminarProducto(
  repositorio: RepositorioDatos,
  cooperativaIdSesion: string,
  productoId: string,
): Promise<void> {
  await repositorio.transaccion((datos) => {
    const indice = datos.productos.findIndex((p) => p.id === productoId);
    if (indice === -1) {
      throw new NoEncontrado('Producto no encontrado');
    }

    const producto = datos.productos[indice];
    if (!producto) {
      throw new NoEncontrado('Producto no encontrado');
    }

    if (producto.cooperativaId !== cooperativaIdSesion) {
      throw new AccesoDenegado('No tenés permisos sobre productos de otra cooperativa');
    }

    const participaEnPedidos = datos.pedidos.some((pedido) =>
      pedido.items.some((item) => item.productoId === productoId),
    );

    if (participaEnPedidos) {
      producto.activo = false;
      producto.actualizadoEn = new Date().toISOString();
    } else {
      datos.productos.splice(indice, 1);
    }
  });
}
