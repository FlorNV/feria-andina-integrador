import { Router } from 'express';
import { obtenerHealth } from '../controladores/health.controlador';

export function healthRutas(): Router {
  const router = Router();
  router.get('/health', obtenerHealth);
  return router;
}
