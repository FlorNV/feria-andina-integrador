import type { EstadoDatos } from '../tipos/dominio';

export interface RepositorioDatos {
  transaccion<T>(fn: (datos: EstadoDatos) => T | Promise<T>): Promise<T>;
}
