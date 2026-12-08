import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { apiCliente, ErrorApi } from '../servicios/api';
import { crearStore } from '../store';
import { establecerSesion } from '../store/slices/sesionSlice';
import type { Producto } from '../tipos/api';

const PRODUCTO_INICIAL: Producto = {
  id: 'prod-manos-1',
  cooperativaId: 'coop-manos',
  nombre: 'Bufanda de llama',
  descripcion: 'Tejido artesanal',
  precio: 15000,
  stock: 10,
  activo: true,
  creadoEn: '2026-01-01T00:00:00.000Z',
  actualizadoEn: '2026-01-01T00:00:00.000Z',
};

function crearStoreCooperativa() {
  const store = crearStore();
  store.dispatch(
    establecerSesion({
      token: 'tok-coop-manos',
      usuario: {
        id: 'user-coop-manos',
        nombre: 'Rosa Vilte',
        email: 'rosa@manosdelaquebrada.com',
        rol: 'cooperativa',
        cooperativaId: 'coop-manos',
      },
    }),
  );
  return store;
}

function renderizarAbm(store = crearStoreCooperativa()) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter
          initialEntries={['/panel/productos']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </MemoryRouter>
      </Provider>,
    ),
  };
}

describe('RF2 Front · AbmProductosPagina', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('valida en UI nombre obligatorio, precio >= 0 y stock entero >= 0 sin llamar a la API', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarProductosDeCooperativa').mockResolvedValue([PRODUCTO_INICIAL]);
    const crearSpy = vi.spyOn(apiCliente, 'crearProducto');

    renderizarAbm();
    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/precio/i), '-100');
    await user.type(screen.getByLabelText(/stock disponible/i), '2.5');
    await user.click(screen.getByRole('button', { name: /publicar producto/i }));

    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(screen.getByLabelText(/nombre del producto/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/precio/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/stock disponible/i)).toHaveAttribute('aria-invalid', 'true');
    expect(crearSpy).not.toHaveBeenCalled();
  });

  it('permite crear un nuevo producto y lo agrega a la lista con su badge de stock', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarProductosDeCooperativa').mockResolvedValue([PRODUCTO_INICIAL]);
    const crearSpy = vi.spyOn(apiCliente, 'crearProducto').mockResolvedValue({
      id: 'prod-manos-nuevo',
      cooperativaId: 'coop-manos',
      nombre: 'Chalina andina',
      descripcion: 'Lana fina',
      precio: 19000,
      stock: 4,
      activo: true,
      creadoEn: '2026-01-02T00:00:00.000Z',
      actualizadoEn: '2026-01-02T00:00:00.000Z',
    });

    renderizarAbm();
    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/nombre del producto/i), 'Chalina andina');
    await user.type(screen.getByLabelText(/descripción/i), 'Lana fina');
    await user.type(screen.getByLabelText(/precio/i), '19000');
    await user.type(screen.getByLabelText(/stock disponible/i), '4');
    await user.click(screen.getByRole('button', { name: /publicar producto/i }));

    expect(crearSpy).toHaveBeenCalledWith(
      { nombre: 'Chalina andina', descripcion: 'Lana fina', precio: 19000, stock: 4 },
      'tok-coop-manos',
    );
    expect(await screen.findByText('Chalina andina')).toBeInTheDocument();
    expect(screen.getByText('Poco stock (4)')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/publicado correctamente/i);
  });

  it('permite editar un producto existente y actualizar su stock', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarProductosDeCooperativa').mockResolvedValue([PRODUCTO_INICIAL]);
    const modSpy = vi.spyOn(apiCliente, 'modificarProducto').mockResolvedValue({
      ...PRODUCTO_INICIAL,
      nombre: 'Bufanda de llama XL',
      precio: 18000,
      stock: 0,
    });

    renderizarAbm();
    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^editar$/i }));

    const inputNombre = screen.getByLabelText(/nombre del producto/i);
    const inputPrecio = screen.getByLabelText(/precio/i);
    const inputStock = screen.getByLabelText(/stock disponible/i);

    await user.clear(inputNombre);
    await user.type(inputNombre, 'Bufanda de llama XL');
    await user.clear(inputPrecio);
    await user.type(inputPrecio, '18000');
    await user.clear(inputStock);
    await user.type(inputStock, '0');
    await user.click(screen.getByRole('button', { name: /guardar cambios/i }));

    expect(modSpy).toHaveBeenCalledWith(
      'prod-manos-1',
      {
        nombre: 'Bufanda de llama XL',
        descripcion: 'Tejido artesanal',
        precio: 18000,
        stock: 0,
      },
      'tok-coop-manos',
    );
    expect(await screen.findByText('Bufanda de llama XL')).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
  });

  it('exige confirmación antes de eliminar y quita el producto tras confirmar', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarProductosDeCooperativa').mockResolvedValue([PRODUCTO_INICIAL]);
    const delSpy = vi.spyOn(apiCliente, 'eliminarProducto').mockResolvedValue(undefined);

    renderizarAbm();
    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^eliminar$/i }));
    expect(delSpy).not.toHaveBeenCalled();

    const grupoConfirmar = screen.getByRole('group', { name: /confirmar baja de bufanda de llama/i });
    await user.click(within(grupoConfirmar).getByRole('button', { name: /confirmar baja/i }));

    expect(delSpy).toHaveBeenCalledWith('prod-manos-1', 'tok-coop-manos');
    expect(await screen.findByText(/todavía no tenés productos publicados/i)).toBeInTheDocument();
  });

  it('muestra error 403/404 del servidor en role="alert" cuando falla una operación', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarProductosDeCooperativa').mockResolvedValue([PRODUCTO_INICIAL]);
    vi.spyOn(apiCliente, 'eliminarProducto').mockRejectedValue(
      new ErrorApi(403, 'No tenés permisos sobre productos de otra cooperativa'),
    );

    renderizarAbm();
    expect(await screen.findByText('Bufanda de llama')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^eliminar$/i }));
    await user.click(screen.getByRole('button', { name: /confirmar baja/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No tenés permisos sobre productos de otra cooperativa');
  });

  it('bloquea la gestión si la sesión activa tiene rol comprador', () => {
    const store = crearStore();
    store.dispatch(
      establecerSesion({
        token: 'tok-comp',
        usuario: {
          id: 'user-comprador-1',
          nombre: 'Lucía Gómez',
          email: 'lucia@comprador.com',
          rol: 'comprador',
        },
      }),
    );

    renderizarAbm(store);

    expect(
      screen.getByRole('heading', { level: 1, name: /acceso exclusivo para cooperativas/i }),
    ).toBeInTheDocument();
  });
});
