import type { EstadoDatos } from '../tipos/dominio';
import type { RepositorioDatos } from './repositorio';

export class RepositorioMemoria implements RepositorioDatos {
  private datos: EstadoDatos;

  constructor(datosIniciales: EstadoDatos) {
    this.datos = structuredClone(datosIniciales);
  }

  async transaccion<T>(
    fn: (datos: EstadoDatos) => T | Promise<T>,
  ): Promise<T> {
    const copia = structuredClone(this.datos);
    const resultado = await fn(copia);
    this.datos = copia;
    return resultado;
  }

  obtenerEstado(): EstadoDatos {
    return structuredClone(this.datos);
  }
}
