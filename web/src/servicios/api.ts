import type {
  Cooperativa,
  ErrorResponse,
  HealthResponse,
  LoginRequest,
  LoginResponse,
  Pedido,
  PedidoEstadoInput,
  PedidoInput,
  Producto,
  ProductoInput,
  ProductoUpdate,
  Usuario,
  VentasResponse,
} from '../tipos/api';

const URL_BASE_DEFAULT = 'http://localhost:3000';

export function obtenerUrlBaseApi(): string {
  const desdeEnv = import.meta.env.VITE_API_URL as string | undefined;
  return (desdeEnv && desdeEnv.trim().length > 0 ? desdeEnv : URL_BASE_DEFAULT).replace(/\/+$/, '');
}

export class ErrorApi extends Error {
  readonly status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
  }
}

interface OpcionesPeticion {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

function esErrorResponse(valor: unknown): valor is ErrorResponse {
  return (
    typeof valor === 'object' &&
    valor !== null &&
    'error' in valor &&
    typeof (valor as Record<string, unknown>).error === 'string'
  );
}

async function leerJsonSeguro(respuesta: Response): Promise<unknown> {
  const texto = await respuesta.text();
  if (!texto) {
    return undefined;
  }
  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return undefined;
  }
}

export async function peticionApi<T>(
  ruta: string,
  opciones: OpcionesPeticion = {},
): Promise<T> {
  const { method = 'GET', body, token, signal } = opciones;
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${obtenerUrlBaseApi()}${ruta}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor de Feria Andina.');
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  const datos = await leerJsonSeguro(respuesta);

  if (!respuesta.ok) {
    const mensaje = esErrorResponse(datos)
      ? datos.error
      : `Error inesperado del servidor (${respuesta.status}).`;
    throw new ErrorApi(respuesta.status, mensaje);
  }

  return datos as T;
}

export const apiCliente = {
  obtenerHealth: (signal?: AbortSignal) =>
    peticionApi<HealthResponse>('/health', { signal }),

  iniciarSesion: (credenciales: LoginRequest) =>
    peticionApi<LoginResponse>('/auth/login', {
      method: 'POST',
      body: credenciales,
    }),

  obtenerUsuarioActual: (token: string) =>
    peticionApi<Usuario>('/auth/me', { token }),

  listarCooperativas: (signal?: AbortSignal) =>
    peticionApi<Cooperativa[]>('/cooperativas', { signal }),

  listarProductosDeCooperativa: (cooperativaId: string, signal?: AbortSignal) =>
    peticionApi<Producto[]>(`/cooperativas/${encodeURIComponent(cooperativaId)}/productos`, {
      signal,
    }),

  crearProducto: (datos: ProductoInput, token: string) =>
    peticionApi<Producto>('/productos', {
      method: 'POST',
      body: datos,
      token,
    }),

  modificarProducto: (id: string, datos: ProductoUpdate, token: string) =>
    peticionApi<Producto>(`/productos/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: datos,
      token,
    }),

  eliminarProducto: (id: string, token: string) =>
    peticionApi<void>(`/productos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    }),

  crearPedido: (datos: PedidoInput, token: string) =>
    peticionApi<Pedido>('/pedidos', {
      method: 'POST',
      body: datos,
      token,
    }),

  listarPedidos: (token: string, signal?: AbortSignal) =>
    peticionApi<Pedido[]>('/pedidos', { token, signal }),

  cambiarEstadoPedido: (id: string, datos: PedidoEstadoInput, token: string) =>
    peticionApi<Pedido>(`/pedidos/${encodeURIComponent(id)}/estado`, {
      method: 'PATCH',
      body: datos,
      token,
    }),

  obtenerVentas: (
    token: string,
    filtros?: { desde?: string; hasta?: string },
    signal?: AbortSignal,
  ) => {
    const params = new URLSearchParams();
    if (filtros?.desde) params.set('desde', filtros.desde);
    if (filtros?.hasta) params.set('hasta', filtros.hasta);
    const query = params.toString();
    return peticionApi<VentasResponse>(`/ventas${query ? `?${query}` : ''}`, {
      token,
      signal,
    });
  },
};
