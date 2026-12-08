import { ErrorValidacion } from '../errores/errores';
import type { EstadoPedido } from '../tipos/dominio';

export interface ItemPedidoEntrada {
  productoId: string;
  cantidad: number;
}

export interface PedidoDatosEntrada {
  cooperativaId: string;
  items: ItemPedidoEntrada[];
}

const ESTADOS_PEDIDO: readonly EstadoPedido[] = ['recibido', 'preparado', 'entregado'];

function esEstadoPedido(valor: string): valor is EstadoPedido {
  return (ESTADOS_PEDIDO as readonly string[]).includes(valor);
}

export function validarCambioEstadoEntrada(body: unknown): EstadoPedido {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ErrorValidacion('El cuerpo de la petición debe ser un objeto JSON');
  }

  const { estado } = body as Record<string, unknown>;
  if (typeof estado !== 'string') {
    throw new ErrorValidacion('El campo estado es obligatorio');
  }

  const estadoLimpio = estado.trim();
  if (!esEstadoPedido(estadoLimpio)) {
    throw new ErrorValidacion(
      'El campo estado debe ser uno de: recibido, preparado, entregado',
    );
  }

  return estadoLimpio;
}

export function validarPedidoEntrada(body: unknown): PedidoDatosEntrada {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ErrorValidacion('El cuerpo de la petición debe ser un objeto JSON');
  }

  const { cooperativaId, items } = body as Record<string, unknown>;

  if (typeof cooperativaId !== 'string' || cooperativaId.trim().length === 0) {
    throw new ErrorValidacion('El campo cooperativaId es obligatorio');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new ErrorValidacion('El pedido debe incluir al menos un ítem');
  }

  const itemsValidados: ItemPedidoEntrada[] = items.map((item) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new ErrorValidacion('Cada ítem del pedido debe ser un objeto válido');
    }

    const { productoId, cantidad } = item as Record<string, unknown>;

    if (typeof productoId !== 'string' || productoId.trim().length === 0) {
      throw new ErrorValidacion('Cada ítem debe incluir un productoId válido');
    }

    if (typeof cantidad !== 'number' || !Number.isInteger(cantidad) || cantidad < 1) {
      throw new ErrorValidacion('La cantidad de cada ítem debe ser un entero mayor a 0');
    }

    return {
      productoId: productoId.trim(),
      cantidad,
    };
  });

  return {
    cooperativaId: cooperativaId.trim(),
    items: itemsValidados,
  };
}
