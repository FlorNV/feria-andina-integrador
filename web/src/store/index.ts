import { configureStore } from '@reduxjs/toolkit';
import { catalogoReducer } from './slices/catalogoSlice';
import { sesionReducer } from './slices/sesionSlice';

export function crearStore() {
  return configureStore({
    reducer: {
      sesion: sesionReducer,
      catalogo: catalogoReducer,
    },
  });
}

export const store = crearStore();

export type AppStore = ReturnType<typeof crearStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
