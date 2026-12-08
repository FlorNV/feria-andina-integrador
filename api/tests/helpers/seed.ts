import { hashearPassword } from '../../src/servicios/password.servicio';
import type { EstadoDatos } from '../../src/tipos/dominio';

const creadoEn = '2026-01-01T00:00:00.000Z';

export const PASSWORD_TEST = 'clave-prueba-123';

const hashManos = hashearPassword(PASSWORD_TEST, '00112233445566778899aabbccddeeff');
const hashTejedoras = hashearPassword(PASSWORD_TEST, '112233445566778899aabbccddeeff00');
const hashComprador = hashearPassword(PASSWORD_TEST, '2233445566778899aabbccddeeff0011');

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
        passwordHash: hashManos,
        rol: 'cooperativa',
        cooperativaId: 'coop-manos',
      },
      {
        id: 'user-coop-tejedoras',
        nombre: 'Marta Quispe',
        email: 'marta@tejedorasdelnorte.com',
        passwordHash: hashTejedoras,
        rol: 'cooperativa',
        cooperativaId: 'coop-tejedoras',
      },
      {
        id: 'user-comprador-1',
        nombre: 'Lucía Gómez',
        email: 'lucia@comprador.com',
        passwordHash: hashComprador,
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
