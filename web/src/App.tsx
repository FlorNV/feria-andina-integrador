import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './componentes/Layout';
import { LoginPagina } from './paginas/LoginPagina';
import { useAppSelector } from './store/hooks';
import {
  seleccionarEsCooperativa,
  seleccionarEstaAutenticado,
  seleccionarUsuario,
} from './store/slices/sesionSlice';
import estilos from './App.module.css';

function VistaInicio() {
  const usuario = useAppSelector(seleccionarUsuario);

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-inicio">
      <div className={estilos.cabecera}>
        <h1 id="titulo-inicio" className={estilos.titulo}>
          Pedidos claros y stock al día en cada feria
        </h1>
        <p className={estilos.bajada}>
          Consultá el catálogo de cada cooperativa artesanal, armá pedidos con control real de
          stock y seguí cada entrega desde el celular.
        </p>
        <div className={estilos.acciones}>
          {usuario ? (
            <Link to="/panel" className={estilos.botonPrimario}>
              {usuario.rol === 'cooperativa' ? 'Ir a mi cooperativa' : 'Ver mis pedidos'}
            </Link>
          ) : (
            <Link to="/ingresar" className={estilos.botonPrimario}>
              Ingresar a mi cuenta
            </Link>
          )}
        </div>
      </div>

      <div className={estilos.resumen} aria-label="Capacidades de la plataforma">
        <div className={estilos.bloque}>
          <h2 className={estilos.subtitulo}>Para compradores</h2>
          <p className={estilos.texto}>
            Elegí una cooperativa, revisá precios y disponibilidad en vivo y confirmá tu pedido sin
            superar el stock disponible.
          </p>
        </div>
        <div className={estilos.bloque}>
          <h2 className={estilos.subtitulo}>Para cooperativas</h2>
          <p className={estilos.texto}>
            Actualizá tu catálogo desde el puesto, cambiá el estado de cada pedido y consultá tus
            ventas por producto y por mes.
          </p>
        </div>
      </div>
    </section>
  );
}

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
        <Route path="/" element={<VistaInicio />} />
        <Route path="/ingresar" element={<LoginPagina />} />
        <Route path="/panel" element={<VistaPanel />} />
        <Route path="*" element={<VistaInicio />} />
      </Routes>
    </Layout>
  );
}
