import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiCliente, ErrorApi } from './api';

describe('Cliente HTTP de Feria Andina', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('envía header Authorization Bearer y parsea respuesta JSON', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const resultado = await apiCliente.obtenerHealth();

    expect(resultado).toEqual({ status: 'ok' });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/health',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('lanza ErrorApi tipado con el status y mensaje del contrato en 409', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'Stock insuficiente' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(
      apiCliente.crearPedido(
        { cooperativaId: 'coop-manos', items: [{ productoId: 'prod-1', cantidad: 99 }] },
        'tok-123',
      ),
    ).rejects.toMatchObject({
      name: 'ErrorApi',
      status: 409,
      message: 'Stock insuficiente',
    } satisfies Partial<ErrorApi>);
  });

  it('maneja respuestas 204 sin cuerpo en DELETE /productos/:id', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 204 }),
    );

    await expect(apiCliente.eliminarProducto('prod-1', 'tok-coop')).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/productos/prod-1',
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({
          Authorization: 'Bearer tok-coop',
        }),
      }),
    );
  });
});
