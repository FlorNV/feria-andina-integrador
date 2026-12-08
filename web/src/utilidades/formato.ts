export function formatearPrecioArs(monto: number): string {
  const tieneDecimales = Math.round(monto) !== monto;
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: tieneDecimales ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(monto);
}

export function formatearFechaHora(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) {
    return iso;
  }

  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(fecha);
}

const MESES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function formatearMesAnio(anioMes: string): string {
  const partes = anioMes.split('-');
  if (partes.length !== 2) {
    return anioMes;
  }
  const anio = partes[0];
  const mesNum = Number(partes[1]);
  const nombreMes = MESES_ES[mesNum - 1];
  if (!anio || !nombreMes) {
    return anioMes;
  }
  return `${nombreMes} ${anio}`;
}
