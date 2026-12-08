import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  iniciarSesionThunk,
  limpiarErrorSesion,
  seleccionarErrorSesion,
  seleccionarEstaAutenticado,
  seleccionarEstadoSesion,
} from '../store/slices/sesionSlice';
import estilos from './LoginPagina.module.css';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPagina() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const estaAutenticado = useAppSelector(seleccionarEstaAutenticado);
  const estado = useAppSelector(seleccionarEstadoSesion);
  const errorServidor = useAppSelector(seleccionarErrorSesion);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [errorEmail, setErrorEmail] = useState<string | null>(null);
  const [errorPassword, setErrorPassword] = useState<string | null>(null);

  useEffect(() => {
    if (estaAutenticado) {
      navigate('/panel', { replace: true });
    }
  }, [estaAutenticado, navigate]);

  const cargando = estado === 'cargando';

  function manejarCambioEmail(valor: string) {
    setEmail(valor);
    if (errorEmail) {
      setErrorEmail(null);
    }
    if (errorServidor) {
      dispatch(limpiarErrorSesion());
    }
  }

  function manejarCambioPassword(valor: string) {
    setPassword(valor);
    if (errorPassword) {
      setErrorPassword(null);
    }
    if (errorServidor) {
      dispatch(limpiarErrorSesion());
    }
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const emailLimpio = email.trim();
    let hayError = false;

    if (!REGEX_EMAIL.test(emailLimpio)) {
      setErrorEmail('Ingresá un correo electrónico válido.');
      hayError = true;
    } else {
      setErrorEmail(null);
    }

    if (password.length === 0) {
      setErrorPassword('Ingresá tu contraseña.');
      hayError = true;
    } else {
      setErrorPassword(null);
    }

    if (hayError) {
      return;
    }

    await dispatch(
      iniciarSesionThunk({
        email: emailLimpio,
        password,
      }),
    );
  }

  return (
    <section className={estilos.contenedor} aria-labelledby="titulo-ingresar">
      <div className={estilos.tarjeta}>
        <h1 id="titulo-ingresar" className={estilos.titulo}>
          Ingresar a Feria Andina
        </h1>
        <p className={estilos.subtitulo}>
          Accedé como cooperativa para gestionar tu catálogo y pedidos, o como comprador para
          confirmar tus compras.
        </p>

        {errorServidor && (
          <div role="alert" className={estilos.alertaError}>
            {errorServidor}
          </div>
        )}

        <form
          className={estilos.formulario}
          onSubmit={manejarEnvio}
          noValidate
          aria-labelledby="titulo-ingresar"
        >
          <div className={estilos.campo}>
            <label htmlFor="login-email" className={estilos.etiqueta}>
              Correo electrónico <span aria-hidden="true">*</span>
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              required
              value={email}
              onChange={(e) => manejarCambioEmail(e.target.value)}
              disabled={cargando}
              aria-invalid={errorEmail ? 'true' : 'false'}
              aria-describedby={
                errorEmail ? 'login-email-ayuda login-email-error' : 'login-email-ayuda'
              }
              className={`${estilos.input} ${errorEmail ? estilos.inputError : ''}`}
              placeholder="ejemplo@cooperativa.com"
            />
            <p id="login-email-ayuda" className={estilos.ayuda}>
              Se usa únicamente para validar tu acceso y tu rol en la feria.
            </p>
            {errorEmail && (
              <p id="login-email-error" role="alert" className={estilos.mensajeCampoError}>
                {errorEmail}
              </p>
            )}
          </div>

          <div className={estilos.campo}>
            <label htmlFor="login-password" className={estilos.etiqueta}>
              Contraseña <span aria-hidden="true">*</span>
            </label>
            <div className={estilos.grupoPassword}>
              <input
                id="login-password"
                name="password"
                type={mostrarPassword ? 'text' : 'password'}
                autoComplete="current-password"
                enterKeyHint="go"
                required
                value={password}
                onChange={(e) => manejarCambioPassword(e.target.value)}
                disabled={cargando}
                aria-invalid={errorPassword ? 'true' : 'false'}
                aria-describedby={errorPassword ? 'login-password-error' : undefined}
                className={`${estilos.input} ${estilos.inputPassword} ${
                  errorPassword ? estilos.inputError : ''
                }`}
              />
              <button
                type="button"
                className={estilos.botonAlternar}
                onClick={() => setMostrarPassword((prev) => !prev)}
                aria-pressed={mostrarPassword}
                disabled={cargando}
              >
                {mostrarPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            {errorPassword && (
              <p id="login-password-error" role="alert" className={estilos.mensajeCampoError}>
                {errorPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            className={estilos.botonEnviar}
            disabled={cargando}
            aria-busy={cargando}
          >
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <div className={estilos.pieFormulario}>
          <Link to="/" className={estilos.enlaceVolver}>
            Volver al catálogo público
          </Link>
        </div>
      </div>
    </section>
  );
}
