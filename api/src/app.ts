import express, { type Express } from 'express';
import type { RepositorioDatos } from './repositorios/repositorio';
import { cors } from './middleware/cors';
import { manejadorErrores } from './middleware/errores';
import { noEncontrado } from './middleware/noEncontrado';
import { healthRutas } from './rutas/health.rutas';

export function crearApp(repositorio: RepositorioDatos): Express {
  const app = express();

  app.locals.repositorio = repositorio;

  app.use(cors);
  app.use(express.json());
  app.use(healthRutas());
  app.use(noEncontrado);
  app.use(manejadorErrores);

  return app;
}
