export function formatearPrecioArs(monto: number): string {
  const tieneDecimales = Math.round(monto) !== monto;
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: tieneDecimales ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(monto);
}
