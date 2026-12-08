import { AccesoDenegado } from '../errores/errores';
import type { RepositorioDatos } from '../repositorios/repositorio';
import { agregarVentasCooperativa } from '../repositorios/ventas.repositorio';
import type { VentasResponse } from '../tipos/dominio';
import type { FiltroVentas } from '../validaciones/ventas.validacion';

/**
 * Obtiene el resumen de ventas por producto y por mes exclusivamente para la
 * cooperativa de la sesión autenticada dentro del rango de fechas indicado.
 */
export async function obtenerVentas(
  repositorio: RepositorioDatos,
  cooperativaIdSesion: string,
  filtro: FiltroVentas,
): Promise<VentasResponse> {
  return repositorio.transaccion((datos) => {
    const existeCooperativa = datos.cooperativas.some(
      (cooperativa) => cooperativa.id === cooperativaIdSesion,
    );
    if (!existeCooperativa) {
      throw new AccesoDenegado('La cooperativa de la sesión no es válida');
    }

    return agregarVentasCooperativa(datos, cooperativaIdSesion, filtro);
  });
}
