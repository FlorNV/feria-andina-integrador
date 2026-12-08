import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { Express } from 'express';
import { ErrorValidacion } from '../src/errores/errores';
import { RepositorioMemoria } from '../src/repositorios/repositorioMemoria';
import { agregarVentasCooperativa } from '../src/repositorios/ventas.repositorio';
import { obtenerVentas } from '../src/servicios/ventas.servicio';
import { validarFiltroVentas } from '../src/validaciones/ventas.validacion';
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

function crearSeedConVentas() {
  const seed = crearSeedTest();

  // Producto con baja lógica (activo = false) que tuvo ventas entregadas
  seed.productos.push(
    {
      id: 'prod-manos-2',
      cooperativaId: 'coop-manos',
      nombre: 'Gorro andino',
      precio: 8000,
      stock: 0,
      activo: false,
      creadoEn: '2026-01-01T00:00:00.000Z',
      actualizadoEn: '2026-02-20T00:00:00.000Z',
    },
    {
      id: 'prod-manos-3',
      cooperativaId: 'coop-manos',
      nombre: 'Media de alpaca',
      precio: 5000,
      stock: 10,
      activo: true,
      creadoEn: '2026-01-01T00:00:00.000Z',
      actualizadoEn: '2026-01-01T00:00:00.000Z',
    },
  );

  seed.pedidos.push(
    // Entregado en enero (creado en dic, pero entregado en ene -> debe agrupar en 2026-01)
    {
      id: 'ped-manos-ene',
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
        {
          productoId: 'prod-manos-2',
          nombre: 'Gorro andino',
          cantidad: 1,
          precioUnitario: 8000,
          subtotal: 8000,
        },
      ],
      total: 38000,
      estado: 'entregado',
      historialEstados: [
        { estado: 'recibido', fecha: '2025-12-30T10:00:00.000Z' },
        { estado: 'preparado', fecha: '2025-12-31T12:00:00.000Z' },
        { estado: 'entregado', fecha: '2026-01-10T15:00:00.000Z' },
      ],
      creadoEn: '2025-12-30T10:00:00.000Z',
      actualizadoEn: '2026-01-10T15:00:00.000Z',
    },
    // Entregado en febrero (segundo mes)
    {
      id: 'ped-manos-feb',
      cooperativaId: 'coop-manos',
      compradorId: 'user-comprador-1',
      items: [
        {
          productoId: 'prod-manos-1',
          nombre: 'Bufanda de llama',
          cantidad: 1,
          precioUnitario: 15000,
          subtotal: 15000,
        },
      ],
      total: 15000,
      estado: 'entregado',
      historialEstados: [
        { estado: 'recibido', fecha: '2026-02-14T09:00:00.000Z' },
        { estado: 'preparado', fecha: '2026-02-14T11:00:00.000Z' },
        { estado: 'entregado', fecha: '2026-02-15T18:30:00.000Z' },
      ],
      creadoEn: '2026-02-14T09:00:00.000Z',
      actualizadoEn: '2026-02-15T18:30:00.000Z',
    },
    // No entregados (no deben contar como ventas)
    {
      id: 'ped-manos-recibido',
      cooperativaId: 'coop-manos',
      compradorId: 'user-comprador-1',
      items: [
        {
          productoId: 'prod-manos-3',
          nombre: 'Media de alpaca',
          cantidad: 4,
          precioUnitario: 5000,
          subtotal: 20000,
        },
      ],
      total: 20000,
      estado: 'recibido',
      historialEstados: [{ estado: 'recibido', fecha: '2026-02-12T10:00:00.000Z' }],
      creadoEn: '2026-02-12T10:00:00.000Z',
      actualizadoEn: '2026-02-12T10:00:00.000Z',
    },
    {
      id: 'ped-manos-preparado',
      cooperativaId: 'coop-manos',
      compradorId: 'user-comprador-1',
      items: [
        {
          productoId: 'prod-manos-3',
          nombre: 'Media de alpaca',
          cantidad: 2,
          precioUnitario: 5000,
          subtotal: 10000,
        },
      ],
      total: 10000,
      estado: 'preparado',
      historialEstados: [
        { estado: 'recibido', fecha: '2026-02-13T10:00:00.000Z' },
        { estado: 'preparado', fecha: '2026-02-13T12:00:00.000Z' },
      ],
      creadoEn: '2026-02-13T10:00:00.000Z',
      actualizadoEn: '2026-02-13T12:00:00.000Z',
    },
    // Pedido entregado de otra cooperativa (coop-tejedoras) -> nunca visible para coop-manos
    {
      id: 'ped-tejedoras-entregado',
      cooperativaId: 'coop-tejedoras',
      compradorId: 'user-comprador-1',
      items: [
        {
          productoId: 'prod-tejedoras-1',
          nombre: 'Manta tejida',
          cantidad: 3,
          precioUnitario: 30000,
          subtotal: 90000,
        },
      ],
      total: 90000,
      estado: 'entregado',
      historialEstados: [
        { estado: 'recibido', fecha: '2026-01-20T10:00:00.000Z' },
        { estado: 'preparado', fecha: '2026-01-20T12:00:00.000Z' },
        { estado: 'entregado', fecha: '2026-01-21T16:00:00.000Z' },
      ],
      creadoEn: '2026-01-20T10:00:00.000Z',
      actualizadoEn: '2026-01-21T16:00:00.000Z',
    },
  );

  return seed;
}

