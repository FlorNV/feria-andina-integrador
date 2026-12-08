import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { BadgeStock } from '../componentes/BadgeStock';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  cargarProductosCooperativaThunk,
  crearProductoThunk,
  eliminarProductoThunk,
  limpiarFeedbackMutacion,
  modificarProductoThunk,
  seleccionarErrorMutacion,
  seleccionarErrorProductos,
  seleccionarEstadoMutacion,
  seleccionarEstadoProductos,
  seleccionarMensajeExito,
  seleccionarProductos,
  seleccionarResumenCatalogo,
} from '../store/slices/catalogoSlice';
import {
  seleccionarEsCooperativa,
  seleccionarEstaAutenticado,
  seleccionarUsuario,
} from '../store/slices/sesionSlice';
import type { Producto } from '../tipos/api';
import { formatearPrecioArs } from '../utilidades/formato';
import estilos from './AbmProductosPagina.module.css';

interface ErroresFormulario {
  nombre?: string;
  precio?: string;
  stock?: string;
}

export function AbmProductosPagina() {
  const dispatch = useAppDispatch();

  const estaAutenticado = useAppSelector(seleccionarEstaAutenticado);
  const esCooperativa = useAppSelector(seleccionarEsCooperativa);
  const usuario = useAppSelector(seleccionarUsuario);

  const productos = useAppSelector(seleccionarProductos);
  const estadoProductos = useAppSelector(seleccionarEstadoProductos);
  const errorProductos = useAppSelector(seleccionarErrorProductos);
  const resumen = useAppSelector(seleccionarResumenCatalogo);

  const estadoMutacion = useAppSelector(seleccionarEstadoMutacion);
  const errorMutacion = useAppSelector(seleccionarErrorMutacion);
  const mensajeExito = useAppSelector(seleccionarMensajeExito);

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [confirmandoBajaId, setConfirmandoBajaId] = useState<string | null>(null);

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precioTexto, setPrecioTexto] = useState('');
  const [stockTexto, setStockTexto] = useState('');
  const [errores, setErrores] = useState<ErroresFormulario>({});

  const cooperativaId = usuario?.cooperativaId ?? null;

  useEffect(() => {
    if (cooperativaId && esCooperativa) {
      void dispatch(cargarProductosCooperativaThunk(cooperativaId));
    }
    return () => {
      dispatch(limpiarFeedbackMutacion());
    };
  }, [dispatch, cooperativaId, esCooperativa]);

  if (!estaAutenticado || !usuario) {
    return <Navigate to="/ingresar" replace />;
  }

  if (!esCooperativa || !cooperativaId) {
    return (
      <section className={estilos.seccion} aria-labelledby="titulo-sin-permiso">
        <div className={estilos.tarjetaAcceso}>
          <h1 id="titulo-sin-permiso" className={estilos.titulo}>
            Acceso exclusivo para cooperativas
          </h1>
          <p className={estilos.bajada}>
            Tu cuenta actual tiene rol comprador. Iniciá sesión con una cuenta de cooperativa para
            administrar productos y stock.
          </p>
          <Link to="/" className={estilos.botonSecundario}>
            Volver al catálogo público
          </Link>
        </div>
      </section>
    );
  }

  const guardando = estadoMutacion === 'cargando';

  function limpiarFormulario() {
    setEditandoId(null);
    setNombre('');
    setDescripcion('');
    setPrecioTexto('');
    setStockTexto('');
    setErrores({});
  }

  function comenzarEdicion(producto: Producto) {
    dispatch(limpiarFeedbackMutacion());
    setConfirmandoBajaId(null);
    setEditandoId(producto.id);
    setNombre(producto.nombre);
    setDescripcion(producto.descripcion ?? '');
    setPrecioTexto(String(producto.precio));
    setStockTexto(String(producto.stock));
    setErrores({});
  }

  function validarFormulario(): { precio: number; stock: number } | null {
    const nuevosErrores: ErroresFormulario = {};

    if (nombre.trim().length === 0) {
      nuevosErrores.nombre = 'Ingresá el nombre del producto.';
    }

    const precioNormalizado = precioTexto.trim().replace(',', '.');
    const precioNum = Number(precioNormalizado);
    if (precioNormalizado.length === 0 || !Number.isFinite(precioNum) || precioNum < 0) {
      nuevosErrores.precio = 'El precio debe ser un número mayor o igual a 0.';
    }

    const stockNormalizado = stockTexto.trim();
    const stockNum = Number(stockNormalizado);
    if (
      stockNormalizado.length === 0 ||
      !Number.isFinite(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      nuevosErrores.stock = 'El stock debe ser un número entero mayor o igual a 0.';
    }

    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      return null;
    }

    return { precio: precioNum, stock: stockNum };
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    dispatch(limpiarFeedbackMutacion());

    const validado = validarFormulario();
    if (!validado) {
      return;
    }

    const payload = {
      nombre: nombre.trim(),
      ...(descripcion.trim().length > 0 ? { descripcion: descripcion.trim() } : {}),
      precio: validado.precio,
      stock: validado.stock,
    };

    if (editandoId) {
      const resultado = await dispatch(
        modificarProductoThunk({ id: editandoId, datos: payload }),
      );
      if (modificarProductoThunk.fulfilled.match(resultado)) {
        limpiarFormulario();
      }
    } else {
      const resultado = await dispatch(crearProductoThunk(payload));
      if (crearProductoThunk.fulfilled.match(resultado)) {
        limpiarFormulario();
      }
    }
  }

  async function confirmarEliminacion(productoId: string) {
    dispatch(limpiarFeedbackMutacion());
    const resultado = await dispatch(eliminarProductoThunk(productoId));
    if (eliminarProductoThunk.fulfilled.match(resultado)) {
      setConfirmandoBajaId(null);
      if (editandoId === productoId) {
        limpiarFormulario();
      }
    }
  }

  return (
    <section className={estilos.seccion} aria-labelledby="titulo-abm">
      <div className={estilos.encabezado}>
        <div>
          <h1 id="titulo-abm" className={estilos.titulo}>
            Productos y stock
          </h1>
          <p className={estilos.bajada}>
            Cargá tus productos de la feria, ajustá precios y controlá el stock disponible en tiempo
            real.
          </p>
        </div>
        <Link to="/panel" className={estilos.botonSecundario}>
          Volver al panel
        </Link>
      </div>

      {mensajeExito && (
        <div role="status" aria-live="polite" className={estilos.alertaExito}>
          {mensajeExito}
        </div>
      )}

      {errorMutacion && (
        <div role="alert" className={estilos.alertaError}>
          {errorMutacion}
        </div>
      )}

      <div className={estilos.disposicion}>
        <div className={estilos.panelFormulario}>
          <h2 id="titulo-form-producto" className={estilos.subtitulo}>
            {editandoId ? 'Editar producto' : 'Nuevo producto'}
          </h2>

          <form
            className={estilos.formulario}
            onSubmit={manejarEnvio}
            noValidate
            aria-labelledby="titulo-form-producto"
          >
            <div className={estilos.campo}>
              <label htmlFor="prod-nombre" className={estilos.etiqueta}>
                Nombre del producto <span aria-hidden="true">*</span>
              </label>
              <input
                id="prod-nombre"
                name="nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                disabled={guardando}
                aria-invalid={errores.nombre ? 'true' : 'false'}
                aria-describedby={errores.nombre ? 'prod-nombre-error' : undefined}
                className={`${estilos.input} ${errores.nombre ? estilos.inputError : ''}`}
                placeholder="Ej. Bufanda de llama"
              />
              {errores.nombre && (
                <p id="prod-nombre-error" role="alert" className={estilos.mensajeErrorCampo}>
                  {errores.nombre}
                </p>
              )}
            </div>

            <div className={estilos.campo}>
              <label htmlFor="prod-descripcion" className={estilos.etiqueta}>
                Descripción (opcional)
              </label>
              <input
                id="prod-descripcion"
                name="descripcion"
                type="text"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                disabled={guardando}
                className={estilos.input}
                placeholder="Ej. Tejido artesanal de lana natural"
              />
            </div>

            <div className={estilos.filaDoble}>
              <div className={estilos.campo}>
                <label htmlFor="prod-precio" className={estilos.etiqueta}>
                  Precio (ARS) <span aria-hidden="true">*</span>
                </label>
                <input
                  id="prod-precio"
                  name="precio"
                  type="text"
                  inputMode="decimal"
                  required
                  value={precioTexto}
                  onChange={(e) => setPrecioTexto(e.target.value)}
                  disabled={guardando}
                  aria-invalid={errores.precio ? 'true' : 'false'}
                  aria-describedby={errores.precio ? 'prod-precio-error' : undefined}
                  className={`${estilos.input} numeros-tabulares ${
                    errores.precio ? estilos.inputError : ''
                  }`}
                  placeholder="15000"
                />
                {errores.precio && (
                  <p id="prod-precio-error" role="alert" className={estilos.mensajeErrorCampo}>
                    {errores.precio}
                  </p>
                )}
              </div>

              <div className={estilos.campo}>
                <label htmlFor="prod-stock" className={estilos.etiqueta}>
                  Stock disponible <span aria-hidden="true">*</span>
                </label>
                <input
                  id="prod-stock"
                  name="stock"
                  type="text"
                  inputMode="numeric"
                  required
                  value={stockTexto}
                  onChange={(e) => setStockTexto(e.target.value)}
                  disabled={guardando}
                  aria-invalid={errores.stock ? 'true' : 'false'}
                  aria-describedby={errores.stock ? 'prod-stock-error' : undefined}
                  className={`${estilos.input} numeros-tabulares ${
                    errores.stock ? estilos.inputError : ''
                  }`}
                  placeholder="10"
                />
                {errores.stock && (
                  <p id="prod-stock-error" role="alert" className={estilos.mensajeErrorCampo}>
                    {errores.stock}
                  </p>
                )}
              </div>
            </div>

            <div className={estilos.accionesFormulario}>
              <button
                type="submit"
                className={estilos.botonPrimario}
                disabled={guardando}
                aria-busy={guardando}
              >
                {guardando
                  ? 'Guardando...'
                  : editandoId
                    ? 'Guardar cambios'
                    : 'Publicar producto'}
              </button>

              {editandoId && (
                <button
                  type="button"
                  className={estilos.botonSecundario}
                  onClick={limpiarFormulario}
                  disabled={guardando}
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>
        </div>

        <div className={estilos.panelListado}>
          <div className={estilos.cabeceraListado}>
            <h2 className={estilos.subtitulo}>Mi catálogo</h2>
            {estadoProductos === 'exito' && (
              <p className={`${estilos.resumenTexto} numeros-tabulares`}>
                {resumen.total} activos · {resumen.sinStock} sin stock
              </p>
            )}
          </div>

          {estadoProductos === 'cargando' && (
            <p role="status" aria-live="polite" className={estilos.estadoInfo}>
              Cargando tus productos...
            </p>
          )}

          {estadoProductos === 'error' && errorProductos && (
            <div role="alert" className={estilos.alertaError}>
              <span>{errorProductos}</span>
              <button
                type="button"
                className={estilos.botonSecundario}
                onClick={() => void dispatch(cargarProductosCooperativaThunk(cooperativaId))}
              >
                Reintentar
              </button>
            </div>
          )}

          {estadoProductos === 'exito' && productos.length === 0 && (
            <div className={estilos.cajaVacia}>
              <p className={estilos.textoVacio}>
                Todavía no tenés productos publicados. Completá el formulario para sumar el primero.
              </p>
            </div>
          )}

          {estadoProductos === 'exito' && productos.length > 0 && (
            <ul className={estilos.listaProductos}>
              {productos.map((producto) => {
                const confirmando = confirmandoBajaId === producto.id;
                return (
                  <li key={producto.id} className={estilos.itemProducto}>
                    <div className={estilos.itemCabecera}>
                      <div>
                        <h3 className={estilos.nombreProducto}>{producto.nombre}</h3>
                        {producto.descripcion && (
                          <p className={estilos.descripcionProducto}>{producto.descripcion}</p>
                        )}
                      </div>
                      <BadgeStock stock={producto.stock} />
                    </div>

                    <div className={estilos.itemPie}>
                      <span className={`${estilos.precio} numeros-tabulares`}>
                        {formatearPrecioArs(producto.precio)}
                      </span>

                      {confirmando ? (
                        <div className={estilos.confirmacionBaja} role="group" aria-label={`Confirmar baja de ${producto.nombre}`}>
                          <span className={estilos.textoConfirmar}>¿Dar de baja?</span>
                          <button
                            type="button"
                            className={estilos.botonPeligro}
                            onClick={() => void confirmarEliminacion(producto.id)}
                            disabled={guardando}
                          >
                            Confirmar baja
                          </button>
                          <button
                            type="button"
                            className={estilos.botonSecundario}
                            onClick={() => setConfirmandoBajaId(null)}
                            disabled={guardando}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <div className={estilos.accionesItem}>
                          <button
                            type="button"
                            className={estilos.botonSecundario}
                            onClick={() => comenzarEdicion(producto)}
                            disabled={guardando}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className={estilos.botonBaja}
                            onClick={() => setConfirmandoBajaId(producto.id)}
                            disabled={guardando}
                          >
                            Eliminar
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
