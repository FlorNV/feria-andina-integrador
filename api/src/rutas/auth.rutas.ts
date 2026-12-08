import { Router } from 'express';
import { loginControlador, meControlador } from '../controladores/auth.controlador';
import { requerirAutenticacion } from '../middleware/auth';

export function authRutas(): Router {
  const router = Router();
  router.post('/auth/login', loginControlador);
  router.get('/auth/me', requerirAutenticacion, meControlador);
  return router;
}
