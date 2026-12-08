import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  actualizarCantidadCarrito,
  confirmarPedidoThunk,
  limpiarFeedbackCarrito,
  quitarDelCarrito,
  seleccionarCantidadTotalCarrito,
  seleccionarCooperativaCarrito,
  seleccionarErrorConfirmacion,
  seleccionarEstadoConfirmacion,
  seleccionarItemsCarrito,
  seleccionarTotalCarrito,
  seleccionarUltimoPedido,
  vaciarCarrito,
} from '../store/slices/carritoSlice';
import { seleccionarCooperativas } from '../store/slices/catalogoSlice';
import {
  seleccionarEsComprador,
  seleccionarEstaAutenticado,
} from '../store/slices/sesionSlice';
import { formatearPrecioArs } from '../utilidades/formato';
import estilos from './PanelCarrito.module.css';

export function PanelCarrito() {
  const dispatch = useAppDispatch();

  const items = useAppSelector(seleccionarItemsCarrito);
  const cooperativaCarritoId = useAppSelector(seleccionarCooperativaCarrito);
  const cooperativas = useAppSelector(seleccionarCooperativas);
  const cantidadTotal = useAppSelector(seleccionarCantidadTotalCarrito);
  const total = useAppSelector(seleccionarTotalCarrito);
  const estado = useAppSelector(seleccionarEstadoConfirmacion);
  const error = useAppSelector(seleccionarErrorConfirmacion);
  const ultimoPedido = useAppSelector(seleccionarUltimoPedido);

  const estaAutenticado = useAppSelector(seleccionarEstaAutenticado);
  const esComprador = useAppSelector(seleccionarEsComprador);

  if (items.length === 0 && !error && !ultimoPedido) {
    return null;
  }

  const nombreCooperativa =
    cooperativas.find((c) => c.id === cooperativaCarritoId)?.nombre ?? 'Cooperativa seleccionada';
  const confirmando = estado === 'cargando';

  return (
    <aside className={estilos.panel} aria-labelledby="titulo-carrito">
      <div className={estilos.cabecera}>
        <div>
          <h2 id="titulo-carrito" className={estilos.titulo}>
            Tu pedido
          </h2>
          {items.length > 0 && (
            <p className={estilos.subtitulo}>
              {nombreCooperativa} ·{' '}
              <span className="numeros-tabulares">
                {cantidadTotal} {cantidadTotal === 1 ? 'unidad' : 'unidades'}
              </span>
            </p>
          )}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            className={estilos.botonVaciar}
            onClick={() => dispatch(vaciarCarrito())}
            disabled={confirmando}
          >
            Vaciar
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className={estilos.alertaError}>
          <p className={estilos.textoAlerta}>{error}</p>
          <p className={estilos.ayudaAlerta}>
            Actualizamos el stock disponible en el catálogo para que puedas ajustar las cantidades.
          </p>
        </div>
      )}

      {ultimoPedido && (
        <div role="status" aria-live="polite" className={estilos.alertaExito}>
          <div className={estilos.exitoCuerpo}>
            <p className={estilos.tituloExito}>Pedido confirmado</p>
            <p className={estilos.textoExito}>
              Estado inicial: <strong>{ultimoPedido.estado}</strong> · Total:{' '}
              <strong className="numeros-tabulares">
                {formatearPrecioArs(ultimoPedido.total)}
              </strong>
            </p>
          </div>
          <button
            type="button"
            className={estilos.botonCerrarAviso}
            onClick={() => dispatch(limpiarFeedbackCarrito())}
          >
            Entendido
          </button>
        </div>
      )}

      {items.length > 0 && (
        <>
          <ul className={estilos.listaItems}>
            {items.map((item) => {
              const alMaximo = item.cantidad >= item.stockDisponible;
              return (
                <li key={item.productoId} className={estilos.item}>
                  <div className={estilos.itemInfo}>
                    <span className={estilos.itemNombre}>{item.nombre}</span>
                    <span className={`${estilos.itemPrecio} numeros-tabulares`}>
                      {formatearPrecioArs(item.precioUnitario)} c/u · máx. {item.stockDisponible}
                    </span>
                  </div>

                  <div className={estilos.itemControles}>
                    <div className={estilos.selectorCantidad} role="group" aria-label={`Cantidad de ${item.nombre}`}>
                      <button
                        type="button"
                        className={estilos.botonPaso}
                        onClick={() =>
                          dispatch(
                            actualizarCantidadCarrito({
                              productoId: item.productoId,
                              cantidad: item.cantidad - 1,
                            }),
                          )
                        }
                        disabled={confirmando}
                        aria-label={`Restar una unidad de ${item.nombre}`}
                      >
                        −
                      </button>
                      <span className={`${estilos.valorCantidad} numeros-tabulares`}>
                        {item.cantidad}
                      </span>
                      <button
                        type="button"
                        className={estilos.botonPaso}
                        onClick={() =>
                          dispatch(
                            actualizarCantidadCarrito({
                              productoId: item.productoId,
                              cantidad: item.cantidad + 1,
                            }),
                          )
                        }
                        disabled={confirmando || alMaximo}
                        aria-label={`Sumar una unidad de ${item.nombre}`}
                      >
                        +
                      </button>
                    </div>

                    <span className={`${estilos.subtotal} numeros-tabulares`}>
                      {formatearPrecioArs(item.precioUnitario * item.cantidad)}
                    </span>

                    <button
                      type="button"
                      className={estilos.botonQuitar}
                      onClick={() => dispatch(quitarDelCarrito(item.productoId))}
                      disabled={confirmando}
                      aria-label={`Quitar ${item.nombre} del pedido`}
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className={estilos.pie}>
            <div className={estilos.filaTotal}>
              <span className={estilos.etiquetaTotal}>Total del pedido</span>
              <span className={`${estilos.montoTotal} numeros-tabulares`}>
                {formatearPrecioArs(total)}
              </span>
            </div>

            {estaAutenticado && esComprador ? (
              <button
                type="button"
                className={estilos.botonConfirmar}
                onClick={() => void dispatch(confirmarPedidoThunk())}
                disabled={confirmando}
                aria-busy={confirmando}
              >
                {confirmando ? 'Confirmando pedido...' : 'Confirmar pedido'}
              </button>
            ) : !estaAutenticado ? (
              <Link to="/ingresar" className={estilos.enlaceIngresar}>
                Ingresar como comprador para confirmar
              </Link>
            ) : (
              <p className={estilos.avisoRol}>
                Iniciaste sesión como cooperativa. Para confirmar pedidos ingresá con una cuenta de
                comprador.
              </p>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
