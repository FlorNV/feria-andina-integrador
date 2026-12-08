import { ErrorValidacion } from '../errores/errores';

export interface FiltroVentas {
  desde?: string;
  hasta?: string;
}

const PATRON_FECHA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function validarFechaIso(
  valor: unknown,
  nombreCampo: 'desde' | 'hasta',
): string | undefined {
  if (valor === undefined) {
    return undefined;
  }

  if (typeof valor !== 'string') {
    throw new ErrorValidacion(
      `El parámetro ${nombreCampo} debe tener formato YYYY-MM-DD`,
    );
  }

  const limpia = valor.trim();
  const coincidencia = PATRON_FECHA_ISO.exec(limpia);
  if (!coincidencia) {
    throw new ErrorValidacion(
      `El parámetro ${nombreCampo} debe tener formato YYYY-MM-DD`,
    );
  }

  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const dia = Number(coincidencia[3]);

  const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
  if (
    fechaUtc.getUTCFullYear() !== anio ||
    fechaUtc.getUTCMonth() !== mes - 1 ||
    fechaUtc.getUTCDate() !== dia
  ) {
    throw new ErrorValidacion(`La fecha ${nombreCampo} no es válida en el calendario`);
  }

  return limpia;
}

export function validarFiltroVentas(query: Record<string, unknown>): FiltroVentas {
  const desde = validarFechaIso(query.desde, 'desde');
  const hasta = validarFechaIso(query.hasta, 'hasta');

  if (desde && hasta && hasta < desde) {
    throw new ErrorValidacion('La fecha hasta no puede ser anterior a desde');
  }

  return {
    ...(desde !== undefined ? { desde } : {}),
    ...(hasta !== undefined ? { hasta } : {}),
  };
}
