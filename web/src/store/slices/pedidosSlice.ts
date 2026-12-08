import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { apiCliente, ErrorApi } from '../../servicios/api';
import type { EstadoPedidoSiguiente, Pedido } from '../../tipos/api';
import type { RootState } from '../index';
import type { EstadoCarga } from './sesionSlice';

export interface EstadoPedidos {
  pedidos: Pedido[];
  estadoCarga: EstadoCarga;
  errorCarga: string | null;
  actualizandoPedidoId: string | null;
  errorCambioEstado: string | null;
  mensajeExito: string | null;
}

const estadoInicial: EstadoPedidos = {
  pedidos: [],
  estadoCarga: 'inactivo',
  errorCarga: null,
  actualizandoPedidoId: null,
  errorCambioEstado: null,
  mensajeExito: null,
};

export const cargarPedidosThunk = createAsyncThunk<
  Pedido[],
  void,
  { state: RootState; rejectValue: string }
>('pedidos/cargar', async (_arg, { getState, rejectWithValue }) => {
  const token = getState().sesion.token;
  if (!token) {
    return rejectWithValue('Iniciá sesión para ver los pedidos.');
  }

  try {
    return await apiCliente.listarPedidos(token);
  } catch (error) {
    if (error instanceof ErrorApi) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudieron cargar los pedidos.');
  }
});

export const cambiarEstadoPedidoThunk = createAsyncThunk<
  Pedido,
  { id: string; estado: EstadoPedidoSiguiente },
  { state: RootState; rejectValue: string }
>('pedidos/cambiarEstado', async ({ id, estado }, { getState, dispatch, rejectWithValue }) => {
  const token = getState().sesion.token;
  if (!token) {
    return rejectWithValue('Iniciá sesión como cooperativa para actualizar pedidos.');
  }

  try {
    return await apiCliente.cambiarEstadoPedido(id, { estado }, token);
  } catch (error) {
    if (error instanceof ErrorApi) {
      if (error.status === 409) {
        void dispatch(cargarPedidosThunk());
      }
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudo actualizar el estado del pedido.');
  }
});

const pedidosSlice = createSlice({
  name: 'pedidos',
  initialState: estadoInicial,
  reducers: {
    limpiarFeedbackPedidos(state) {
      state.errorCambioEstado = null;
      state.mensajeExito = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarPedidosThunk.pending, (state) => {
        state.estadoCarga = 'cargando';
        state.errorCarga = null;
      })
      .addCase(cargarPedidosThunk.fulfilled, (state, action) => {
        state.estadoCarga = 'exito';
        state.pedidos = action.payload;
      })
      .addCase(cargarPedidosThunk.rejected, (state, action) => {
        state.estadoCarga = 'error';
        state.errorCarga = action.payload ?? 'Error al cargar pedidos.';
      })
      .addCase(cambiarEstadoPedidoThunk.pending, (state, action) => {
        state.actualizandoPedidoId = action.meta.arg.id;
        state.errorCambioEstado = null;
        state.mensajeExito = null;
      })
      .addCase(cambiarEstadoPedidoThunk.fulfilled, (state, action) => {
        state.actualizandoPedidoId = null;
        const indice = state.pedidos.findIndex((p) => p.id === action.payload.id);
        if (indice !== -1) {
          state.pedidos[indice] = action.payload;
        }
        state.mensajeExito = `Pedido actualizado a estado "${action.payload.estado}".`;
      })
      .addCase(cambiarEstadoPedidoThunk.rejected, (state, action) => {
        state.actualizandoPedidoId = null;
        state.errorCambioEstado = action.payload ?? 'No se pudo cambiar el estado del pedido.';
      });
  },
});

export const { limpiarFeedbackPedidos } = pedidosSlice.actions;
export const pedidosReducer = pedidosSlice.reducer;

// Selectores base y derivados
export const seleccionarPedidos = (state: RootState) => state.pedidos.pedidos;
export const seleccionarEstadoCargaPedidos = (state: RootState) => state.pedidos.estadoCarga;
export const seleccionarErrorCargaPedidos = (state: RootState) => state.pedidos.errorCarga;
export const seleccionarActualizandoPedidoId = (state: RootState) =>
  state.pedidos.actualizandoPedidoId;
export const seleccionarErrorCambioEstado = (state: RootState) =>
  state.pedidos.errorCambioEstado;
export const seleccionarMensajeExitoPedidos = (state: RootState) => state.pedidos.mensajeExito;

export const seleccionarPedidosOrdenados = createSelector([seleccionarPedidos], (pedidos) =>
  [...pedidos].sort((a, b) => b.creadoEn.localeCompare(a.creadoEn)),
);

export const seleccionarConteoPorEstado = createSelector([seleccionarPedidos], (pedidos) => {
  let recibidos = 0;
  let preparados = 0;
  let entregados = 0;

  for (const pedido of pedidos) {
    if (pedido.estado === 'recibido') recibidos += 1;
    else if (pedido.estado === 'preparado') preparados += 1;
    else entregados += 1;
  }

  return { recibidos, preparados, entregados };
});
