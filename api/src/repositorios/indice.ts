import path from 'node:path';
import type { EstadoDatos } from '../tipos/dominio';
import type { RepositorioDatos } from './repositorio';
import { RepositorioJson } from './repositorioJson';
import { RepositorioMemoria } from './repositorioMemoria';

export type OpcionesRepositorio =
  | { tipo: 'json'; ruta?: string }
  | { tipo: 'memoria'; datos: EstadoDatos };

export function crearRepositorio(
  opciones: OpcionesRepositorio,
): RepositorioDatos {
  if (opciones.tipo === 'memoria') {
    return new RepositorioMemoria(opciones.datos);
  }

  const ruta =
    opciones.ruta ??
    path.resolve(__dirname, '..', '..', 'data', 'datos.json');
  return new RepositorioJson(ruta);
}
