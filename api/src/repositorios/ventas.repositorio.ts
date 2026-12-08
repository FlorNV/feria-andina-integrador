import type {
  EstadoDatos,
  Pedido,
  VentaMes,
  VentaProducto,
  VentasResponse,
} from '../tipos/dominio';
import type { FiltroVentas } from '../validaciones/ventas.validacion';

function redondearMoneda(valor: number): number {
  return Math.round(valor * 100) / 100;
}

function obtenerFechaEntregaIso(pedido: Pedido): string | null {
  let fechaEntrega: string | undefined;

  for (const cambio of pedido.historialEstados) {
    if (cambio.estado === 'entregado') {
      fechaEntrega = cambio.fecha;
    }
  }

  const fechaCruda = fechaEntrega ?? pedido.actualizadoEn;
  const marcaTiempo = Date.parse(fechaCruda);
  if (Number.isNaN(marcaTiempo)) {
    return null;
  }

  return new Date(marcaTiempo).toISOString();
}

/**
 * Agrega las ventas de pedidos entregados de una cooperativa agrupando por
 * producto (incluyendo bajas lógicas presentes en el historial de pedidos) y
 * por mes (YYYY-MM) según la fecha del cambio a estado "entregado".
 */
export function agregarVentasCooperativa(
  datos: EstadoDatos,
  cooperativaId: string,
  filtro: FiltroVentas = {},
): VentasResponse {
  const porProductoMap = new Map<string, VentaProducto>();
  const porMesMap = new Map<string, VentaMes>();

  for (const pedido of datos.pedidos) {
    if (pedido.cooperativaId !== cooperativaId || pedido.estado !== 'entregado') {
      continue;
    }

    const fechaEntregaIso = obtenerFechaEntregaIso(pedido);
    if (!fechaEntregaIso) {
      continue;
    }

    const fechaDia = fechaEntregaIso.slice(0, 10);
    if (filtro.desde !== undefined && fechaDia < filtro.desde) {
      continue;
    }
    if (filtro.hasta !== undefined && fechaDia > filtro.hasta) {
      continue;
    }

    const mes = fechaEntregaIso.slice(0, 7);

    for (const item of pedido.items) {
      const productoActual = porProductoMap.get(item.productoId);
      if (productoActual) {
        productoActual.cantidad += item.cantidad;
        productoActual.total = redondearMoneda(productoActual.total + item.subtotal);
      } else {
        porProductoMap.set(item.productoId, {
          productoId: item.productoId,
          nombre: item.nombre,
          cantidad: item.cantidad,
          total: redondearMoneda(item.subtotal),
        });
      }

      const mesActual = porMesMap.get(mes);
      if (mesActual) {
        mesActual.cantidad += item.cantidad;
        mesActual.total = redondearMoneda(mesActual.total + item.subtotal);
      } else {
        porMesMap.set(mes, {
          mes,
          cantidad: item.cantidad,
          total: redondearMoneda(item.subtotal),
        });
      }
    }
  }

  const porProducto = Array.from(porProductoMap.values()).sort(
    (a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre),
  );
  const porMes = Array.from(porMesMap.values()).sort((a, b) =>
    a.mes.localeCompare(b.mes),
  );

  return { porProducto, porMes };
}
