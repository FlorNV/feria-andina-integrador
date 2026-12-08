import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  cambiarEstadoPedidoThunk,
  cargarPedidosThunk,
  limpiarFeedbackPedidos,
  seleccionarActualizandoPedidoId,
  seleccionarConteoPorEstado,
  seleccionarErrorCambioEstado,
  seleccionarErrorCargaPedidos,
  seleccionarEstadoCargaPedidos,
  seleccionarMensajeExitoPedidos,
  seleccionarPedidosOrdenados,
} from '../store/slices/pedidosSlice';
import {
  seleccionarEsCooperativa,
  seleccionarEstaAutenticado,
  seleccionarUsuario,
} from '../store/slices/sesionSlice';
import type { EstadoPedido, EstadoPedidoSiguiente } from '../tipos/api';
import { formatearFechaHora, formatearPrecioArs } from '../utilidades/formato';
import estilos from './PedidosPagina.module.css';

function obtenerSiguienteTransicion(
  estado: EstadoPedido,
): { siguiente: EstadoPedidoSiguiente; etiqueta: string } | null {
  if (estado === 'recibido') {
    return { siguiente: 'preparado', etiqueta: 'Marcar preparado' };
  }
  if (estado === 'preparado') {
    return { siguiente: 'entregado', etiqueta: 'Marcar entregado' };
  }
  return null;
}

function obtenerEtiquetaEstado(estado: EstadoPedido): string {
  if (estado === 'recibido') return 'Recibido';
  if (estado === 'preparado') return 'Preparado';
  return 'Entregado';
}

