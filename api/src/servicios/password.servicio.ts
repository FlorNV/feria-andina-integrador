import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const LONGITUD_CLAVE = 64;
const PREFIJO = 'scrypt';

export function hashearPassword(
  password: string,
  saltHex: string = randomBytes(16).toString('hex'),
): string {
  const salt = Buffer.from(saltHex, 'hex');
  const derivado = scryptSync(password, salt, LONGITUD_CLAVE);
  return `${PREFIJO}$${saltHex}$${derivado.toString('hex')}`;
}

export function verificarPassword(password: string, passwordHash: string): boolean {
  const partes = passwordHash.split('$');
  if (partes.length !== 3) {
    return false;
  }

  const [algoritmo, saltHex, hashHex] = partes;
  if (algoritmo !== PREFIJO || !saltHex || !hashHex) {
    return false;
  }

  if (!/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(hashHex)) {
    return false;
  }

  const esperado = Buffer.from(hashHex, 'hex');
  if (esperado.length !== LONGITUD_CLAVE) {
    return false;
  }

  const salt = Buffer.from(saltHex, 'hex');
  const calculado = scryptSync(password, salt, LONGITUD_CLAVE);

  if (calculado.length !== esperado.length) {
    return false;
  }

  return timingSafeEqual(calculado, esperado);
}
