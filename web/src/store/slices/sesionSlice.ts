import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { apiCliente, ErrorApi } from '../../servicios/api';
import type { LoginRequest, LoginResponse, Usuario } from '../../tipos/api';
import type { RootState } from '../index';

export type EstadoCarga = 'inactivo' | 'cargando' | 'exito' | 'error';

export interface EstadoSesion {
  token: string | null;
  usuario: Usuario | null;
  estado: EstadoCarga;
  error: string | null;
}

const estadoInicial: EstadoSesion = {
  token: null,
  usuario: null,
  estado: 'inactivo',
  error: null,
};

export const iniciarSesionThunk = createAsyncThunk<
  LoginResponse,
  LoginRequest,
  { rejectValue: string }
>('sesion/iniciarSesion', async (credenciales, { rejectWithValue }) => {
  try {
    return await apiCliente.iniciarSesion(credenciales);
  } catch (error) {
    if (error instanceof ErrorApi) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('No se pudo iniciar sesión. Intentá nuevamente.');
  }
});

const sesionSlice = createSlice({
  name: 'sesion',
  initialState: estadoInicial,
  reducers: {
    establecerSesion(state, action: PayloadAction<LoginResponse>) {
      state.token = action.payload.token;
      state.usuario = action.payload.usuario;
      state.estado = 'exito';
      state.error = null;
    },
    cerrarSesion(state) {
      state.token = null;
      state.usuario = null;
      state.estado = 'inactivo';
      state.error = null;
    },
    limpiarErrorSesion(state) {
      state.error = null;
      if (state.estado === 'error') {
        state.estado = 'inactivo';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(iniciarSesionThunk.pending, (state) => {
        state.estado = 'cargando';
        state.error = null;
      })
      .addCase(iniciarSesionThunk.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.usuario = action.payload.usuario;
        state.estado = 'exito';
        state.error = null;
      })
      .addCase(iniciarSesionThunk.rejected, (state, action) => {
        state.token = null;
        state.usuario = null;
        state.estado = 'error';
        state.error = action.payload ?? 'No se pudo iniciar sesión.';
      });
  },
});

export const { establecerSesion, cerrarSesion, limpiarErrorSesion } =
  sesionSlice.actions;

export const sesionReducer = sesionSlice.reducer;

// Selectores (datos derivados siempre calculados en selectores)
export const seleccionarUsuario = (state: RootState) => state.sesion.usuario;
export const seleccionarToken = (state: RootState) => state.sesion.token;
export const seleccionarEstadoSesion = (state: RootState) => state.sesion.estado;
export const seleccionarErrorSesion = (state: RootState) => state.sesion.error;
export const seleccionarEstaAutenticado = (state: RootState) =>
  Boolean(state.sesion.token && state.sesion.usuario);
export const seleccionarEsCooperativa = (state: RootState) =>
  state.sesion.usuario?.rol === 'cooperativa';
export const seleccionarEsComprador = (state: RootState) =>
  state.sesion.usuario?.rol === 'comprador';
