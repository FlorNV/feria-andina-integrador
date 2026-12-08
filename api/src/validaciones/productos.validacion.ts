import { ErrorValidacion } from '../errores/errores';

export interface ProductoDatosEntrada {
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
}

export function validarProductoEntrada(body: unknown): ProductoDatosEntrada {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ErrorValidacion('El cuerpo de la petición debe ser un objeto JSON');
  }

  const { nombre, descripcion, precio, stock } = body as Record<string, unknown>;

  if (typeof nombre !== 'string' || nombre.trim().length === 0) {
    throw new ErrorValidacion('El campo nombre es obligatorio');
  }

  if (descripcion !== undefined && typeof descripcion !== 'string') {
    throw new ErrorValidacion('El campo descripcion debe ser una cadena de texto');
  }

  if (typeof precio !== 'number' || !Number.isFinite(precio) || precio < 0) {
    throw new ErrorValidacion('El campo precio debe ser un número mayor o igual a 0');
  }

  if (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0) {
    throw new ErrorValidacion('El campo stock debe ser un entero mayor o igual a 0');
  }

  const entrada: ProductoDatosEntrada = {
    nombre: nombre.trim(),
    precio,
    stock,
  };

  if (descripcion !== undefined) {
    const descripcionLimpia = descripcion.trim();
    if (descripcionLimpia.length > 0) {
      entrada.descripcion = descripcionLimpia;
    }
  }

  return entrada;
}
