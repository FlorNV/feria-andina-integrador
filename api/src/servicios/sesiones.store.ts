import { randomBytes } from 'node:crypto';
import type { Sesion } from '../tipos/dominio';

export class StoreSesiones {
  private readonly sesiones = new Map<string, Sesion>();

  crear(usuarioId: string): Sesion {
    const token = randomBytes(32).toString('hex');
    const sesion: Sesion = {
      token,
      usuarioId,
      creadoEn: new Date().toISOString(),
    };
    this.sesiones.set(token, sesion);
    return sesion;
  }

  obtener(token: string): Sesion | undefined {
    return this.sesiones.get(token);
  }

  eliminar(token: string): void {
    this.sesiones.delete(token);
  }

  limpiar(): void {
    this.sesiones.clear();
  }
}
