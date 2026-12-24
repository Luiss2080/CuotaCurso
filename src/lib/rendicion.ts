/** Rendición de cuentas del período (HU-04): el saldo siempre sale de ingresos menos gastos (RP-04). */
import { redondear } from './format';

export const MENSAJE_RP04 = 'El saldo cuadra con ingresos menos gastos.';
export const MENSAJE_RP02 = 'Un gasto sin foto queda marcado sin respaldo.';

export type MovimientoRendicion = { fecha: string; monto: number };
export type GastoRendicion = MovimientoRendicion & { concepto: string; categoria: string; foto_uri: string | null };

export type Rendicion = {
  saldoInicial: number;
  ingresos: number;
  gastos: number;
  saldoFinal: number;
  sinRespaldo: number;
  /** RP-04: comprobación cruzada; si es false hay datos inconsistentes. */
  cuadra: boolean;
  porCategoria: { categoria: string; total: number }[];
};

/** Un gasto sin foto queda marcado sin respaldo (RP-02). */
export const tieneRespaldo = (g: { foto_uri: string | null | undefined }) => !!g.foto_uri;

export function validarPeriodo(desde: string, hasta: string): string | null {
  if (!desde || !hasta) return 'Elige las dos fechas del período';
  if (desde > hasta) return 'La fecha de inicio no puede ser posterior a la de fin';
  return null;
}

/**
 * Arma la rendición de un período con todos los pagos y gastos del grupo: lo anterior a `desde`
 * forma el saldo inicial y lo del período, los ingresos y gastos.
 */
export function calcularRendicion(pagos: MovimientoRendicion[], gastos: GastoRendicion[], desde: string, hasta: string): Rendicion {
  const dentro = (m: MovimientoRendicion) => m.fecha.slice(0, 10) >= desde && m.fecha.slice(0, 10) <= hasta;
  const antes = (m: MovimientoRendicion) => m.fecha.slice(0, 10) < desde;
  const suma = (l: MovimientoRendicion[]) => redondear(l.reduce((s, m) => s + m.monto, 0));
  const gastosPeriodo = gastos.filter(dentro);
  const saldoInicial = redondear(suma(pagos.filter(antes)) - suma(gastos.filter(antes)));
  const ingresos = suma(pagos.filter(dentro));
  const totalGastos = suma(gastosPeriodo);
  const saldoFinal = redondear(saldoInicial + ingresos - totalGastos);
  const categorias = new Map<string, number>();
  for (const g of gastosPeriodo) categorias.set(g.categoria, redondear((categorias.get(g.categoria) ?? 0) + g.monto));
  // Comprobación con el total histórico hasta el fin del período.
  const hastaFin = (m: MovimientoRendicion) => m.fecha.slice(0, 10) <= hasta;
  const cuadra = Math.abs(saldoFinal - redondear(suma(pagos.filter(hastaFin)) - suma(gastos.filter(hastaFin)))) < 0.005;
  return {
    saldoInicial,
    ingresos,
    gastos: totalGastos,
    saldoFinal,
    sinRespaldo: gastosPeriodo.filter((g) => !tieneRespaldo(g)).length,
    cuadra,
    porCategoria: [...categorias].map(([categoria, total]) => ({ categoria, total })).sort((a, b) => b.total - a.total),
  };
}
