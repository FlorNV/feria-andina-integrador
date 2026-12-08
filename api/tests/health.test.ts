import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearAppTest } from './helpers/crearAppTest';

describe('GET /health', () => {
  it('responde 200 con {"status":"ok"}', async () => {
    const { app } = crearAppTest();

    const respuesta = await request(app).get('/health');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ status: 'ok' });
  });

  it('expone el header CORS para el origen del front', async () => {
    const { app } = crearAppTest();

    const respuesta = await request(app).get('/health');

    expect(respuesta.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );
  });

  it('responde 204 al preflight OPTIONS con Authorization permitido', async () => {
    const { app } = crearAppTest();

    const respuesta = await request(app)
      .options('/health')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'GET');

    expect(respuesta.status).toBe(204);
    expect(respuesta.headers['access-control-allow-headers']).toContain(
      'Authorization',
    );
  });
});

describe('rutas inexistentes', () => {
  it('responde 404 con el formato de error acordado', async () => {
    const { app } = crearAppTest();

    const respuesta = await request(app).get('/no-existe');

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ error: 'Recurso no encontrado' });
  });
});
