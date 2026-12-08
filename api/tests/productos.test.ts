import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Express } from 'express';
import { crearAppTest } from './helpers/crearAppTest';
import { crearSeedTest, PASSWORD_TEST } from './helpers/seed';

async function obtenerToken(app: Express, email: string): Promise<string> {
  const res = await request(app).post('/auth/login').send({
    email,
    password: PASSWORD_TEST,
  });
  expect(res.status).toBe(200);
  return res.body.token as string;
}

describe('RF2 · Catálogo público y ABM de productos con stock', () => {
  describe('Catálogo público', () => {
    it('GET /cooperativas lista las cooperativas sin requerir autenticación', async () => {
      const { app } = crearAppTest();

      const res = await request(app).get('/cooperativas');

      expect(res.status).toBe(200);
      expect(res.body).toEqual([
        { id: 'coop-manos', nombre: 'Manos de la Quebrada' },
        { id: 'coop-tejedoras', nombre: 'Tejedoras del Norte' },
      ]);
    });

    it('GET /cooperativas/:cooperativaId/productos lista solo productos activos de esa cooperativa', async () => {
      const seed = crearSeedTest();
      seed.productos.push({
        id: 'prod-manos-inactivo',
        cooperativaId: 'coop-manos',
        nombre: 'Poncho discontinuado',
        precio: 40000,
        stock: 0,
        activo: false,
        creadoEn: '2026-01-01T00:00:00.000Z',
        actualizadoEn: '2026-01-01T00:00:00.000Z',
      });
      const { app } = crearAppTest(seed);

      const res = await request(app).get('/cooperativas/coop-manos/productos');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0]).toMatchObject({
        id: 'prod-manos-1',
        cooperativaId: 'coop-manos',
        activo: true,
      });
    });

    it('GET /cooperativas/:cooperativaId/productos responde 404 si la cooperativa no existe', async () => {
      const { app } = crearAppTest();

      const res = await request(app).get('/cooperativas/coop-inexistente/productos');

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: expect.any(String) });
    });
  });

  describe('POST /productos', () => {
    it('crea un producto propio tomando cooperativaId de la sesión (ignorando el del body)', async () => {
      const { app } = crearAppTest();
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .post('/productos')
        .set('Authorization', `Bearer ${tokenManos}`)
        .send({
          nombre: 'Chalina de alpaca',
          descripcion: 'Tejida a mano',
          precio: 18500,
          stock: 6,
          cooperativaId: 'coop-tejedoras',
        });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        cooperativaId: 'coop-manos',
        nombre: 'Chalina de alpaca',
        descripcion: 'Tejida a mano',
        precio: 18500,
        stock: 6,
        activo: true,
      });
      expect(typeof res.body.id).toBe('string');
      expect(typeof res.body.creadoEn).toBe('string');
      expect(typeof res.body.actualizadoEn).toBe('string');
    });

    it('responde 400 ante nombre vacío, campos faltantes, precio negativo o stock inválido', async () => {
      const { app } = crearAppTest();
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const casosInvalidos: Record<string, unknown>[] = [
        { nombre: '   ', precio: 1000, stock: 5 },
        { precio: 1000, stock: 5 },
        { nombre: 'Gorro', stock: 5 },
        { nombre: 'Gorro', precio: 1000 },
        { nombre: 'Gorro', precio: -0.01, stock: 5 },
        { nombre: 'Gorro', precio: 1000, stock: -1 },
        { nombre: 'Gorro', precio: 1000, stock: 2.5 },
      ];

      for (const payload of casosInvalidos) {
        const res = await request(app)
          .post('/productos')
          .set('Authorization', `Bearer ${tokenManos}`)
          .send(payload);
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }
    });

    it('responde 401 sin autenticación y 403 si intenta crear un comprador', async () => {
      const { app } = crearAppTest();

      const sinAuth = await request(app)
        .post('/productos')
        .send({ nombre: 'Tapiz', precio: 5000, stock: 3 });
      expect(sinAuth.status).toBe(401);

      const tokenComprador = await obtenerToken(app, 'lucia@comprador.com');
      const comoComprador = await request(app)
        .post('/productos')
        .set('Authorization', `Bearer ${tokenComprador}`)
        .send({ nombre: 'Tapiz', precio: 5000, stock: 3 });
      expect(comoComprador.status).toBe(403);
      expect(comoComprador.body).toEqual({ error: expect.any(String) });
    });
  });

  describe('PUT /productos/:id', () => {
    it('modifica un producto propio con datos válidos y persiste el cambio', async () => {
      const { app } = crearAppTest();
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .put('/productos/prod-manos-1')
        .set('Authorization', `Bearer ${tokenManos}`)
        .send({
          nombre: 'Bufanda de llama premium',
          descripcion: 'Edición invierno',
          precio: 17500,
          stock: 12,
        });

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: 'prod-manos-1',
        cooperativaId: 'coop-manos',
        nombre: 'Bufanda de llama premium',
        precio: 17500,
        stock: 12,
      });
    });

    it('responde 400 con precio negativo, stock negativo/decimal o campos faltantes sin alterar el producto', async () => {
      const { app, repositorio } = crearAppTest();
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const casosInvalidos: Record<string, unknown>[] = [
        { nombre: 'Bufanda', precio: -10, stock: 5 },
        { nombre: 'Bufanda', precio: 15000, stock: -1 },
        { nombre: 'Bufanda', precio: 15000, stock: 1.5 },
        { precio: 15000, stock: 5 },
        { nombre: 'Bufanda', stock: 5 },
        { nombre: 'Bufanda', precio: 15000 },
      ];

      for (const payload of casosInvalidos) {
        const res = await request(app)
          .put('/productos/prod-manos-1')
          .set('Authorization', `Bearer ${tokenManos}`)
          .send(payload);

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }

      const actual = await repositorio.transaccion((d) =>
        d.productos.find((p) => p.id === 'prod-manos-1'),
      );
      expect(actual?.nombre).toBe('Bufanda de llama');
      expect(actual?.precio).toBe(15000);
      expect(actual?.stock).toBe(10);
    });

    it('responde 403 cuando una cooperativa intenta editar un producto ajeno', async () => {
      const { app } = crearAppTest();
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .put('/productos/prod-tejedoras-1')
        .set('Authorization', `Bearer ${tokenManos}`)
        .send({ nombre: 'Hackeado', precio: 1, stock: 1 });

      expect(res.status).toBe(403);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    it('responde 404 cuando el producto no existe', async () => {
      const { app } = crearAppTest();
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .put('/productos/prod-no-existe')
        .set('Authorization', `Bearer ${tokenManos}`)
        .send({ nombre: 'Bufanda', precio: 1000, stock: 2 });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: expect.any(String) });
    });
  });

  describe('DELETE /productos/:id', () => {
    it('elimina físicamente un producto propio sin pedidos (204)', async () => {
      const { app, repositorio } = crearAppTest();
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .delete('/productos/prod-manos-1')
        .set('Authorization', `Bearer ${tokenManos}`);

      expect(res.status).toBe(204);

      const existe = await repositorio.transaccion((d) =>
        d.productos.some((p) => p.id === 'prod-manos-1'),
      );
      expect(existe).toBe(false);
    });

    it('aplica baja lógica (activo=false) cuando el producto participa en pedidos (204)', async () => {
      const seed = crearSeedTest();
      seed.pedidos.push({
        id: 'ped-1',
        cooperativaId: 'coop-manos',
        compradorId: 'user-comprador-1',
        items: [
          {
            productoId: 'prod-manos-1',
            nombre: 'Bufanda de llama',
            cantidad: 2,
            precioUnitario: 15000,
            subtotal: 30000,
          },
        ],
        total: 30000,
        estado: 'entregado',
        historialEstados: [{ estado: 'recibido', fecha: '2026-01-01T10:00:00.000Z' }],
        creadoEn: '2026-01-01T10:00:00.000Z',
        actualizadoEn: '2026-01-01T10:00:00.000Z',
      });
      const { app, repositorio } = crearAppTest(seed);
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .delete('/productos/prod-manos-1')
        .set('Authorization', `Bearer ${tokenManos}`);

      expect(res.status).toBe(204);

      const productoEnStore = await repositorio.transaccion((d) =>
        d.productos.find((p) => p.id === 'prod-manos-1'),
      );
      expect(productoEnStore?.activo).toBe(false);

      const catalogo = await request(app).get('/cooperativas/coop-manos/productos');
      expect(catalogo.status).toBe(200);
      expect(catalogo.body).toEqual([]);
    });

    it('responde 403 ante eliminación ajena y 404 ante producto inexistente', async () => {
      const { app } = crearAppTest();
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const ajeno = await request(app)
        .delete('/productos/prod-tejedoras-1')
        .set('Authorization', `Bearer ${tokenManos}`);
      expect(ajeno.status).toBe(403);

      const inexistente = await request(app)
        .delete('/productos/prod-fantasma')
        .set('Authorization', `Bearer ${tokenManos}`);
      expect(inexistente.status).toBe(404);
    });
  });
});
