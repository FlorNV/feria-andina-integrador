import type { EstadoDatos } from '../../src/tipos/dominio';

const creadoEn = '2026-01-01T00:00:00.000Z';

export function crearSeedTest(): EstadoDatos {
  return {
    version: 1,
    cooperativas: [
      { id: 'coop-manos', nombre: 'Manos de la Quebrada' },
      { id: 'coop-tejedoras', nombre: 'Tejedoras del Norte' },
    ],
    usuarios: [
      {
        id: 'user-coop-manos',
        nombre: 'Rosa Vilte',
        email: 'rosa@manosdelaquebrada.com',
        passwordHash: 'hash-de-prueba',
        rol: 'cooperativa',
        cooperativaId: 'coop-manos',
      },
      {
        id: 'user-comprador-1',
        nombre: 'Lucía Gómez',
        email: 'lucia@comprador.com',
        passwordHash: 'hash-de-prueba',
        rol: 'comprador',
      },
    ],
    productos: [
      {
        id: 'prod-manos-1',
        cooperativaId: 'coop-manos',
        nombre: 'Bufanda de llama',
        descripcion: 'Tejido artesanal',
        precio: 15000,
        stock: 10,
        activo: true,
        creadoEn,
        actualizadoEn: creadoEn,
      },
      {
        id: 'prod-tejedoras-1',
        cooperativaId: 'coop-tejedoras',
        nombre: 'Manta tejida',
        descripcion: 'Manta de lana',
        precio: 30000,
        stock: 5,
        activo: true,
        creadoEn,
        actualizadoEn: creadoEn,
      },
    ],
    pedidos: [],
    sesiones: [],
  };
}