export function PedidosPagina() {
  const dispatch = useAppDispatch();

  const estaAutenticado = useAppSelector(seleccionarEstaAutenticado);
  const usuario = useAppSelector(seleccionarUsuario);
  const esCooperativa = useAppSelector(seleccionarEsCooperativa);

  const pedidos = useAppSelector(seleccionarPedidosOrdenados);
  const conteo = useAppSelector(seleccionarConteoPorEstado);
  const estadoCarga = useAppSelector(seleccionarEstadoCargaPedidos);
  const errorCarga = useAppSelector(seleccionarErrorCargaPedidos);
  const actualizandoId = useAppSelector(seleccionarActualizandoPedidoId);
  const errorCambio = useAppSelector(seleccionarErrorCambioEstado);
  const mensajeExito = useAppSelector(seleccionarMensajeExitoPedidos);

  useEffect(() => {
    if (estaAutenticado) {
      void dispatch(cargarPedidosThunk());
    }
    return () => {
      dispatch(limpiarFeedbackPedidos());
    };
  }, [dispatch, estaAutenticado]);

  if (!estaAutenticado || !usuario) {
    return <Navigate to="/ingresar" replace />;
  }

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-pedidos">
      <div className={estilos.encabezado}>
        <div>
          <h1 id="titulo-pedidos" className={estilos.titulo}>
            {esCooperativa ? 'Pedidos recibidos' : 'Mis pedidos'}
          </h1>
          <p className={estilos.bajada}>
            {esCooperativa
              ? 'Avanzá cada pedido en orden: recibido → preparado → entregado, con registro automático de fecha y hora.'
              : 'Seguí en tiempo real el estado de cada pedido que confirmaste en la feria.'}
          </p>
        </div>

        <div className={estilos.accionesEncabezado}>
          <button
            type="button"
            className={estilos.botonSecundario}
            onClick={() => void dispatch(cargarPedidosThunk())}
            disabled={estadoCarga === 'cargando'}
          >
            Actualizar
          </button>
          <Link to="/panel" className={estilos.botonSecundario}>
            Volver al panel
          </Link>
        </div>
      </div>

      {estadoCarga === 'exito' && pedidos.length > 0 && (
        <div className={estilos.resumenEstados} aria-label="Resumen de pedidos por estado">
          <div className={estilos.metrica}>
            <span className={estilos.metricaLabel}>Recibidos</span>
            <strong className={`${estilos.metricaValor} numeros-tabulares`}>
              {conteo.recibidos}
            </strong>
          </div>
          <div className={estilos.metrica}>
            <span className={estilos.metricaLabel}>Preparados</span>
            <strong className={`${estilos.metricaValor} numeros-tabulares`}>
              {conteo.preparados}
            </strong>
          </div>
          <div className={estilos.metrica}>
            <span className={estilos.metricaLabel}>Entregados</span>
            <strong className={`${estilos.metricaValor} numeros-tabulares`}>
              {conteo.entregados}
            </strong>
          </div>
        </div>
      )}

      {mensajeExito && (
        <div role="status" aria-live="polite" className={estilos.alertaExito}>
          {mensajeExito}
        </div>
      )}

      {errorCambio && (
        <div role="alert" className={estilos.alertaError}>
          {errorCambio}
        </div>
      )}

      {estadoCarga === 'cargando' && (
        <p role="status" aria-live="polite" className={estilos.estadoInfo}>
          Cargando pedidos...
        </p>
      )}

      {estadoCarga === 'error' && errorCarga && (
        <div role="alert" className={estilos.alertaError}>
          <span>{errorCarga}</span>
          <button
            type="button"
            className={estilos.botonSecundario}
            onClick={() => void dispatch(cargarPedidosThunk())}
          >
            Reintentar
          </button>
        </div>
      )}

      {estadoCarga === 'exito' && pedidos.length === 0 && (
        <div className={estilos.cajaVacia}>
          <p className={estilos.textoVacio}>
            {esCooperativa
              ? 'Todavía no llegaron pedidos para tu cooperativa.'
              : 'Todavía no confirmaste ningún pedido.'}
          </p>
          {!esCooperativa && (
            <Link to="/" className={estilos.botonPrimario}>
              Ir al catálogo
            </Link>
          )}
        </div>
      )}

      {estadoCarga === 'exito' && pedidos.length > 0 && (
        <ul className={estilos.listaPedidos}>
          {pedidos.map((pedido) => {
            const transicion = obtenerSiguienteTransicion(pedido.estado);
            const estaActualizando = actualizandoId === pedido.id;
            const ultimoCambio =
              pedido.historialEstados[pedido.historialEstados.length - 1]?.fecha ??
              pedido.actualizadoEn;

            return (
              <li key={pedido.id} className={estilos.tarjetaPedido}>
                <div className={estilos.pedidoCabecera}>
                  <div>
                    <h2 className={estilos.pedidoId}>Pedido #{pedido.id.slice(0, 12)}</h2>
                    <p className={estilos.pedidoFecha}>
                      Último cambio:{' '}
                      <time dateTime={ultimoCambio}>{formatearFechaHora(ultimoCambio)}</time>
                    </p>
                  </div>
                  <span
                    className={`${estilos.badgeEstado} ${
                      pedido.estado === 'entregado'
                        ? estilos.estadoEntregado
                        : pedido.estado === 'preparado'
                          ? estilos.estadoPreparado
                          : estilos.estadoRecibido
                    }`}
                  >
                    <span className={estilos.punto} aria-hidden="true" />
                    {obtenerEtiquetaEstado(pedido.estado)}
                  </span>
                </div>

                <ul className={estilos.listaItems} aria-label="Detalle de productos del pedido">
                  {pedido.items.map((item) => (
                    <li key={item.productoId} className={estilos.itemFila}>
                      <span className={estilos.itemNombre}>
                        {item.nombre}{' '}
                        <span className={`${estilos.itemCantidad} numeros-tabulares`}>
                          × {item.cantidad}
                        </span>
                      </span>
                      <span className={`${estilos.itemSubtotal} numeros-tabulares`}>
                        {formatearPrecioArs(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>

                {pedido.historialEstados.length > 0 && (
                  <ol className={estilos.historial} aria-label="Historial de estados">
                    {pedido.historialEstados.map((cambio) => (
                      <li key={`${cambio.estado}-${cambio.fecha}`} className={estilos.historialPaso}>
                        <span className={estilos.historialEstado}>
                          {obtenerEtiquetaEstado(cambio.estado)}
                        </span>
                        <time className={estilos.historialFecha} dateTime={cambio.fecha}>
                          {formatearFechaHora(cambio.fecha)}
                        </time>
                      </li>
                    ))}
                  </ol>
                )}

                <div className={estilos.pedidoPie}>
                  <div className={estilos.bloqueTotal}>
                    <span className={estilos.etiquetaTotal}>Total</span>
                    <strong className={`${estilos.total} numeros-tabulares`}>
                      {formatearPrecioArs(pedido.total)}
                    </strong>
                  </div>

                  {esCooperativa &&
                    (transicion ? (
                      <button
                        type="button"
                        className={estilos.botonPrimario}
                        disabled={estaActualizando}
                        aria-busy={estaActualizando}
                        onClick={() =>
                          void dispatch(
                            cambiarEstadoPedidoThunk({
                              id: pedido.id,
                              estado: transicion.siguiente,
                            }),
                          )
                        }
                      >
                        {estaActualizando ? 'Actualizando...' : transicion.etiqueta}
                      </button>
                    ) : (
                      <span className={estilos.estadoFinalizado}>Entrega completada</span>
                    ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
