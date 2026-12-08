import type { RequestHandler } from 'express';

export const noEncontrado: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado' });
};
