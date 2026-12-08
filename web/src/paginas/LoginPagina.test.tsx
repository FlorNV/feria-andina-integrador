import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { apiCliente, ErrorApi } from '../servicios/api';
import { crearStore } from '../store';
import type { LoginResponse } from '../tipos/api';

function renderizarLogin(rutaInicial = '/ingresar', store = crearStore()) {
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

describe('RF1 Front · LoginPagina y navegación por rol', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('valida campos requeridos y formato de email mostrando errores accesibles sin llamar a la API', async () => {
    const user = userEvent.setup();
    const loginSpy = vi.spyOn(apiCliente, 'iniciarSesion');

    renderizarLogin();

    await user.click(screen.getByRole('button', { name: /^ingresar$/i }));

    const alertas = screen.getAllByRole('alert');
    expect(alertas).toHaveLength(2);
    expect(screen.getByLabelText(/correo electrónico/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/contraseña/i)).toHaveAttribute('aria-invalid', 'true');
    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('inicia sesión como cooperativa mostrando estado de carga y redirige a su panel', async () => {
    const user = userEvent.setup();
    let resolverLogin: ((valor: LoginResponse) => void) | undefined;
    const promesaLogin = new Promise<LoginResponse>((resolve) => {
      resolverLogin = resolve;
    });

    const loginSpy = vi.spyOn(apiCliente, 'iniciarSesion').mockReturnValue(promesaLogin);

    const { store } = renderizarLogin();

    await user.type(screen.getByLabelText(/correo electrónico/i), 'rosa@manosdelaquebrada.com');
    await user.type(screen.getByLabelText(/contraseña/i), 'clave-demo');
    await user.click(screen.getByRole('button', { name: /^ingresar$/i }));

    expect(screen.getByRole('button', { name: /ingresando/i })).toBeDisabled();
    expect(loginSpy).toHaveBeenCalledWith({
      email: 'rosa@manosdelaquebrada.com',
      password: 'clave-demo',
    });

    resolverLogin?.({
      token: 'tok-coop-1',
      usuario: {
        id: 'user-coop-manos',
        nombre: 'Rosa Vilte',
        email: 'rosa@manosdelaquebrada.com',
        rol: 'cooperativa',
        cooperativaId: 'coop-manos',
      },
    });

    expect(
      await screen.findByRole('heading', { level: 1, name: /hola, rosa vilte/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/sesión activa como cooperativa/i)).toBeInTheDocument();
    expect(store.getState().sesion.estado).toBe('exito');
    expect(store.getState().sesion.token).toBe('tok-coop-1');
  });

  it('inicia sesión como comprador y muestra la vista de comprador', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'iniciarSesion').mockResolvedValue({
      token: 'tok-comp-1',
      usuario: {
        id: 'user-comprador-1',
        nombre: 'Lucía Gómez',
        email: 'lucia@comprador.com',
        rol: 'comprador',
      },
    });

    renderizarLogin();

    await user.type(screen.getByLabelText(/correo electrónico/i), 'lucia@comprador.com');
    await user.type(screen.getByLabelText(/contraseña/i), 'clave-demo');
    await user.click(screen.getByRole('button', { name: /^ingresar$/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /hola, lucía gómez/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/sesión activa como comprador/i)).toBeInTheDocument();
  });

  it('muestra error 401 accesible en role="alert" cuando las credenciales son inválidas y lo limpia al editar', async () => {
    const user = userEvent.setup();
    vi.spyOn(apiCliente, 'iniciarSesion').mockRejectedValue(
      new ErrorApi(401, 'Credenciales inválidas'),
    );

    const { store } = renderizarLogin();

    await user.type(screen.getByLabelText(/correo electrónico/i), 'rosa@manosdelaquebrada.com');
    await user.type(screen.getByLabelText(/contraseña/i), 'equivocada');
    await user.click(screen.getByRole('button', { name: /^ingresar$/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Credenciales inválidas');
    expect(store.getState().sesion.estado).toBe('error');

    await user.type(screen.getByLabelText(/contraseña/i), '1');
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  it('redirige a /ingresar si se intenta abrir /panel sin sesión activa', () => {
    renderizarLogin('/panel');

    expect(
      screen.getByRole('heading', { level: 1, name: /ingresar a feria andina/i }),
    ).toBeInTheDocument();
  });
});
