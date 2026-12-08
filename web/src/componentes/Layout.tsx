import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { cerrarSesion } from '../store/slices/sesionSlice';
import estilos from './Layout.module.css';

interface PropiedadesLayout {
  children: ReactNode;
}

export function Layout({ children }: PropiedadesLayout) {
  const usuario = useAppSelector((state) => state.sesion.usuario);
  const dispatch = useAppDispatch();

  return (
    <div className={estilos.contenedor}>
      <a href="#contenido-principal" className={estilos.saltarContenido}>
        Saltar al contenido principal
      </a>

      <header className={estilos.encabezado}>
        <div className={estilos.encabezadoInterior}>
          <NavLink to="/" className={estilos.marca}>
            <svg
              className={estilos.isotipo}
              viewBox="0 0 28 28"
              width="28"
              height="28"
              aria-hidden="true"
              focusable="false"
            >
              <rect
                x="2"
                y="2"
                width="24"
                height="24"
                rx="6"
                fill="currentColor"
                fillOpacity="0.14"
              />
              <path
                d="M5 20L11.5 10.5L16 16.5L19 12.5L23 20H5Z"
                fill="currentColor"
              />
              <circle cx="19.5" cy="8.5" r="2" fill="currentColor" />
            </svg>
            <span className={estilos.marcaTexto}>
              <span className={estilos.marcaNombre}>Feria Andina</span>
              <span className={estilos.marcaSub}>Cooperativas de la Quebrada</span>
            </span>
          </NavLink>

          <nav className={estilos.navegacion} aria-label="Navegación principal">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `${estilos.enlace} ${isActive ? estilos.enlaceActivo : ''}`
              }
            >
              Catálogo
            </NavLink>

            {usuario ? (
              <>
                <NavLink
                  to="/panel"
                  className={({ isActive }) =>
                    `${estilos.enlace} ${isActive ? estilos.enlaceActivo : ''}`
                  }
                >
                  {usuario.rol === 'cooperativa' ? 'Mi cooperativa' : 'Mis pedidos'}
                </NavLink>
                <button
                  type="button"
                  className={estilos.botonSalir}
                  onClick={() => dispatch(cerrarSesion())}
                >
                  Salir
                </button>
              </>
            ) : (
              <NavLink
                to="/ingresar"
                className={({ isActive }) =>
                  `${estilos.enlacePrimario} ${isActive ? estilos.enlaceActivo : ''}`
                }
              >
                Ingresar
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main id="contenido-principal" className={estilos.principal}>
        {children}
      </main>

      <footer className={estilos.pie}>
        <div className={estilos.pieInterior}>
          <p className={estilos.pieTexto}>
            Feria Andina · Cardón Software para la cooperativa Manos de la Quebrada.
          </p>
        </div>
      </footer>
    </div>
  );
}