describe('RF5 · Panel de ventas (GET /ventas)', () => {
  describe('Validación de filtros y agregación tipada (unitarios)', () => {
    it('valida fechas YYYY-MM-DD reales y rechaza inexistentes o rango invertido', () => {
      expect(validarFiltroVentas({})).toEqual({});
      expect(
        validarFiltroVentas({ desde: '2024-02-29', hasta: '2026-02-28' }),
      ).toEqual({
        desde: '2024-02-29',
        hasta: '2026-02-28',
      });

      expect(() => validarFiltroVentas({ desde: '2026-02-30' })).toThrow(
        ErrorValidacion,
      );
      expect(() => validarFiltroVentas({ hasta: '2026-04-31' })).toThrow(
        ErrorValidacion,
      );
      expect(() =>
        validarFiltroVentas({ desde: '2026-03-10', hasta: '2026-03-01' }),
      ).toThrow(ErrorValidacion);
    });

    it('agrega solo pedidos entregados según fecha de entrega e incluye productos con baja lógica', async () => {
      const seed = crearSeedConVentas();
      const directo = agregarVentasCooperativa(seed, 'coop-manos');
      const repositorio = new RepositorioMemoria(seed);
      const desdeServicio = await obtenerVentas(repositorio, 'coop-manos', {});

      expect(desdeServicio).toEqual(directo);
      expect(desdeServicio.porProducto).toEqual([
        {
          productoId: 'prod-manos-1',
          nombre: 'Bufanda de llama',
          cantidad: 3,
          total: 45000,
        },
        {
          productoId: 'prod-manos-2',
          nombre: 'Gorro andino',
          cantidad: 1,
          total: 8000,
        },
      ]);
      expect(desdeServicio.porMes).toEqual([
        { mes: '2026-01', cantidad: 3, total: 38000 },
        { mes: '2026-02', cantidad: 1, total: 15000 },
      ]);
    });
  });

  describe('GET /ventas (integración HTTP)', () => {
    it('RF5-01 y RF5-02: devuelve solo pedidos entregados agrupados por producto (incluyendo baja lógica) y por mes YYYY-MM', async () => {
      const { app } = crearAppTest(crearSeedConVentas());
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .get('/ventas')
        .set('Authorization', `Bearer ${tokenManos}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        porProducto: [
          {
            productoId: 'prod-manos-1',
            nombre: 'Bufanda de llama',
            cantidad: 3,
            total: 45000,
          },
          {
            productoId: 'prod-manos-2',
            nombre: 'Gorro andino',
            cantidad: 1,
            total: 8000,
          },
        ],
        porMes: [
          { mes: '2026-01', cantidad: 3, total: 38000 },
          { mes: '2026-02', cantidad: 1, total: 15000 },
        ],
      });
    });

    it('RF5-03: filtra de forma inclusiva por desde y hasta según la fecha de cambio a entregado', async () => {
      const { app } = crearAppTest(crearSeedConVentas());
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      // El pedido ped-manos-ene se creó el 2025-12-30 pero se entregó el 2026-01-10
      const resEnero = await request(app)
        .get('/ventas?desde=2026-01-10&hasta=2026-01-10')
        .set('Authorization', `Bearer ${tokenManos}`);

      expect(resEnero.status).toBe(200);
      expect(resEnero.body).toEqual({
        porProducto: [
          {
            productoId: 'prod-manos-1',
            nombre: 'Bufanda de llama',
            cantidad: 2,
            total: 30000,
          },
          {
            productoId: 'prod-manos-2',
            nombre: 'Gorro andino',
            cantidad: 1,
            total: 8000,
          },
        ],
        porMes: [{ mes: '2026-01', cantidad: 3, total: 38000 }],
      });

      const resFebrero = await request(app)
        .get('/ventas?desde=2026-02-15&hasta=2026-02-15')
        .set('Authorization', `Bearer ${tokenManos}`);

      expect(resFebrero.status).toBe(200);
      expect(resFebrero.body).toEqual({
        porProducto: [
          {
            productoId: 'prod-manos-1',
            nombre: 'Bufanda de llama',
            cantidad: 1,
            total: 15000,
          },
        ],
        porMes: [{ mes: '2026-02', cantidad: 1, total: 15000 }],
      });
    });

    it('RF5-04: responde 200 con porProducto: [] y porMes: [] cuando no hay ventas en el rango', async () => {
      const { app } = crearAppTest(crearSeedConVentas());
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const res = await request(app)
        .get('/ventas?desde=2026-05-01&hasta=2026-05-31')
        .set('Authorization', `Bearer ${tokenManos}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ porProducto: [], porMes: [] });
    });

    it('RF5-05 y RF5-06: responde 400 ante fechas inválidas (incluida 2026-02-30) o rango invertido hasta < desde', async () => {
      const { app } = crearAppTest(crearSeedConVentas());
      const tokenManos = await obtenerToken(app, 'rosa@manosdelaquebrada.com');

      const consultasInvalidas = [
        '/ventas?desde=2026-02-30',
        '/ventas?hasta=2026-04-31',
        '/ventas?desde=10-01-2026',
        '/ventas?desde=',
        '/ventas?hasta=invalida',
        '/ventas?desde=2026-02-15&hasta=2026-02-01',
      ];

      for (const ruta of consultasInvalidas) {
        const res = await request(app)
          .get(ruta)
          .set('Authorization', `Bearer ${tokenManos}`);

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: expect.any(String) });
      }
    });

    it('RF5-07 y 401: responde 401 sin sesión y 403 si consulta un comprador', async () => {
      const { app } = crearAppTest(crearSeedConVentas());
      const tokenComprador = await obtenerToken(app, 'lucia@comprador.com');

      const resSinAuth = await request(app).get('/ventas');
      expect(resSinAuth.status).toBe(401);
      expect(resSinAuth.body).toEqual({ error: expect.any(String) });

      const resComprador = await request(app)
        .get('/ventas')
        .set('Authorization', `Bearer ${tokenComprador}`);
      expect(resComprador.status).toBe(403);
      expect(resComprador.body).toEqual({ error: expect.any(String) });
    });

    it('RF5-08: aislamiento estricto entre cooperativas e ignora cooperativaId enviado por query', async () => {
      const { app } = crearAppTest(crearSeedConVentas());
      const tokenTejedoras = await obtenerToken(app, 'marta@tejedorasdelnorte.com');

      const res = await request(app)
        .get('/ventas?cooperativaId=coop-manos')
        .set('Authorization', `Bearer ${tokenTejedoras}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        porProducto: [
          {
            productoId: 'prod-tejedoras-1',
            nombre: 'Manta tejida',
            cantidad: 3,
            total: 90000,
          },
        ],
        porMes: [{ mes: '2026-01', cantidad: 3, total: 90000 }],
      });
    });
  });
});
