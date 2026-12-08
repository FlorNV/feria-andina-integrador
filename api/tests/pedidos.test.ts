import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Express } from 'express';
import { Conflicto, ErrorValidacion, NoEncontrado } from '../src/errores/errores';
import { RepositorioMemoria } from '../src/repositorios/repositorioMemoria';
import { crearPedido } from '../src/servicios/pedidos.servicio';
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

function crearSeedMultiProducto() {
  const seed = crearSeedTest();
  seed.productos.push(
    {
      id: 'prod-manos-2',
      cooperativaId: 'coop-manos',
      nombre: 'Gorro andino',
      descripcion: 'Lana de oveja',
      precio: 8000,
      stock: 4,
      activo: true,
      creadoEn: '2026-01-01T00:00:00.000Z',
      actualizadoEn: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'prod-manos-inactivo',
      cooperativaId: 'coop-manos',
      nombre: 'Poncho discontinuado',
      precio: 40000,
      stock: 5,
      activo: false,
      creadoEn: '2026-01-01T00:00:00.000Z',
      actualizadoEn: '2026-01-01T00:00:00.000Z',
    },
  );
  return seed;
}

describe('RF3 · Pedidos y límite de stock', () => {
  describe('Regla de negocio (servicio crearPedido)', () => {
    it('descuenta stock de múltiples ítems, calcula subtotales/total y registra historial inicial', async () => {
      const repositorio = new RepositorioMemoria(crearSeedMultiProducto());

      const pedido = await crearPedido(repositorio, 'user-comprador-1', {
        cooperativaId: 'coop-manos',
        items: [
          { productoId: 'prod-manos-1', cantidad: 3 },
          { productoId: 'prod-manos-2', cantidad: 2 },
        ],
      });

      expect(pedido).toMatchObject({
        cooperativaId: 'coop-manos',
        compradorId: 'user-comprador-1',
        estado: 'recibido',
        total: 61000,
        items: [
          {
            productoId: 'prod-manos-1',
            nombre: 'Bufanda de llama',
            cantidad: 3,
            precioUnitario: 15000,
            subtotal: 45000,
          },
          {
            productoId: 'prod-manos-2',
            nombre: 'Gorro andino',
            cantidad: 2,
            precioUnitario: 8000,
            subtotal: 16000,
          },
        ],
      });
      expect(pedido.historialEstados).toHaveLength(1);
      expect(pedido.historialEstados[0]?.estado).toBe('recibido');
      expect(Number.isNaN(Date.parse(pedido.historialEstados[0]?.fecha ?? ''))).toBe(false);

      const estado = repositorio.obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-1')?.stock).toBe(7);
      expect(estado.productos.find((p) => p.id === 'prod-manos-2')?.stock).toBe(2);
      expect(estado.pedidos).toHaveLength(1);
    });

    it('acumula cantidades si se repite un productoId y rechaza con 409 si la suma excede el stock', async () => {
      const repositorio = new RepositorioMemoria(crearSeedMultiProducto());

      await expect(
        crearPedido(repositorio, 'user-comprador-1', {
          cooperativaId: 'coop-manos',
          items: [
            { productoId: 'prod-manos-2', cantidad: 3 },
            { productoId: 'prod-manos-2', cantidad: 2 },
          ],
        }),
      ).rejects.toBeInstanceOf(Conflicto);

      const estadoDespuesDeFallo = repositorio.obtenerEstado();
      expect(estadoDespuesDeFallo.productos.find((p) => p.id === 'prod-manos-2')?.stock).toBe(4);
      expect(estadoDespuesDeFallo.pedidos).toHaveLength(0);

      const pedidoValido = await crearPedido(repositorio, 'user-comprador-1', {
        cooperativaId: 'coop-manos',
        items: [
          { productoId: 'prod-manos-2', cantidad: 2 },
          { productoId: 'prod-manos-2', cantidad: 1 },
        ],
      });

      expect(pedidoValido.items).toEqual([
        {
          productoId: 'prod-manos-2',
          nombre: 'Gorro andino',
          cantidad: 3,
          precioUnitario: 8000,
          subtotal: 24000,
        },
      ]);
      expect(pedidoValido.total).toBe(24000);
      expect(repositorio.obtenerEstado().productos.find((p) => p.id === 'prod-manos-2')?.stock).toBe(
        1,
      );
    });

    it('es atómico: si el segundo ítem supera stock, no descuenta el primero', async () => {
      const repositorio = new RepositorioMemoria(crearSeedMultiProducto());

      await expect(
        crearPedido(repositorio, 'user-comprador-1', {
          cooperativaId: 'coop-manos',
          items: [
            { productoId: 'prod-manos-1', cantidad: 2 },
            { productoId: 'prod-manos-2', cantidad: 5 },
          ],
        }),
      ).rejects.toBeInstanceOf(Conflicto);

      const estado = repositorio.obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-1')?.stock).toBe(10);
      expect(estado.productos.find((p) => p.id === 'prod-manos-2')?.stock).toBe(4);
      expect(estado.pedidos).toHaveLength(0);
    });

    it('lanza NoEncontrado si un producto está inactivo y ErrorValidacion si mezcla cooperativas', async () => {
      const repositorio = new RepositorioMemoria(crearSeedMultiProducto());

      await expect(
        crearPedido(repositorio, 'user-comprador-1', {
          cooperativaId: 'coop-manos',
          items: [{ productoId: 'prod-manos-inactivo', cantidad: 1 }],
        }),
      ).rejects.toBeInstanceOf(NoEncontrado);

      await expect(
        crearPedido(repositorio, 'user-comprador-1', {
          cooperativaId: 'coop-manos',
          items: [
            { productoId: 'prod-manos-1', cantidad: 1 },
            { productoId: 'prod-tejedoras-1', cantidad: 1 },
          ],
        }),
      ).rejects.toBeInstanceOf(ErrorValidacion);

      const estado = repositorio.obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-1')?.stock).toBe(10);
      expect(estado.productos.find((p) => p.id === 'prod-tejedoras-1')?.stock).toBe(5);
    });
  });

  describe('POST /pedidos (integración HTTP)', () => {
    it('RF3-01: comprador crea pedido con stock suficiente (201), descuenta stock e ignora compradorId del body', async () => {
      const appConRepo = crearAppTest(crearSeedMultiProducto());
      const tokenComprador = await obtenerToken(appConRepo.app, 'lucia@comprador.com');

      const res = await request(appConRepo.app)
        .post('/pedidos')
        .set('Authorization', `Bearer ${tokenComprador}`)
        .send({
          cooperativaId: 'coop-manos',
          compradorId: 'otro-comprador-falso',
          items: [
            { productoId: 'prod-manos-1', cantidad: 4 },
            { productoId: 'prod-manos-2', cantidad: 1 },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        cooperativaId: 'coop-manos',
        compradorId: 'user-comprador-1',
        estado: 'recibido',
        total: 68000,
      });
      expect(typeof res.body.id).toBe('string');
      expect(res.body.historialEstados).toEqual([
        { estado: 'recibido', fecha: expect.any(String) },
      ]);

      const estado = (appConRepo.repositorio as RepositorioMemoria).obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-1')?.stock).toBe(6);
      expect(estado.productos.find((p) => p.id === 'prod-manos-2')?.stock).toBe(3);

      // Verificamos también reflejo en catálogo público
      const resCatalogoActualizado = await request(appConRepo.app).get(
        '/cooperativas/coop-manos/productos',
      );
      expect(resCatalogoActualizado.status).toBe(200);
      expect(
        (resCatalogoActualizado.body as Array<{ id: string; stock: number }>).find(
          (p) => p.id === 'prod-manos-1',
        )?.stock,
      ).toBe(6);
    });

    it('RF3-02: permite pedir cantidad exactamente igual al stock disponible (201, stock final 0)', async () => {
      const { app, repositorio } = crearAppTest(crearSeedMultiProducto());
      const tokenComprador = await obtenerToken(app, 'lucia@comprador.com');

      const res = await request(app)
        .post('/pedidos')
        .set('Authorization', `Bearer ${tokenComprador}`)
        .send({
          cooperativaId: 'coop-manos',
          items: [{ productoId: 'prod-manos-2', cantidad: 4 }],
        });

      expect(res.status).toBe(201);
      expect(res.body.total).toBe(32000);
      const estado = (repositorio as RepositorioMemoria).obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-2')?.stock).toBe(0);
    });

    it('RF3-03: responde 409 cuando la cantidad supera el stock disponible y no modifica ningún stock', async () => {
      const { app, repositorio } = crearAppTest(crearSeedMultiProducto());
      const tokenComprador = await obtenerToken(app, 'lucia@comprador.com');

      const res = await request(app)
        .post('/pedidos')
        .set('Authorization', `Bearer ${tokenComprador}`)
        .send({
          cooperativaId: 'coop-manos',
          items: [
            { productoId: 'prod-manos-1', cantidad: 3 },
            { productoId: 'prod-manos-2', cantidad: 5 },
          ],
        });

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: expect.any(String) });

      const estado = (repositorio as RepositorioMemoria).obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-1')?.stock).toBe(10);
      expect(estado.productos.find((p) => p.id === 'prod-manos-2')?.stock).toBe(4);
      expect(estado.pedidos).toHaveLength(0);
    });

    it('RF3-04 y RF3-05: responde 400 si cantidad es 0, negativa o decimal y no modifica stock', async () => {
      const { app, repositorio } = crearAppTest(crearSeedMultiProducto());
      const tokenComprador = await obtenerToken(app, 'lucia@comprador.com');

      for (const cantidad of [0, -1, 1.5]) {
        const res = await request(app)
          .post('/pedidos')
          .set('Authorization', `Bearer ${tokenComprador}`)
          .send({
            cooperativaId: 'coop-manos',
            items: [{ productoId: 'prod-manos-1', cantidad }],
          });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }

      const estado = (repositorio as RepositorioMemoria).obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-1')?.stock).toBe(10);
    });

    it('RF3-06: responde 400 si mezcla productos de dos cooperativas y no modifica stock', async () => {
      const { app, repositorio } = crearAppTest(crearSeedMultiProducto());
      const tokenComprador = await obtenerToken(app, 'lucia@comprador.com');

      const res = await request(app)
        .post('/pedidos')
        .set('Authorization', `Bearer ${tokenComprador}`)
        .send({
          cooperativaId: 'coop-manos',
          items: [
            { productoId: 'prod-manos-1', cantidad: 1 },
            { productoId: 'prod-tejedoras-1', cantidad: 1 },
          ],
        });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: expect.any(String) });

      const estado = (repositorio as RepositorioMemoria).obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-1')?.stock).toBe(10);
      expect(estado.productos.find((p) => p.id === 'prod-tejedoras-1')?.stock).toBe(5);
    });

    it('RF3-07: responde 400 si items está vacío o faltan campos requeridos', async () => {
      const { app } = crearAppTest(crearSeedMultiProducto());
      const tokenComprador = await obtenerToken(app, 'lucia@comprador.com');

      const casosInvalidos: Record<string, unknown>[] = [
        { cooperativaId: 'coop-manos', items: [] },
        { cooperativaId: '', items: [{ productoId: 'prod-manos-1', cantidad: 1 }] },
        { items: [{ productoId: 'prod-manos-1', cantidad: 1 }] },
        { cooperativaId: 'coop-manos' },
      ];

      for (const body of casosInvalidos) {
        const res = await request(app)
          .post('/pedidos')
          .set('Authorization', `Bearer ${tokenComprador}`)
          .send(body);

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }
    });

    it('RF3-08: responde 404 si productoId no existe, está inactivo o la cooperativa no existe, sin tocar stock', async () => {
      const { app, repositorio } = crearAppTest(crearSeedMultiProducto());
      const tokenComprador = await obtenerToken(app, 'lucia@comprador.com');

      const casos404 = [
        {
          cooperativaId: 'coop-manos',
          items: [
            { productoId: 'prod-manos-1', cantidad: 1 },
            { productoId: 'prod-inexistente', cantidad: 1 },
          ],
        },
        {
          cooperativaId: 'coop-manos',
          items: [{ productoId: 'prod-manos-inactivo', cantidad: 1 }],
        },
        {
          cooperativaId: 'coop-inexistente',
          items: [{ productoId: 'prod-manos-1', cantidad: 1 }],
        },
      ];

      for (const body of casos404) {
        const res = await request(app)
          .post('/pedidos')
          .set('Authorization', `Bearer ${tokenComprador}`)
          .send(body);

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: expect.any(String) });
      }

      const estado = (repositorio as RepositorioMemoria).obtenerEstado();
      expect(estado.productos.find((p) => p.id === 'prod-manos-1')?.stock).toBe(10);
      expect(estado.pedidos).toHaveLength(0);
    });

    it('RF3-09: responde 403 cuando un usuario con rol cooperativa intenta crear un pedido', async () => {
      const { app } = crearAppTest(crearSeedMultiProducto());
      const tokenCoop = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .post('/pedidos')
        .set('Authorization', `Bearer ${tokenCoop}`)
        .send({
          cooperativaId: 'coop-manos',
          items: [{ productoId: 'prod-manos-1', cantidad: 1 }],
        });

      expect(res.status).toBe(403);
      expect(res.body).toEqual({ error: expect.any(String) });
    });

    it('responde 401 si no se envía autenticación', async () => {
      const { app } = crearAppTest(crearSeedMultiProducto());

      const res = await request(app)
        .post('/pedidos')
        .send({
          cooperativaId: 'coop-manos',
          items: [{ productoId: 'prod-manos-1', cantidad: 1 }],
        });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: expect.any(String) });
    });
  });
});
