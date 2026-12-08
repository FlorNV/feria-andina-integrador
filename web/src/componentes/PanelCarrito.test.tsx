import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CatalogoPagina } from '../paginas/CatalogoPagina';
import { apiCliente, ErrorApi } from '../servicios/api';
import { crearStore } from '../store';
import { establecerSesion } from '../store/slices/sesionSlice';
import type { Cooperativa, Pedido, Producto } from '../tipos/api';

const COOPERATIVAS: Cooperativa[] = [
  { id: 'coop-manos', nombre: 'Manos de la Quebrada' },
  { id: 'coop-tejedoras', nombre: 'Tejedoras del Norte' },
];

const PRODUCTOS_MANOS: Producto[] = [
  {
    id: 'prod-1',
    cooperativaId: 'coop-manos',
    nombre: 'Bufanda de llama',
    precio: 15000,
    stock: 2,
    activo: true,
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
  },
];

const PRODUCTOS_TEJEDORAS: Producto[] = [
  {
    id: 'prod-2',
    cooperativaId: 'coop-tejedoras',
    nombre: 'Manta tejida',
    precio: 30000,
    stock: 5,
    activo: true,
    creadoEn: '2026-01-01T00:00:00.000Z',
    actualizadoEn: '2026-01-01T00:00:00.000Z',
  },
];

function crearStoreComprador() {
  const store = crearStore();
  store.dispatch(
    establecerSesion({
      token: 'tok-comprador',
      usuario: {
        id: 'user-comprador-1',
        nombre: 'Lucía Gómez',
        email: 'lucia@comprador.com',
        rol: 'comprador',
      },
    }),
  );
  return store;
}

function renderizarConCarrito(store = crearStoreComprador()) {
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

describe('RF3 Front · Carrito y confirmación con límite de stock (409)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('impide desde UI superar el stock visible y confirma un pedido válido recargando el catálogo', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarCooperativas').mockResolvedValue(COOPERATIVAS);
    const listarProdSpy = vi
      .spyOn(apiCliente, 'listarProductosDeCooperativa')
      .mockResolvedValueOnce(PRODUCTOS_MANOS)
      .mockResolvedValueOnce([{ ...PRODUCTOS_MANOS[0]!, stock: 0 }]);

    const pedidoCreado: Pedido = {
      id: 'ped-100',
      cooperativaId: 'coop-manos',
      compradorId: 'user-comprador-1',
      items: [
        {
          productoId: 'prod-1',
          nombre: 'Bufanda de llama',
          cantidad: 2,
          precioUnitario: 15000,
          subtotal: 30000,
        },
      ],
      total: 30000,
      estado: 'recibido',
      historialEstados: [{ estado: 'recibido', fecha: '2026-12-08T16:00:00.000Z' }],
      creadoEn: '2026-12-08T16:00:00.000Z',
      actualizadoEn: '2026-12-08T16:00:00.000Z',
    };
    let resolverPedido: ((valor: Pedido) => void) | undefined;
    const promesaPedido = new Promise<Pedido>((resolve) => {
      resolverPedido = resolve;
    });
    const crearPedidoSpy = vi.spyOn(apiCliente, 'crearPedido').mockReturnValue(promesaPedido);

    renderizarConCarrito();

    const botonAgregar = await screen.findByRole('button', { name: /agregar al pedido/i });
    await user.click(botonAgregar);
    await user.click(screen.getByRole('button', { name: /agregar \(1\)/i }));

    expect(screen.getByRole('button', { name: /tope \(2\)/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /sumar una unidad de bufanda de llama/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /confirmar pedido/i }));

    expect(screen.getByRole('button', { name: /confirmando pedido/i })).toBeDisabled();
    resolverPedido?.(pedidoCreado);

    expect(crearPedidoSpy).toHaveBeenCalledWith(
      {
        cooperativaId: 'coop-manos',
        items: [{ productoId: 'prod-1', cantidad: 2 }],
      },
      'tok-comprador',
    );
    expect(await screen.findByText(/pedido confirmado/i)).toBeInTheDocument();
    expect(listarProdSpy).toHaveBeenCalledTimes(2);
  });

  it('maneja error 409 del backend mostrando alerta accesible y recargando automáticamente el catálogo', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarCooperativas').mockResolvedValue(COOPERATIVAS);
    const listarProdSpy = vi
      .spyOn(apiCliente, 'listarProductosDeCooperativa')
      .mockResolvedValueOnce(PRODUCTOS_MANOS)
      .mockResolvedValueOnce([{ ...PRODUCTOS_MANOS[0]!, stock: 1 }]);

    vi.spyOn(apiCliente, 'crearPedido').mockRejectedValue(
      new ErrorApi(409, 'Stock insuficiente para "Bufanda de llama" (disponible: 1, solicitado: 2)'),
    );

    renderizarConCarrito();

    await user.click(await screen.findByRole('button', { name: /agregar al pedido/i }));
    await user.click(screen.getByRole('button', { name: /agregar \(1\)/i }));
    await user.click(screen.getByRole('button', { name: /confirmar pedido/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(/stock insuficiente/i);
    expect(listarProdSpy).toHaveBeenCalledTimes(2);
  });

  it('no mezcla cooperativas en el carrito al agregar un producto de otra cooperativa', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarCooperativas').mockResolvedValue(COOPERATIVAS);
    vi.spyOn(apiCliente, 'listarProductosDeCooperativa').mockImplementation(async (coopId) =>
      coopId === 'coop-manos' ? PRODUCTOS_MANOS : PRODUCTOS_TEJEDORAS,
    );

    renderizarConCarrito();

    await user.click(await screen.findByRole('button', { name: /agregar al pedido/i }));
    const carrito = screen.getByRole('complementary', { name: /tu pedido/i });
    expect(within(carrito).getByText('Bufanda de llama')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tejedoras del Norte' }));
    await user.click(await screen.findByRole('button', { name: /agregar al pedido/i }));

    expect(within(carrito).getByText('Manta tejida')).toBeInTheDocument();
    expect(within(carrito).queryByText('Bufanda de llama')).not.toBeInTheDocument();
  });
});
