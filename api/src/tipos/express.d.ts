import type { RepositorioDatos } from '../repositorios/repositorio';
import type { StoreSesiones } from '../servicios/sesiones.store';
import type { UsuarioPublico } from './dominio';

declare global {
  namespace Express {
    interface Locals {
      repositorio: RepositorioDatos;
      sesiones: StoreSesiones;
    }

    interface Request {
      usuario?: UsuarioPublico;
    }
  }
}

export {};
