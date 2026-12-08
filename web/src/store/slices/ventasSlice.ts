import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { apiCliente, ErrorApi } from '../../servicios/api';
import type { VentaMes, VentaProducto, VentasResponse } from '../../tipos/api';
import type { RootState } from '../index';
import type { EstadoCarga } from './sesionSlice';

export interface FiltroPeriodoVentas {
  desde?: string;
  hasta?: string;
}

export interface EstadoVentas {
  porProducto: VentaProducto[];
  porMes: VentaMes[];
  estado: EstadoCarga;
  error: string | null;
}

const estadoInicial: EstadoVentas = {
  porProducto: [],
  porMes: [],
  estado: 'inactivo',
  error: null,
};

export const cargarVentasThunk = createAsyncThunk<
  VentasResponse,
  FiltroPeriodoVentas | undefined,
  { state: RootState; rejectValue: string }
>('ventas/cargar', async (filtros, { getState, rejectWithValue }) => {
  const token = getState().sesion.token;
  if (!token) {
    return rejectWithValue('Iniciá sesión como cooperativa para consultar tus ventas.');
  }

  try {
    return await apiCliente.obtenerVentas(token, filtros);
  } catch (error) {
    if (error instanceof ErrorApi) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudieron cargar las ventas.');
  }
});

const ventasSlice = createSlice({
  name: 'ventas',
  initialState: estadoInicial,
  reducers: {
    limpiarErrorVentas(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarVentasThunk.pending, (state) => {
        state.estado = 'cargando';
        state.error = null;
      })
      .addCase(cargarVentasThunk.fulfilled, (state, action) => {
        state.estado = 'exito';
        state.porProducto = action.payload.porProducto;
        state.porMes = action.payload.porMes;
      })
      .addCase(cargarVentasThunk.rejected, (state, action) => {
        state.estado = 'error';
        state.error = action.payload ?? 'Error al cargar el panel de ventas.';
      });
  },
});

export const { limpiarErrorVentas } = ventasSlice.actions;
export const ventasReducer = ventasSlice.reducer;

// Selectores base y derivados
export const seleccionarVentasPorProducto = (state: RootState) => state.ventas.porProducto;
export const seleccionarVentasPorMes = (state: RootState) => state.ventas.porMes;
export const seleccionarEstadoVentas = (state: RootState) => state.ventas.estado;
export const seleccionarErrorVentas = (state: RootState) => state.ventas.error;

export const seleccionarTotalesVentas = createSelector(
  [seleccionarVentasPorProducto, seleccionarVentasPorMes],
  (porProducto, porMes) => {
    const totalVendido =
      Math.round(porProducto.reduce((acum, item) => acum + item.total, 0) * 100) / 100;
    const unidadesVendidas = porProducto.reduce((acum, item) => acum + item.cantidad, 0);
    const maxProductoTotal = porProducto.reduce(
      (max, item) => (item.total > max ? item.total : max),
      0,
    );
    const maxMesTotal = porMes.reduce((max, item) => (item.total > max ? item.total : max), 0);

    return {
      totalVendido,
      unidadesVendidas,
      maxProductoTotal,
      maxMesTotal,
    };
  },
);
