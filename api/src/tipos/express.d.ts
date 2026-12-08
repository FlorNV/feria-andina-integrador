import type { RepositorioDatos } from '../repositorios/repositorio';

declare global {
  namespace Express {
    interface Locals {
      repositorio: RepositorioDatos;
    }
  }
}

export {};
