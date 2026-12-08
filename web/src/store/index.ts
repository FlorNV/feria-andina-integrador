import { configureStore } from '@reduxjs/toolkit';
import { carritoReducer } from './slices/carritoSlice';
import { catalogoReducer } from './slices/catalogoSlice';
import { pedidosReducer } from './slices/pedidosSlice';
import { sesionReducer } from './slices/sesionSlice';

export function crearStore() {
  return configureStore({
    reducer: {
      sesion: sesionReducer,
      catalogo: catalogoReducer,
      carrito: carritoReducer,
      pedidos: pedidosReducer,
    },
  });
}

export const store = crearStore();

export type AppStore = ReturnType<typeof crearStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
