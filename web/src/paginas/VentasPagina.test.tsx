import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { apiCliente, ErrorApi } from '../servicios/api';
import { crearStore } from '../store';
import { establecerSesion } from '../store/slices/sesionSlice';
import type { VentasResponse } from '../tipos/api';

const VENTAS_MOCK: VentasResponse = {
  porProducto: [
    { productoId: 'prod-1', nombre: 'Bufanda de llama', cantidad: 3, total: 45000 },
    { productoId: 'prod-2', nombre: 'Gorro de oveja', cantidad: 2, total: 17000 },
  ],
  porMes: [
    { mes: '2026-11', cantidad: 2, total: 17000 },
    { mes: '2026-12', cantidad: 3, total: 45000 },
  ],
};

function renderizarVentas(rol: 'cooperativa' | 'comprador' = 'cooperativa') {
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
          initialEntries={['/panel/ventas']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </MemoryRouter>
      </Provider>,
    ),
  };
}

describe('RF5 Front · VentasPagina', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra estado de carga mientras obtiene ventas y luego muestra totales y desgloses', async () => {
    let resolver: ((valor: VentasResponse) => void) | undefined;
    const promesa = new Promise<VentasResponse>((resolve) => {
      resolver = resolve;
    });
    vi.spyOn(apiCliente, 'obtenerVentas').mockReturnValue(promesa);

    renderizarVentas('cooperativa');

    expect(screen.getByRole('status')).toHaveTextContent(/cargando resumen de ventas/i);
    resolver?.(VENTAS_MOCK);

    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();
    expect(screen.getByText('Gorro de oveja')).toBeInTheDocument();
    expect(screen.getByText(/noviembre 2026/i)).toBeInTheDocument();
    expect(screen.getByText(/diciembre 2026/i)).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('filtra por rango de fechas y valida rango invertido antes de llamar a la API', async () => {
    const user = userEvent.setup();
    const ventasSpy = vi.spyOn(apiCliente, 'obtenerVentas').mockResolvedValue(VENTAS_MOCK);

    renderizarVentas('cooperativa');
    await screen.findByText('Bufanda de llama');

    const inputDesde = screen.getByLabelText(/desde/i);
    const inputHasta = screen.getByLabelText(/hasta/i);

    // Rango invertido
    await user.type(inputDesde, '2026-12-10');
    await user.type(inputHasta, '2026-12-01');
    await user.click(screen.getByRole('button', { name: /^filtrar$/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/no puede ser anterior/i);
    expect(ventasSpy).toHaveBeenCalledTimes(1);

    // Rango válido
    await user.clear(inputHasta);
    await user.type(inputHasta, '2026-12-31');
    await user.click(screen.getByRole('button', { name: /^filtrar$/i }));

    expect(ventasSpy).toHaveBeenLastCalledWith('tok-coop', {
      desde: '2026-12-10',
      hasta: '2026-12-31',
    });
  });

  it('muestra estado vacío amigable cuando no hay ventas en el período', async () => {
    vi.spyOn(apiCliente, 'obtenerVentas').mockResolvedValue({
      porProducto: [],
      porMes: [],
    });

    renderizarVentas('cooperativa');

    expect(
      await screen.findByText(/no se registraron ventas entregadas en el período seleccionado/i),
    ).toBeInTheDocument();
  });

  it('muestra error 400 del servidor en role="alert"', async () => {
    vi.spyOn(apiCliente, 'obtenerVentas').mockRejectedValue(
      new ErrorApi(400, 'El parámetro desde debe tener formato YYYY-MM-DD'),
    );

    renderizarVentas('cooperativa');

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(/YYYY-MM-DD/i);
  });

  it('bloquea el acceso a usuarios con rol comprador', () => {
    renderizarVentas('comprador');

    expect(
      screen.getByRole('heading', { level: 1, name: /panel exclusivo para cooperativas/i }),
    ).toBeInTheDocument();
  });
});
