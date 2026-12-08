import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiCliente, ErrorApi } from '../servicios/api';
import { crearStore } from '../store';
import type { Cooperativa, Producto } from '../tipos/api';
import { CatalogoPagina } from './CatalogoPagina';

const COOPERATIVAS_MOCK: Cooperativa[] = [
  { id: 'coop-manos', nombre: 'Manos de la Quebrada' },
  { id: 'coop-tejedoras', nombre: 'Tejedoras del Norte' },
];

const PRODUCTOS_MANOS: Producto[] = [
  {
    id: 'prod-1',
    cooperativaId: 'coop-manos',
    nombre: 'Bufanda de llama',
    descripcion: 'Tejido artesanal',
    precio: 15000,
    stock: 10,
    activo: true,
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'prod-2',
    cooperativaId: 'coop-manos',
    nombre: 'Gorro de oveja',
    precio: 8500,
    stock: 3,
    activo: true,
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'prod-3',
    cooperativaId: 'coop-manos',
    nombre: 'Poncho ceremonial',
    precio: 42000,
    stock: 0,
    activo: true,
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
  },
];

const PRODUCTOS_TEJEDORAS: Producto[] = [
  {
    id: 'prod-4',
    cooperativaId: 'coop-tejedoras',
    nombre: 'Manta tejida',
    descripcion: 'Lana natural',
    precio: 30000,
    stock: 7,
    activo: true,
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
  },
];

function renderizarCatalogo(store = crearStore()) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <CatalogoPagina />
        </MemoryRouter>
      </Provider>,
    ),
  };
}

describe('RF2 Front · CatalogoPagina', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('carga las cooperativas, muestra los productos con badges de stock y permite cambiar de cooperativa', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarCooperativas').mockResolvedValue(COOPERATIVAS_MOCK);
    vi.spyOn(apiCliente, 'listarProductosDeCooperativa').mockImplementation(async (coopId) =>
      coopId === 'coop-manos' ? PRODUCTOS_MANOS : PRODUCTOS_TEJEDORAS,
    );

    renderizarCatalogo();

    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();
    expect(screen.getByText('Disponible (10)')).toBeInTheDocument();
    expect(screen.getByText('Poco stock (3)')).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.queryByText('Manta tejida')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tejedoras del Norte' }));

    expect(await screen.findByText('Manta tejida')).toBeInTheDocument();
    expect(screen.queryByText('Bufanda de llama')).not.toBeInTheDocument();
  });

  it('muestra estado vacío amigable cuando la cooperativa no tiene productos', async () => {
    vi.spyOn(apiCliente, 'listarCooperativas').mockResolvedValue(COOPERATIVAS_MOCK);
    vi.spyOn(apiCliente, 'listarProductosDeCooperativa').mockResolvedValue([]);

    renderizarCatalogo();

    expect(
      await screen.findByText(/todavía no publicó productos activos/i),
    ).toBeInTheDocument();
  });

  it('muestra error accesible en role="alert" y permite reintentar la carga', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarCooperativas').mockResolvedValue(COOPERATIVAS_MOCK);
    const prodSpy = vi
      .spyOn(apiCliente, 'listarProductosDeCooperativa')
      .mockRejectedValueOnce(new ErrorApi(404, 'Cooperativa no encontrada'))
      .mockResolvedValueOnce(PRODUCTOS_MANOS);

    renderizarCatalogo();

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Cooperativa no encontrada');

    await user.click(screen.getByRole('button', { name: /reintentar/i }));

    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();
    expect(prodSpy).toHaveBeenCalledTimes(2);
  });
});
