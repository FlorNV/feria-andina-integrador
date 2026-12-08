import { NoAutenticado } from '../errores/errores';
import type { RepositorioDatos } from '../repositorios/repositorio';
import type { LoginResponse, Usuario, UsuarioPublico } from '../tipos/dominio';
import type { LoginInput } from '../validaciones/auth.validacion';
import { verificarPassword } from './password.servicio';
import type { StoreSesiones } from './sesiones.store';

export function aUsuarioPublico(usuario: Usuario): UsuarioPublico {
  const publico: UsuarioPublico = {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  };

  if (usuario.cooperativaId !== undefined) {
    publico.cooperativaId = usuario.cooperativaId;
  }

  return publico;
}

export async function iniciarSesion(
  repositorio: RepositorioDatos,
  sesiones: StoreSesiones,
  credenciales: LoginInput,
): Promise<LoginResponse> {
  const usuario = await repositorio.transaccion((datos) =>
    datos.usuarios.find((u) => u.email.trim().toLowerCase() === credenciales.email),
  );

  if (!usuario || !verificarPassword(credenciales.password, usuario.passwordHash)) {
    throw new NoAutenticado('Credenciales inválidas');
  }

  const sesion = sesiones.crear(usuario.id);

  return {
    token: sesion.token,
    usuario: aUsuarioPublico(usuario),
  };
}

export async function obtenerUsuarioPorToken(
  repositorio: RepositorioDatos,
  sesiones: StoreSesiones,
  token: string,
): Promise<UsuarioPublico> {
  const sesion = sesiones.obtener(token);
  if (!sesion) {
    throw new NoAutenticado('Sesión inválida o expirada');
  }

  const usuario = await repositorio.transaccion((datos) =>
    datos.usuarios.find((u) => u.id === sesion.usuarioId),
  );

  if (!usuario) {
    throw new NoAutenticado('Sesión inválida o expirada');
  }

  return aUsuarioPublico(usuario);
}
