import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { apiCliente, ErrorApi } from '../../servicios/api';
import type { Cooperativa, Producto, ProductoInput, ProductoUpdate } from '../../tipos/api';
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
  estadoMutacion: EstadoCarga;
  errorMutacion: string | null;
  mensajeExito: string | null;
}

const estadoInicial: EstadoCatalogo = {
  cooperativas: [],
  cooperativaSeleccionadaId: null,
  estadoCooperativas: 'inactivo',
  errorCooperativas: null,
  productos: [],
  estadoProductos: 'inactivo',
  errorProductos: null,
  estadoMutacion: 'inactivo',
  errorMutacion: null,
  mensajeExito: null,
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

export const crearProductoThunk = createAsyncThunk<
  Producto,
  ProductoInput,
  { state: RootState; rejectValue: string }
>('catalogo/crearProducto', async (datos, { getState, rejectWithValue }) => {
  const token = getState().sesion.token;
  if (!token) {
    return rejectWithValue('Tenés que iniciar sesión como cooperativa.');
  }

  try {
    return await apiCliente.crearProducto(datos, token);
  } catch (error) {
    if (error instanceof ErrorApi) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudo publicar el producto.');
  }
});

export const modificarProductoThunk = createAsyncThunk<
  Producto,
  { id: string; datos: ProductoUpdate },
  { state: RootState; rejectValue: string }
>('catalogo/modificarProducto', async ({ id, datos }, { getState, rejectWithValue }) => {
  const token = getState().sesion.token;
  if (!token) {
    return rejectWithValue('Tenés que iniciar sesión como cooperativa.');
  }

  try {
    return await apiCliente.modificarProducto(id, datos, token);
  } catch (error) {
    if (error instanceof ErrorApi) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudo actualizar el producto.');
  }
});

export const eliminarProductoThunk = createAsyncThunk<
  string,
  string,
  { state: RootState; rejectValue: string }
>('catalogo/eliminarProducto', async (id, { getState, rejectWithValue }) => {
  const token = getState().sesion.token;
  if (!token) {
    return rejectWithValue('Tenés que iniciar sesión como cooperativa.');
  }

  try {
    await apiCliente.eliminarProducto(id, token);
    return id;
  } catch (error) {
    if (error instanceof ErrorApi) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudo eliminar el producto.');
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
    limpiarFeedbackMutacion(state) {
      state.errorMutacion = null;
      state.mensajeExito = null;
      if (state.estadoMutacion === 'error' || state.estadoMutacion === 'exito') {
        state.estadoMutacion = 'inactivo';
      }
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
      })
      .addCase(crearProductoThunk.pending, (state) => {
        state.estadoMutacion = 'cargando';
        state.errorMutacion = null;
        state.mensajeExito = null;
      })
      .addCase(crearProductoThunk.fulfilled, (state, action) => {
        state.estadoMutacion = 'exito';
        state.productos.push(action.payload);
        state.mensajeExito = 'Producto publicado correctamente.';
      })
      .addCase(crearProductoThunk.rejected, (state, action) => {
        state.estadoMutacion = 'error';
        state.errorMutacion = action.payload ?? 'Error al publicar producto.';
      })
      .addCase(modificarProductoThunk.pending, (state) => {
        state.estadoMutacion = 'cargando';
        state.errorMutacion = null;
        state.mensajeExito = null;
      })
      .addCase(modificarProductoThunk.fulfilled, (state, action) => {
        state.estadoMutacion = 'exito';
        const indice = state.productos.findIndex((p) => p.id === action.payload.id);
        if (indice !== -1) {
          state.productos[indice] = action.payload;
        }
        state.mensajeExito = 'Producto actualizado correctamente.';
      })
      .addCase(modificarProductoThunk.rejected, (state, action) => {
        state.estadoMutacion = 'error';
        state.errorMutacion = action.payload ?? 'Error al actualizar producto.';
      })
      .addCase(eliminarProductoThunk.pending, (state) => {
        state.estadoMutacion = 'cargando';
        state.errorMutacion = null;
        state.mensajeExito = null;
      })
      .addCase(eliminarProductoThunk.fulfilled, (state, action) => {
        state.estadoMutacion = 'exito';
        state.productos = state.productos.filter((p) => p.id !== action.payload);
        state.mensajeExito = 'Producto dado de baja del catálogo.';
      })
      .addCase(eliminarProductoThunk.rejected, (state, action) => {
        state.estadoMutacion = 'error';
        state.errorMutacion = action.payload ?? 'Error al eliminar producto.';
      });
  },
});

export const { seleccionarCooperativa, limpiarFeedbackMutacion } = catalogoSlice.actions;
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
export const seleccionarEstadoMutacion = (state: RootState) => state.catalogo.estadoMutacion;
export const seleccionarErrorMutacion = (state: RootState) => state.catalogo.errorMutacion;
export const seleccionarMensajeExito = (state: RootState) => state.catalogo.mensajeExito;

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
