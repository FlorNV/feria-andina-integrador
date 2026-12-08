import type { RequestHandler } from 'express';

const ORIGEN_PERMITIDO = 'http://localhost:5173';

export const cors: RequestHandler = (req, res, next) => {
  res.header('Access-Control-Allow-Origin', ORIGEN_PERMITIDO);
  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.header(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  );

  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }

  next();
};
