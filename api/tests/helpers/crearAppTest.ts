import type { Express } from 'express';
import { crearApp } from '../../src/app';
import type { RepositorioDatos } from '../../src/repositorios/repositorio';
import { RepositorioMemoria } from '../../src/repositorios/repositorioMemoria';
import type { EstadoDatos } from '../../src/tipos/dominio';
import { crearSeedTest } from './seed';

export interface AppDePrueba {
  app: Express;
  repositorio: RepositorioDatos;
}

export function crearAppTest(datos: EstadoDatos = crearSeedTest()): AppDePrueba {
  const repositorio = new RepositorioMemoria(datos);
  return { app: crearApp(repositorio), repositorio };
}
