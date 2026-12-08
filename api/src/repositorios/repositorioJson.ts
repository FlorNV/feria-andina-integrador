import { promises as fs } from 'node:fs';
import type { EstadoDatos } from '../tipos/dominio';
import type { RepositorioDatos } from './repositorio';

export class RepositorioJson implements RepositorioDatos {
  private cola: Promise<void> = Promise.resolve();

  constructor(private readonly rutaArchivo: string) {}

  async transaccion<T>(
    fn: (datos: EstadoDatos) => T | Promise<T>,
  ): Promise<T> {
    let resultado!: T;

    const operacion = this.cola.then(async () => {
      const datos = await this.leer();
      const copia = structuredClone(datos);
      resultado = await fn(copia);
      await this.escribirAtomico(copia);
    });

    this.cola = operacion.catch(() => undefined);
    await operacion;
    return resultado;
  }

  private async leer(): Promise<EstadoDatos> {
    const contenido = await fs.readFile(this.rutaArchivo, 'utf8');
    return JSON.parse(contenido) as EstadoDatos;
  }

  private async escribirAtomico(datos: EstadoDatos): Promise<void> {
    const temporal = `${this.rutaArchivo}.tmp`;
    await fs.writeFile(temporal, JSON.stringify(datos, null, 2), 'utf8');
    await fs.rename(temporal, this.rutaArchivo);
  }
}
