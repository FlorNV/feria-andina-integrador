import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { apiCliente, ErrorApi } from '../../servicios/api';
import type { Pedido, Producto } from '../../tipos/api';
import type { RootState } from '../index';
import { cargarProductosCooperativaThunk } from './catalogoSlice';
import type { EstadoCarga } from './sesionSlice';

export interface ItemCarrito {
  productoId: string;
  nombre: string;
  precioUnitario: number;
  stockDisponible: number;
  cantidad: number;
}

export interface EstadoCarrito {
  cooperativaId: string | null;
  items: ItemCarrito[];
  estadoConfirmacion: EstadoCarga;
  errorConfirmacion: string | null;
  ultimoPedido: Pedido | null;
}

const estadoInicial: EstadoCarrito = {
  cooperativaId: null,
  items: [],
  estadoConfirmacion: 'inactivo',
  errorConfirmacion: null,
  ultimoPedido: null,
};

export const confirmarPedidoThunk = createAsyncThunk<
  Pedido,
  void,
  { state: RootState; rejectValue: string }
>('carrito/confirmarPedido', async (_arg, { getState, dispatch, rejectWithValue }) => {
  const { sesion, carrito } = getState();

  if (!sesion.token || !sesion.usuario) {
    return rejectWithValue('Iniciá sesión como comprador para confirmar tu pedido.');
  }

  if (sesion.usuario.rol !== 'comprador') {
    return rejectWithValue('Solo los usuarios con rol comprador pueden confirmar pedidos.');
  }

  if (!carrito.cooperativaId || carrito.items.length === 0) {
    return rejectWithValue('Agregá al menos un producto antes de confirmar el pedido.');
  }

  const cooperativaId = carrito.cooperativaId;

  try {
    const pedido = await apiCliente.crearPedido(
      {
        cooperativaId,
        items: carrito.items.map((item) => ({
          productoId: item.productoId,
          cantidad: item.cantidad,
        })),
      },
      sesion.token,
    );

    void dispatch(cargarProductosCooperativaThunk(cooperativaId));
    return pedido;
  } catch (error) {
    if (error instanceof ErrorApi) {
      if (error.status === 409) {
        void dispatch(cargarProductosCooperativaThunk(cooperativaId));
      }
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudo confirmar el pedido. Intentá nuevamente.');
  }
});

const carritoSlice = createSlice({
  name: 'carrito',
  initialState: estadoInicial,
  reducers: {
    agregarAlCarrito(state, action: PayloadAction<Producto>) {
      const producto = action.payload;
      if (producto.stock <= 0) {
        return;
      }

      state.errorConfirmacion = null;
      state.ultimoPedido = null;

      if (state.cooperativaId && state.cooperativaId !== producto.cooperativaId) {
        state.cooperativaId = producto.cooperativaId;
        state.items = [
          {
            productoId: producto.id,
            nombre: producto.nombre,
            precioUnitario: producto.precio,
            stockDisponible: producto.stock,
            cantidad: 1,
          },
        ];
        return;
      }

      state.cooperativaId = producto.cooperativaId;
      const existente = state.items.find((item) => item.productoId === producto.id);
      if (existente) {
        existente.stockDisponible = producto.stock;
        existente.precioUnitario = producto.precio;
        if (existente.cantidad < producto.stock) {
          existente.cantidad += 1;
        }
      } else {
        state.items.push({
          productoId: producto.id,
          nombre: producto.nombre,
          precioUnitario: producto.precio,
          stockDisponible: producto.stock,
          cantidad: 1,
        });
      }
    },
    actualizarCantidadCarrito(
      state,
      action: PayloadAction<{ productoId: string; cantidad: number }>,
    ) {
      const { productoId, cantidad } = action.payload;
      state.errorConfirmacion = null;

      if (cantidad <= 0) {
        state.items = state.items.filter((item) => item.productoId !== productoId);
        if (state.items.length === 0) {
          state.cooperativaId = null;
        }
        return;
      }

      const item = state.items.find((i) => i.productoId === productoId);
      if (item) {
        item.cantidad = Math.min(Math.floor(cantidad), item.stockDisponible);
      }
    },
    quitarDelCarrito(state, action: PayloadAction<string>) {
      state.errorConfirmacion = null;
      state.items = state.items.filter((item) => item.productoId !== action.payload);
      if (state.items.length === 0) {
        state.cooperativaId = null;
      }
    },
    vaciarCarrito(state) {
      state.cooperativaId = null;
      state.items = [];
      state.errorConfirmacion = null;
    },
    limpiarFeedbackCarrito(state) {
      state.errorConfirmacion = null;
      state.ultimoPedido = null;
      if (state.estadoConfirmacion !== 'cargando') {
        state.estadoConfirmacion = 'inactivo';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(confirmarPedidoThunk.pending, (state) => {
        state.estadoConfirmacion = 'cargando';
        state.errorConfirmacion = null;
        state.ultimoPedido = null;
      })
      .addCase(confirmarPedidoThunk.fulfilled, (state, action) => {
        state.estadoConfirmacion = 'exito';
        state.ultimoPedido = action.payload;
        state.items = [];
        state.cooperativaId = null;
        state.errorConfirmacion = null;
      })
      .addCase(confirmarPedidoThunk.rejected, (state, action) => {
        state.estadoConfirmacion = 'error';
        state.errorConfirmacion = action.payload ?? 'No se pudo confirmar el pedido.';
      });
  },
});

export const {
  agregarAlCarrito,
  actualizarCantidadCarrito,
  quitarDelCarrito,
  vaciarCarrito,
  limpiarFeedbackCarrito,
} = carritoSlice.actions;

export const carritoReducer = carritoSlice.reducer;

// Selectores base y derivados
export const seleccionarItemsCarrito = (state: RootState) => state.carrito.items;
export const seleccionarCooperativaCarrito = (state: RootState) => state.carrito.cooperativaId;
export const seleccionarEstadoConfirmacion = (state: RootState) =>
  state.carrito.estadoConfirmacion;
export const seleccionarErrorConfirmacion = (state: RootState) =>
  state.carrito.errorConfirmacion;
export const seleccionarUltimoPedido = (state: RootState) => state.carrito.ultimoPedido;

export const seleccionarCantidadTotalCarrito = createSelector(
  [seleccionarItemsCarrito],
  (items) => items.reduce((acum, item) => acum + item.cantidad, 0),
);

export const seleccionarTotalCarrito = createSelector(
  [seleccionarItemsCarrito],
  (items) =>
    Math.round(
      items.reduce((acum, item) => acum + item.precioUnitario * item.cantidad, 0) * 100,
    ) / 100,
);
