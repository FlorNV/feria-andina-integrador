import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  seleccionarEsCooperativa,
  seleccionarEstaAutenticado,
  seleccionarUsuario,
} from '../store/slices/sesionSlice';
import {
  cargarVentasThunk,
  limpiarErrorVentas,
  seleccionarErrorVentas,
  seleccionarEstadoVentas,
  seleccionarTotalesVentas,
  seleccionarVentasPorMes,
  seleccionarVentasPorProducto,
} from '../store/slices/ventasSlice';
import { formatearMesAnio, formatearPrecioArs } from '../utilidades/formato';
import estilos from './VentasPagina.module.css';

export function VentasPagina() {
  const dispatch = useAppDispatch();

  const estaAutenticado = useAppSelector(seleccionarEstaAutenticado);
  const usuario = useAppSelector(seleccionarUsuario);
  const esCooperativa = useAppSelector(seleccionarEsCooperativa);

  const porProducto = useAppSelector(seleccionarVentasPorProducto);
  const porMes = useAppSelector(seleccionarVentasPorMes);
  const estado = useAppSelector(seleccionarEstadoVentas);
  const errorServidor = useAppSelector(seleccionarErrorVentas);
  const totales = useAppSelector(seleccionarTotalesVentas);

  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [errorFiltro, setErrorFiltro] = useState<string | null>(null);

  useEffect(() => {
    if (estaAutenticado && esCooperativa) {
      void dispatch(cargarVentasThunk(undefined));
    }
    return () => {
      dispatch(limpiarErrorVentas());
    };
  }, [dispatch, estaAutenticado, esCooperativa]);

  if (!estaAutenticado || !usuario) {
    return <Navigate to="/ingresar" replace />;
  }

  if (!esCooperativa) {
    return (
      <section className={estilos.seccion} aria-labelledby="titulo-ventas-denegado">
        <div className={estilos.tarjetaAcceso}>
          <h1 id="titulo-ventas-denegado" className={estilos.titulo}>
            Panel exclusivo para cooperativas
          </h1>
          <p className={estilos.bajada}>
            Iniciá sesión con una cuenta de cooperativa para consultar el reporte de ventas por
            producto y por mes.
          </p>
          <Link to="/" className={estilos.botonSecundario}>
            Volver al catálogo público
          </Link>
        </div>
      </section>
    );
  }

  function manejarAplicarFiltro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    dispatch(limpiarErrorVentas());

    if (desde && hasta && hasta < desde) {
      setErrorFiltro('La fecha "Hasta" no puede ser anterior a la fecha "Desde".');
      return;
    }

    setErrorFiltro(null);
    void dispatch(
      cargarVentasThunk({
        ...(desde ? { desde } : {}),
        ...(hasta ? { hasta } : {}),
      }),
    );
  }

  function manejarLimpiarFiltro() {
    setDesde('');
    setHasta('');
    setErrorFiltro(null);
    dispatch(limpiarErrorVentas());
    void dispatch(cargarVentasThunk(undefined));
  }

  const sinVentas = estado === 'exito' && porProducto.length === 0 && porMes.length === 0;
  const mensajeError = errorFiltro ?? errorServidor;

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-ventas">
      <div className={estilos.encabezado}>
        <div>
          <h1 id="titulo-ventas" className={estilos.titulo}>
            Panel de ventas
          </h1>
          <p className={estilos.bajada}>
            Resumen por producto y por mes de tu cooperativa. Se contabilizan únicamente los pedidos
            en estado <strong>entregado</strong>.
          </p>
        </div>
        <Link to="/panel" className={estilos.botonSecundario}>
          Volver al panel
        </Link>
      </div>

      <form
        className={estilos.barraFiltros}
        onSubmit={manejarAplicarFiltro}
        noValidate
        aria-label="Filtrar ventas por período"
      >
        <div className={estilos.campoFecha}>
          <label htmlFor="ventas-desde" className={estilos.etiqueta}>
            Desde
          </label>
          <input
            id="ventas-desde"
            name="desde"
            type="date"
            value={desde}
            onChange={(e) => {
              setDesde(e.target.value);
              if (errorFiltro) setErrorFiltro(null);
            }}
            className={estilos.inputFecha}
          />
        </div>

        <div className={estilos.campoFecha}>
          <label htmlFor="ventas-hasta" className={estilos.etiqueta}>
            Hasta
          </label>
          <input
            id="ventas-hasta"
            name="hasta"
            type="date"
            value={hasta}
            onChange={(e) => {
              setHasta(e.target.value);
              if (errorFiltro) setErrorFiltro(null);
            }}
            className={estilos.inputFecha}
          />
        </div>

        <div className={estilos.accionesFiltro}>
          <button
            type="submit"
            className={estilos.botonPrimario}
            disabled={estado === 'cargando'}
          >
            Filtrar
          </button>
          {(desde || hasta) && (
            <button
              type="button"
              className={estilos.botonSecundario}
              onClick={manejarLimpiarFiltro}
              disabled={estado === 'cargando'}
            >
              Limpiar
            </button>
          )}
        </div>
      </form>

      {mensajeError && (
        <div role="alert" className={estilos.alertaError}>
          {mensajeError}
        </div>
      )}

      {estado === 'cargando' && (
        <p role="status" aria-live="polite" className={estilos.estadoInfo}>
          Cargando resumen de ventas...
        </p>
      )}

      {sinVentas && (
        <div className={estilos.cajaVacia}>
          <p className={estilos.textoVacio}>
            No se registraron ventas entregadas en el período seleccionado.
          </p>
        </div>
      )}

      {estado === 'exito' && !sinVentas && (
        <>
          <div className={estilos.tarjetasResumen} aria-label="Totales del período">
            <div className={estilos.tarjetaMetrica}>
              <span className={estilos.metricaLabel}>Total vendido</span>
              <strong className={`${estilos.metricaValor} numeros-tabulares`}>
                {formatearPrecioArs(totales.totalVendido)}
              </strong>
            </div>
            <div className={estilos.tarjetaMetrica}>
              <span className={estilos.metricaLabel}>Unidades entregadas</span>
              <strong className={`${estilos.metricaValor} numeros-tabulares`}>
                {totales.unidadesVendidas}
              </strong>
            </div>
          </div>

          <div className={estilos.grillaReportes}>
            <div className={estilos.bloqueReporte}>
              <h2 className={estilos.subtitulo}>Ventas por producto</h2>
              <ul className={estilos.listaFilas}>
                {porProducto.map((item) => {
                  const porcentaje =
                    totales.maxProductoTotal > 0
                      ? Math.max(6, Math.round((item.total / totales.maxProductoTotal) * 100))
                      : 0;
                  return (
                    <li key={item.productoId} className={estilos.filaReporte}>
                      <div className={estilos.filaCabecera}>
                        <span className={estilos.filaNombre}>{item.nombre}</span>
                        <strong className={`${estilos.filaMonto} numeros-tabulares`}>
                          {formatearPrecioArs(item.total)}
                        </strong>
                      </div>
                      <div className={estilos.filaDetalle}>
                        <span className={`${estilos.filaUnidades} numeros-tabulares`}>
                          {item.cantidad} {item.cantidad === 1 ? 'unidad' : 'unidades'}
                        </span>
                      </div>
                      <div className={estilos.barraFondo} aria-hidden="true">
                        <div className={estilos.barraRelleno} style={{ width: `${porcentaje}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className={estilos.bloqueReporte}>
              <h2 className={estilos.subtitulo}>Ventas por mes</h2>
              <ul className={estilos.listaFilas}>
                {porMes.map((item) => {
                  const porcentaje =
                    totales.maxMesTotal > 0
                      ? Math.max(6, Math.round((item.total / totales.maxMesTotal) * 100))
                      : 0;
                  return (
                    <li key={item.mes} className={estilos.filaReporte}>
                      <div className={estilos.filaCabecera}>
                        <span className={estilos.filaNombre}>
                          {formatearMesAnio(item.mes)}{' '}
                          <span className={estilos.codigoMes}>({item.mes})</span>
                        </span>
                        <strong className={`${estilos.filaMonto} numeros-tabulares`}>
                          {formatearPrecioArs(item.total)}
                        </strong>
                      </div>
                      <div className={estilos.filaDetalle}>
                        <span className={`${estilos.filaUnidades} numeros-tabulares`}>
                          {item.cantidad} {item.cantidad === 1 ? 'unidad' : 'unidades'}
                        </span>
                      </div>
                      <div className={estilos.barraFondo} aria-hidden="true">
                        <div
                          className={`${estilos.barraRelleno} ${estilos.barraMes}`}
                          style={{ width: `${porcentaje}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
