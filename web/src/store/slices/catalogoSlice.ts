import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { apiCliente, ErrorApi } from '../../servicios/api';
import type { Cooperativa, Producto } from '../../tipos/api';
import type { RootState } from '../index';
import type { EstadoCarga } from './sesionSlice';

export interface EstadoCatalogo {
  cooperativas: Cooperativa[];
  cooperativaSeleccionadaId: string | null;
  estadoCooperativas: EstadoCarga;
  errorCooperativas: string | null;
  productos: Producto[];
  estadoProductos: EstadoCarga;
  errorProductos: string | null;
}

const estadoInicial: EstadoCatalogo = {
  cooperativas: [],
  cooperativaSeleccionadaId: null,
  estadoCooperativas: 'inactivo',
  errorCooperativas: null,
  productos: [],
  estadoProductos: 'inactivo',
  errorProductos: null,
};

export const cargarCooperativasThunk = createAsyncThunk<
  Cooperativa[],
  void,
  { rejectValue: string }
>('catalogo/cargarCooperativas', async (_arg, { rejectWithValue }) => {
  try {
    return await apiCliente.listarCooperativas();
  } catch (error) {
    if (error instanceof ErrorApi) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudieron cargar las cooperativas.');
  }
});

export const cargarProductosCooperativaThunk = createAsyncThunk<
  Producto[],
  string,
  { rejectValue: string }
>('catalogo/cargarProductosCooperativa', async (cooperativaId, { rejectWithValue }) => {
  try {
    return await apiCliente.listarProductosDeCooperativa(cooperativaId);
  } catch (error) {
    if (error instanceof ErrorApi) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudo cargar el catálogo de productos.');
  }
});

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState: estadoInicial,
  reducers: {
    seleccionarCooperativa(state, action: PayloadAction<string>) {
      state.cooperativaSeleccionadaId = action.payload;
      state.errorProductos = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarCooperativasThunk.pending, (state) => {
        state.estadoCooperativas = 'cargando';
        state.errorCooperativas = null;
      })
      .addCase(cargarCooperativasThunk.fulfilled, (state, action) => {
        state.estadoCooperativas = 'exito';
        state.cooperativas = action.payload;
        if (!state.cooperativaSeleccionadaId && action.payload.length > 0) {
          const primera = action.payload[0];
          if (primera) {
            state.cooperativaSeleccionadaId = primera.id;
          }
        }
      })
      .addCase(cargarCooperativasThunk.rejected, (state, action) => {
        state.estadoCooperativas = 'error';
        state.errorCooperativas = action.payload ?? 'Error al cargar cooperativas.';
      })
      .addCase(cargarProductosCooperativaThunk.pending, (state) => {
        state.estadoProductos = 'cargando';
        state.errorProductos = null;
      })
      .addCase(cargarProductosCooperativaThunk.fulfilled, (state, action) => {
        state.estadoProductos = 'exito';
        state.productos = action.payload;
      })
      .addCase(cargarProductosCooperativaThunk.rejected, (state, action) => {
        state.estadoProductos = 'error';
        state.productos = [];
        state.errorProductos = action.payload ?? 'Error al cargar productos.';
      });
  },
});

export const { seleccionarCooperativa } = catalogoSlice.actions;
export const catalogoReducer = catalogoSlice.reducer;

// Selectores base y derivados
export const seleccionarCooperativas = (state: RootState) => state.catalogo.cooperativas;
export const seleccionarCooperativaId = (state: RootState) =>
  state.catalogo.cooperativaSeleccionadaId;
export const seleccionarEstadoCooperativas = (state: RootState) =>
  state.catalogo.estadoCooperativas;
export const seleccionarErrorCooperativas = (state: RootState) =>
  state.catalogo.errorCooperativas;
export const seleccionarProductos = (state: RootState) => state.catalogo.productos;
export const seleccionarEstadoProductos = (state: RootState) => state.catalogo.estadoProductos;
export const seleccionarErrorProductos = (state: RootState) => state.catalogo.errorProductos;

export const seleccionarCooperativaActiva = createSelector(
  [seleccionarCooperativas, seleccionarCooperativaId],
  (cooperativas, seleccionadaId) =>
    cooperativas.find((coop) => coop.id === seleccionadaId) ?? null,
);

export const seleccionarResumenCatalogo = createSelector(
  [seleccionarProductos],
  (productos) => {
    let disponibles = 0;
    let pocoStock = 0;
    let sinStock = 0;

    for (const producto of productos) {
      if (producto.stock === 0) {
        sinStock += 1;
      } else if (producto.stock <= 5) {
        pocoStock += 1;
      } else {
        disponibles += 1;
      }
    }

    return {
      total: productos.length,
      disponibles,
      pocoStock,
      sinStock,
    };
  },
);
