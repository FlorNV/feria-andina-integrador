import { randomUUID } from 'node:crypto';
import {
  AccesoDenegado,
  Conflicto,
  ErrorValidacion,
  NoEncontrado,
} from '../errores/errores';
import type { RepositorioDatos } from '../repositorios/repositorio';
import type {
  EstadoDatos,
  EstadoPedido,
  ItemPedido,
  Pedido,
  Producto,
  UsuarioPublico,
} from '../tipos/dominio';
import type {
  ItemPedidoEntrada,
  PedidoDatosEntrada,
} from '../validaciones/pedidos.validacion';

const TRANSICIONES_VALIDAS: Record<EstadoPedido, EstadoPedido | null> = {
  recibido: 'preparado',
  preparado: 'entregado',
  entregado: null,
};

interface ItemConsolidado {
  producto: Producto;
  cantidad: number;
}

function acumularCantidadesPorProducto(items: ItemPedidoEntrada[]): ItemPedidoEntrada[] {
  const cantidadesPorProducto = new Map<string, number>();

  for (const item of items) {
    const acumulado = cantidadesPorProducto.get(item.productoId) ?? 0;
    cantidadesPorProducto.set(item.productoId, acumulado + item.cantidad);
  }

  return Array.from(cantidadesPorProducto.entries(), ([productoId, cantidad]) => ({
    productoId,
    cantidad,
  }));
}

function redondearMoneda(valor: number): number {
  return Math.round(valor * 100) / 100;
}

function validarItemsYCooperativa(
  datos: EstadoDatos,
  entrada: PedidoDatosEntrada,
): ItemConsolidado[] {
  const existeCooperativa = datos.cooperativas.some(
    (cooperativa) => cooperativa.id === entrada.cooperativaId,
  );
  if (!existeCooperativa) {
    throw new NoEncontrado('Cooperativa no encontrada');
  }

  const itemsAcumulados = acumularCantidadesPorProducto(entrada.items);
  const itemsValidados: ItemConsolidado[] = [];

  for (const item of itemsAcumulados) {
    const producto = datos.productos.find((p) => p.id === item.productoId);
    if (!producto || !producto.activo) {
      throw new NoEncontrado('Producto no encontrado');
    }

    if (producto.cooperativaId !== entrada.cooperativaId) {
      throw new ErrorValidacion(
        'Todos los productos del pedido deben pertenecer a la cooperativa indicada',
      );
    }

    itemsValidados.push({ producto, cantidad: item.cantidad });
  }

  return itemsValidados;
}

function verificarStockSuficiente(items: readonly ItemConsolidado[]): void {
  for (const { producto, cantidad } of items) {
    if (producto.stock < cantidad) {
      throw new Conflicto(
        `Stock insuficiente para "${producto.nombre}" (disponible: ${producto.stock}, solicitado: ${cantidad})`,
      );
    }
  }
}

function verificarTransicionEstado(
  estadoActual: EstadoPedido,
  nuevoEstado: EstadoPedido,
): void {
  if (TRANSICIONES_VALIDAS[estadoActual] !== nuevoEstado) {
    throw new Conflicto(
      `Transición de estado inválida: "${estadoActual}" → "${nuevoEstado}"`,
    );
  }
}

/**
 * Crea y confirma un pedido verificando existencia, estado activo, pertenencia
 * a la cooperativa y stock suficiente de todos los ítems antes de descontar.
 */
export async function crearPedido(
  repositorio: RepositorioDatos,
  compradorIdSesion: string,
  entrada: PedidoDatosEntrada,
): Promise<Pedido> {
  return repositorio.transaccion((datos) => {
    const itemsValidados = validarItemsYCooperativa(datos, entrada);
    verificarStockSuficiente(itemsValidados);

    const ahora = new Date().toISOString();
    const itemsPedido: ItemPedido[] = itemsValidados.map(({ producto, cantidad }) => {
      producto.stock -= cantidad;
      producto.actualizadoEn = ahora;

      return {
        productoId: producto.id,
        nombre: producto.nombre,
        cantidad,
        precioUnitario: producto.precio,
        subtotal: redondearMoneda(producto.precio * cantidad),
      };
    });

    const total = redondearMoneda(
      itemsPedido.reduce((acumulado, item) => acumulado + item.subtotal, 0),
    );

    const nuevoPedido: Pedido = {
      id: `ped-${randomUUID()}`,
      cooperativaId: entrada.cooperativaId,
      compradorId: compradorIdSesion,
      items: itemsPedido,
      total,
      estado: 'recibido',
      historialEstados: [{ estado: 'recibido', fecha: ahora }],
      creadoEn: ahora,
      actualizadoEn: ahora,
    };

    datos.pedidos.push(nuevoPedido);
    return structuredClone(nuevoPedido);
  });
}

/**
 * Lista los pedidos visibles según el rol autenticado: solo los propios de la
 * cooperativa o del comprador en sesión.
 */
export async function listarPedidosPorUsuario(
  repositorio: RepositorioDatos,
  usuario: UsuarioPublico,
): Promise<Pedido[]> {
  return repositorio.transaccion((datos) => {
    if (usuario.rol === 'cooperativa') {
      if (!usuario.cooperativaId) {
        throw new AccesoDenegado('Se requiere una sesión de cooperativa válida');
      }

      return datos.pedidos
        .filter((pedido) => pedido.cooperativaId === usuario.cooperativaId)
        .map((pedido) => structuredClone(pedido));
    }

    return datos.pedidos
      .filter((pedido) => pedido.compradorId === usuario.id)
      .map((pedido) => structuredClone(pedido));
  });
}

/**
 * Cambia el estado de un pedido propio de la cooperativa respetando estrictamente
 * la secuencia recibido -> preparado -> entregado y registrando historialEstados.
 */
export async function cambiarEstadoPedido(
  repositorio: RepositorioDatos,
  cooperativaIdSesion: string,
  pedidoId: string,
  nuevoEstado: EstadoPedido,
): Promise<Pedido> {
  return repositorio.transaccion((datos) => {
    const pedido = datos.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) {
      throw new NoEncontrado('Pedido no encontrado');
    }

    if (pedido.cooperativaId !== cooperativaIdSesion) {
      throw new AccesoDenegado('No tenés permisos sobre pedidos de otra cooperativa');
    }

    verificarTransicionEstado(pedido.estado, nuevoEstado);

    const ahora = new Date().toISOString();
    pedido.estado = nuevoEstado;
    pedido.actualizadoEn = ahora;
    pedido.historialEstados.push({ estado: nuevoEstado, fecha: ahora });

    return structuredClone(pedido);
  });
}
