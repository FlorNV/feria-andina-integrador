import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LoginResponse, Usuario } from '../../tipos/api';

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
    },
  },
});

export const { establecerSesion, cerrarSesion, limpiarErrorSesion } =
  sesionSlice.actions;

export const sesionReducer = sesionSlice.reducer;
