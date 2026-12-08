import { Link, Route, Routes } from 'react-router-dom';
import { Layout } from './componentes/Layout';
import { useAppSelector } from './store/hooks';
import estilos from './App.module.css';

function VistaInicio() {
  const usuario = useAppSelector((state) => state.sesion.usuario);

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
          <Link to="/ingresar" className={estilos.botonPrimario}>
            {usuario ? 'Cambiar cuenta' : 'Ingresar a mi cuenta'}
          </Link>
          {usuario && (
            <Link to="/panel" className={estilos.botonSecundario}>
              Ir a mi panel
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

function VistaIngresarBase() {
  return (
    <section className={estilos.seccion} aria-labelledby="titulo-ingresar">
      <div className={estilos.panelSimple}>
        <h1 id="titulo-ingresar" className={estilos.tituloSeccion}>
          Ingreso a Feria Andina
        </h1>
        <p className={estilos.texto}>
          El formulario de acceso para cooperativas y compradores se incorpora en Sprint 1 (Issue
          #14), conectado a <code>POST /auth/login</code>.
        </p>
        <Link to="/" className={estilos.botonSecundario}>
          Volver al catálogo
        </Link>
      </div>
    </section>
  );
}

function VistaPanelBase() {
  const usuario = useAppSelector((state) => state.sesion.usuario);

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-panel">
      <div className={estilos.panelSimple}>
        <h1 id="titulo-panel" className={estilos.tituloSeccion}>
          {usuario ? `Hola, ${usuario.nombre}` : 'Panel de gestión'}
        </h1>
        <p className={estilos.texto}>
          {usuario
            ? `Sesión activa con rol ${usuario.rol}.`
            : 'Iniciá sesión para gestionar productos, pedidos y ventas.'}
        </p>
        <Link to="/" className={estilos.botonSecundario}>
          Ir al inicio
        </Link>
      </div>
    </section>
  );
}

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<VistaInicio />} />
        <Route path="/ingresar" element={<VistaIngresarBase />} />
        <Route path="/panel" element={<VistaPanelBase />} />
        <Route path="*" element={<VistaInicio />} />
      </Routes>
    </Layout>
  );
}
