import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { apiCliente } from './servicios/api';
import { crearStore } from './store';
import { establecerSesion } from './store/slices/sesionSlice';

function renderizarApp(rutaInicial = '/', store = crearStore()) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter
          initialEntries={[rutaInicial]}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </MemoryRouter>
      </Provider>,
    ),
  };
}

describe('App base de Feria Andina', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renderiza landmarks accesibles y permite navegar a Ingresar', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarCooperativas').mockResolvedValue([]);

    renderizarApp('/');

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /navegación principal/i })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /catálogo de la feria/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /^ingresar$/i }));

    expect(
      screen.getByRole('heading', { level: 1, name: /ingresar a feria andina/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /volver al catálogo público/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /catálogo de la feria/i }),
    ).toBeInTheDocument();
  });

  it('muestra la navegación por rol cuando hay sesión activa y permite cerrarla', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'listarCooperativas').mockResolvedValue([]);

    const store = crearStore();
    store.dispatch(
      establecerSesion({
        token: 'token-demo',
        usuario: {
          id: 'user-coop-manos',
          nombre: 'Rosa Vilte',
          email: 'rosa@manosdelaquebrada.com',
          rol: 'cooperativa',
          cooperativaId: 'coop-manos',
        },
      }),
    );

    renderizarApp('/', store);

    const enlacePanel = screen.getByRole('link', { name: /^mi cooperativa$/i });
    await user.click(enlacePanel);

    expect(screen.getByRole('heading', { level: 1, name: /hola, rosa vilte/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /salir/i }));

    expect(store.getState().sesion.usuario).toBeNull();
    expect(screen.getByRole('link', { name: /^ingresar$/i })).toBeInTheDocument();
  });
});
