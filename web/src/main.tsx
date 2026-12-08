import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { store } from './store';
import './estilos/tokens.css';
import './estilos/global.css';

const raiz = document.getElementById('root');
if (!raiz) {
  throw new Error('No se encontró el elemento raíz #root');
}

createRoot(raiz).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
