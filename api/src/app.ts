import express, { type Express } from 'express';
import type { RepositorioDatos } from './repositorios/repositorio';
import { StoreSesiones } from './servicios/sesiones.store';
import { cors } from './middleware/cors';
import { manejadorErrores } from './middleware/errores';
import { noEncontrado } from './middleware/noEncontrado';
import { authRutas } from './rutas/auth.rutas';
import { healthRutas } from './rutas/health.rutas';
import { pedidosRutas } from './rutas/pedidos.rutas';
import { productosRutas } from './rutas/productos.rutas';
import { ventasRutas } from './rutas/ventas.rutas';

export function crearApp(
  repositorio: RepositorioDatos,
  sesiones: StoreSesiones = new StoreSesiones(),
): Express {
  const app = express();

  app.locals.repositorio = repositorio;
  app.locals.sesiones = sesiones;

  app.use((_req, res, next) => {
    res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.header('X-Content-Type-Options', 'nosniff');
    next();
  });

  app.use(cors);
  app.use(express.json());
  app.use(healthRutas());
  app.use(authRutas());
  app.use(productosRutas());
  app.use(pedidosRutas());
  app.use(ventasRutas());
  app.use(noEncontrado);
  app.use(manejadorErrores);

  return app;
}
