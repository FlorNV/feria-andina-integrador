import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { apiCliente, ErrorApi } from '../servicios/api';
import { crearStore } from '../store';
import { establecerSesion } from '../store/slices/sesionSlice';
import type { Pedido } from '../tipos/api';

const PEDIDO_RECIBIDO: Pedido = {
  id: 'ped-001',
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
  historialEstados: [{ estado: 'recibido', fecha: '2026-12-08T14:00:00.000Z' }],
  creadoEn: '2026-12-08T14:00:00.000Z',
  actualizadoEn: '2026-12-08T14:00:00.000Z',
};

const PEDIDO_ENTREGADO: Pedido = {
  ...PEDIDO_RECIBIDO,
  id: 'ped-002',
  estado: 'entregado',
  historialEstados: [
    { estado: 'recibido', fecha: '2026-12-07T10:00:00.000Z' },
    { estado: 'preparado', fecha: '2026-12-07T11:00:00.000Z' },
    { estado: 'entregado', fecha: '2026-12-07T12:00:00.000Z' },
  ],
  creadoEn: '2026-12-07T10:00:00.000Z',
  actualizadoEn: '2026-12-07T12:00:00.000Z',
};

function renderizarPedidos(rol: 'cooperativa' | 'comprador' = 'cooperativa') {
  const store = crearStore();
  store.dispatch(
    establecerSesion({
      token: rol === 'cooperativa' ? 'tok-coop' : 'tok-comp',
      usuario:
        rol === 'cooperativa'
          ? {
              id: 'user-coop-manos',
              nombre: 'Rosa Vilte',
              email: 'rosa@manosdelaquebrada.com',
              rol: 'cooperativa',
              cooperativaId: 'coop-manos',
            }
          : {
              id: 'user-comprador-1',
              nombre: 'Lucía Gómez',
              email: 'lucia@comprador.com',
              rol: 'comprador',
            },
    }),
  );

  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter
          initialEntries={['/panel/pedidos']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </MemoryRouter>
      </Provider>,
    ),
  };
}

describe('RF4 Front · PedidosPagina y transiciones de estado', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('permite a la cooperativa avanzar recibido → preparado → entregado mostrando solo la siguiente transición válida', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarPedidos').mockResolvedValue([PEDIDO_RECIBIDO, PEDIDO_ENTREGADO]);

    const pedidoPreparado: Pedido = {
      ...PEDIDO_RECIBIDO,
      estado: 'preparado',
      historialEstados: [
        ...PEDIDO_RECIBIDO.historialEstados,
        { estado: 'preparado', fecha: '2026-12-08T15:00:00.000Z' },
      ],
      actualizadoEn: '2026-12-08T15:00:00.000Z',
    };
    const pedidoEntregadoNuevo: Pedido = {
      ...pedidoPreparado,
      estado: 'entregado',
      historialEstados: [
        ...pedidoPreparado.historialEstados,
        { estado: 'entregado', fecha: '2026-12-08T16:00:00.000Z' },
      ],
      actualizadoEn: '2026-12-08T16:00:00.000Z',
    };

    const cambiarSpy = vi
      .spyOn(apiCliente, 'cambiarEstadoPedido')
      .mockResolvedValueOnce(pedidoPreparado)
      .mockResolvedValueOnce(pedidoEntregadoNuevo);

    renderizarPedidos('cooperativa');

    const botonPreparado = await screen.findByRole('button', { name: /marcar preparado/i });
    expect(screen.queryByRole('button', { name: /marcar entregado/i })).not.toBeInTheDocument();
    expect(screen.getByText(/entrega completada/i)).toBeInTheDocument();

    await user.click(botonPreparado);

    expect(cambiarSpy).toHaveBeenNthCalledWith(1, 'ped-001', { estado: 'preparado' }, 'tok-coop');
    const botonEntregado = await screen.findByRole('button', { name: /marcar entregado/i });
    expect(screen.queryByRole('button', { name: /marcar preparado/i })).not.toBeInTheDocument();

    await user.click(botonEntregado);

    expect(cambiarSpy).toHaveBeenNthCalledWith(2, 'ped-001', { estado: 'entregado' }, 'tok-coop');
    expect(await screen.findByRole('status')).toHaveTextContent(/entregado/i);
  });

  it('muestra error 409 en role="alert" ante transición inválida en servidor', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarPedidos').mockResolvedValue([PEDIDO_RECIBIDO]);
    vi.spyOn(apiCliente, 'cambiarEstadoPedido').mockRejectedValue(
      new ErrorApi(409, 'Transición de estado inválida'),
    );

    renderizarPedidos('cooperativa');

    await user.click(await screen.findByRole('button', { name: /marcar preparado/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Transición de estado inválida');
  });

  it('muestra los pedidos al comprador sin botones de cambio de estado', async () => {
    vi.spyOn(apiCliente, 'listarPedidos').mockResolvedValue([PEDIDO_RECIBIDO]);

    renderizarPedidos('comprador');

    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /marcar preparado/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /marcar entregado/i })).not.toBeInTheDocument();
  });

  it('muestra estado de carga mientras obtiene los pedidos y luego renderiza la lista', async () => {
    let resolver: ((valor: Pedido[]) => void) | undefined;
    const promesa = new Promise<Pedido[]>((resolve) => {
      resolver = resolve;
    });
    vi.spyOn(apiCliente, 'listarPedidos').mockReturnValue(promesa);

    renderizarPedidos('cooperativa');

    expect(screen.getByRole('status')).toHaveTextContent(/cargando pedidos/i);
    resolver?.([PEDIDO_RECIBIDO]);
    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();
  });

  it('muestra estado vacío amigable cuando no hay pedidos', async () => {
    vi.spyOn(apiCliente, 'listarPedidos').mockResolvedValue([]);

    renderizarPedidos('cooperativa');

    expect(
      await screen.findByText(/todavía no llegaron pedidos para tu cooperativa/i),
    ).toBeInTheDocument();
  });
});
