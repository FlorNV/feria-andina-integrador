import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './componentes/Layout';
import { AbmProductosPagina } from './paginas/AbmProductosPagina';
import { CatalogoPagina } from './paginas/CatalogoPagina';
import { LoginPagina } from './paginas/LoginPagina';
import { PedidosPagina } from './paginas/PedidosPagina';
import { VentasPagina } from './paginas/VentasPagina';
import { useAppSelector } from './store/hooks';
import {
  seleccionarEsCooperativa,
  seleccionarEstaAutenticado,
  seleccionarUsuario,
} from './store/slices/sesionSlice';
import estilos from './App.module.css';

function VistaPanel() {
  const estaAutenticado = useAppSelector(seleccionarEstaAutenticado);
  const usuario = useAppSelector(seleccionarUsuario);
  const esCooperativa = useAppSelector(seleccionarEsCooperativa);

  if (!estaAutenticado || !usuario) {
    return <Navigate to="/ingresar" replace />;
  }

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-panel">
      <div className={estilos.panelSimple}>
        <h1 id="titulo-panel" className={estilos.tituloSeccion}>
          Hola, {usuario.nombre}
        </h1>
        <p className={estilos.texto}>
          {esCooperativa
            ? 'Sesión activa como cooperativa. Desde acá vas a gestionar tus productos con stock, los pedidos recibidos y tus ventas.'
            : 'Sesión activa como comprador. Desde acá vas a consultar el catálogo, confirmar pedidos y ver su estado.'}
        </p>
        <div className={estilos.acciones}>
          {esCooperativa && (
            <Link to="/panel/productos" className={estilos.botonPrimario}>
              Gestionar productos y stock
            </Link>
          )}
          <Link
            to="/panel/pedidos"
            className={esCooperativa ? estilos.botonSecundario : estilos.botonPrimario}
          >
            {esCooperativa ? 'Pedidos recibidos' : 'Ver mis pedidos'}
          </Link>
          {esCooperativa && (
            <Link to="/panel/ventas" className={estilos.botonSecundario}>
              Panel de ventas
            </Link>
          )}
          <Link to="/" className={estilos.botonSecundario}>
            Ver catálogo
          </Link>
        </div>
      </div>
    </section>
  );
}

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<CatalogoPagina />} />
        <Route path="/ingresar" element={<LoginPagina />} />
        <Route path="/panel" element={<VistaPanel />} />
        <Route path="/panel/productos" element={<AbmProductosPagina />} />
        <Route path="/panel/pedidos" element={<PedidosPagina />} />
        <Route path="/panel/ventas" element={<VentasPagina />} />
        <Route path="*" element={<CatalogoPagina />} />
      </Routes>
    </Layout>
  );
}
