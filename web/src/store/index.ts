import { configureStore } from '@reduxjs/toolkit';
import { carritoReducer } from './slices/carritoSlice';
import { catalogoReducer } from './slices/catalogoSlice';
import { pedidosReducer } from './slices/pedidosSlice';
import { sesionReducer } from './slices/sesionSlice';
import { ventasReducer } from './slices/ventasSlice';

export function crearStore() {
  return configureStore({
    reducer: {
      sesion: sesionReducer,
      catalogo: catalogoReducer,
      carrito: carritoReducer,
      pedidos: pedidosReducer,
      ventas: ventasReducer,
    },
  });
}

export const store = crearStore();

export type AppStore = ReturnType<typeof crearStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
