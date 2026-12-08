import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BadgeStock } from '../componentes/BadgeStock';
import { PanelCarrito } from '../componentes/PanelCarrito';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  agregarAlCarrito,
  seleccionarItemsCarrito,
} from '../store/slices/carritoSlice';
import {
  cargarCooperativasThunk,
  cargarProductosCooperativaThunk,
  seleccionarCooperativa,
  seleccionarCooperativaActiva,
  seleccionarCooperativaId,
  seleccionarCooperativas,
  seleccionarErrorCooperativas,
  seleccionarErrorProductos,
  seleccionarEstadoCooperativas,
  seleccionarEstadoProductos,
  seleccionarProductos,
  seleccionarResumenCatalogo,
} from '../store/slices/catalogoSlice';
import { seleccionarEsCooperativa, seleccionarUsuario } from '../store/slices/sesionSlice';
import { formatearPrecioArs } from '../utilidades/formato';
import estilos from './CatalogoPagina.module.css';

export function CatalogoPagina() {
  const dispatch = useAppDispatch();

  const usuario = useAppSelector(seleccionarUsuario);
  const esCooperativa = useAppSelector(seleccionarEsCooperativa);
  const itemsCarrito = useAppSelector(seleccionarItemsCarrito);

  const cooperativas = useAppSelector(seleccionarCooperativas);
  const cooperativaId = useAppSelector(seleccionarCooperativaId);
  const cooperativaActiva = useAppSelector(seleccionarCooperativaActiva);
  const estadoCooperativas = useAppSelector(seleccionarEstadoCooperativas);
  const errorCooperativas = useAppSelector(seleccionarErrorCooperativas);

  const productos = useAppSelector(seleccionarProductos);
  const estadoProductos = useAppSelector(seleccionarEstadoProductos);
  const errorProductos = useAppSelector(seleccionarErrorProductos);
  const resumen = useAppSelector(seleccionarResumenCatalogo);

  useEffect(() => {
    if (estadoCooperativas === 'inactivo') {
      void dispatch(cargarCooperativasThunk());
    }
  }, [dispatch, estadoCooperativas]);

  useEffect(() => {
    if (cooperativaId) {
      void dispatch(cargarProductosCooperativaThunk(cooperativaId));
    }
  }, [dispatch, cooperativaId]);

  function manejarReintentarCooperativas() {
    void dispatch(cargarCooperativasThunk());
  }

  function manejarReintentarProductos() {
    if (cooperativaId) {
      void dispatch(cargarProductosCooperativaThunk(cooperativaId));
    }
  }

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-catalogo">
      <div className={estilos.encabezado}>
        <div className={estilos.encabezadoTexto}>
          <h1 id="titulo-catalogo" className={estilos.titulo}>
            Catálogo de la feria
          </h1>
          <p className={estilos.bajada}>
            Elegí una cooperativa para ver sus productos disponibles y armá tu pedido con control de
            stock en vivo.
          </p>
        </div>

        <div className={estilos.accionesEncabezado}>
          {usuario ? (
            <Link to="/panel" className={estilos.botonAccion}>
              {usuario.rol === 'cooperativa' ? 'Gestionar mi catálogo' : 'Ver mis pedidos'}
            </Link>
          ) : (
            <Link to="/ingresar" className={estilos.botonAccion}>
              Ingresar a mi cuenta
            </Link>
          )}
        </div>
      </div>

      <PanelCarrito />

      <div className={estilos.bloqueCooperativas} aria-label="Selector de cooperativas">
        <h2 className={estilos.etiquetaSeccion}>Cooperativas participantes</h2>

        {estadoCooperativas === 'cargando' && (
          <p role="status" aria-live="polite" className={estilos.estadoInfo}>
            Cargando cooperativas...
          </p>
        )}

        {estadoCooperativas === 'error' && errorCooperativas && (
          <div role="alert" className={estilos.alertaError}>
            <span>{errorCooperativas}</span>
            <button
              type="button"
              className={estilos.botonReintentar}
              onClick={manejarReintentarCooperativas}
            >
              Reintentar
            </button>
          </div>
        )}

        {estadoCooperativas === 'exito' && cooperativas.length === 0 && (
          <p className={estilos.estadoVacio}>No hay cooperativas registradas todavía.</p>
        )}

        {cooperativas.length > 0 && (
          <div className={estilos.listaCooperativas} role="group" aria-label="Elegir cooperativa">
            {cooperativas.map((coop) => {
              const activa = coop.id === cooperativaId;
              return (
                <button
                  key={coop.id}
                  type="button"
                  aria-pressed={activa}
                  className={`${estilos.botonCooperativa} ${
                    activa ? estilos.botonCooperativaActiva : ''
                  }`}
                  onClick={() => dispatch(seleccionarCooperativa(coop.id))}
                >
                  {coop.nombre}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {cooperativaActiva && (
        <div className={estilos.bloqueProductos} aria-labelledby="titulo-productos-coop">
          <div className={estilos.barraProductos}>
            <h2 id="titulo-productos-coop" className={estilos.tituloCooperativa}>
              {cooperativaActiva.nombre}
            </h2>
            {estadoProductos === 'exito' && resumen.total > 0 && (
              <p className={`${estilos.resumenTexto} numeros-tabulares`}>
                {resumen.total} {resumen.total === 1 ? 'producto' : 'productos'} publicados
              </p>
            )}
          </div>

          {estadoProductos === 'cargando' && (
            <p role="status" aria-live="polite" className={estilos.estadoInfo}>
              Cargando productos de {cooperativaActiva.nombre}...
            </p>
          )}

          {estadoProductos === 'error' && errorProductos && (
            <div role="alert" className={estilos.alertaError}>
              <span>{errorProductos}</span>
              <button
                type="button"
                className={estilos.botonReintentar}
                onClick={manejarReintentarProductos}
              >
                Reintentar
              </button>
            </div>
          )}

          {estadoProductos === 'exito' && productos.length === 0 && (
            <div className={estilos.cajaVacia}>
              <p className={estilos.textoVacio}>
                {cooperativaActiva.nombre} todavía no publicó productos activos.
              </p>
            </div>
          )}

          {estadoProductos === 'exito' && productos.length > 0 && (
            <ul className={estilos.grillaProductos}>
              {productos.map((producto) => {
                const cantidadEnCarrito =
                  itemsCarrito.find((item) => item.productoId === producto.id)?.cantidad ?? 0;
                const sinStock = producto.stock === 0;
                const alLimite = cantidadEnCarrito >= producto.stock;

                return (
                  <li key={producto.id} className={estilos.tarjetaProducto}>
                    <div className={estilos.tarjetaCuerpo}>
                      <div className={estilos.tarjetaCabecera}>
                        <h3 className={estilos.nombreProducto}>{producto.nombre}</h3>
                        <BadgeStock stock={producto.stock} />
                      </div>
                      {producto.descripcion && (
                        <p className={estilos.descripcionProducto}>{producto.descripcion}</p>
                      )}
                    </div>
                    <div className={estilos.tarjetaPie}>
                      <span className={`${estilos.precio} numeros-tabulares`}>
                        {formatearPrecioArs(producto.precio)}
                      </span>
                      {!esCooperativa && (
                        <button
                          type="button"
                          className={estilos.botonAgregar}
                          onClick={() => dispatch(agregarAlCarrito(producto))}
                          disabled={sinStock || alLimite}
                        >
                          {sinStock
                            ? 'Agotado'
                            : alLimite
                              ? `Tope (${cantidadEnCarrito})`
                              : cantidadEnCarrito > 0
                                ? `Agregar (${cantidadEnCarrito})`
                                : 'Agregar al pedido'}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
