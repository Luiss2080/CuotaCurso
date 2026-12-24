/** Reglas de las colectas: pagos parciales (RP-01), estado por familia (RP-03) y vencimientos (RP-05). */
import { diasEntre, sumarDias } from './fechas';
import { formatearMonto, redondear } from './format';

export const MENSAJE_RP01 = 'Se admiten pagos parciales sin superar el monto.';

export type EstadoPago = 'pagado' | 'parcial' | 'pendiente';

/** Valida un pago nuevo: mayor a cero y sin pasar lo que falta de la cuota de esa familia. */
export function validarPago(montoCuota: number, yaPagado: number, monto: number): string | null {
  if (!Number.isFinite(monto) || monto <= 0) return 'El monto tiene que ser mayor a cero';
  const falta = redondear(montoCuota - yaPagado);
  if (falta <= 0) return 'Esta familia ya pagó la cuota completa';
  if (redondear(monto) > falta) return `${MENSAJE_RP01} Falta ${formatearMonto(falta)}.`;
  return null;
}

export function estadoPago(monto: number, pagado: number): EstadoPago {
  if (redondear(pagado) >= redondear(monto) && monto > 0) return 'pagado';
  return pagado > 0 ? 'parcial' : 'pendiente';
}

export type FilaFamilia = { miembro_id: number; nombre: string; alumno: string | null; telefono: string | null; pagado: number };
export type FilaEstado = FilaFamilia & { debe: number; estado: EstadoPago };

export type ResumenCuota = {
  esperado: number;
  recaudado: number;
  pendiente: number;
  /** 0 a 100. */
  porcentaje: number;
  pagaron: number;
  parciales: number;
  deben: number;
  filas: FilaEstado[];
};

/** Pagado y pendiente por familia de una colecta con monto por persona (HU-01). */
export function resumirCuota(monto: number, familias: FilaFamilia[]): ResumenCuota {
  const filas = familias.map((f) => {
    const pagado = redondear(Math.min(f.pagado, monto));
    return { ...f, pagado, debe: redondear(Math.max(0, monto - pagado)), estado: estadoPago(monto, pagado) };
  });
  const esperado = redondear(monto * filas.length);
  const recaudado = redondear(filas.reduce((s, f) => s + f.pagado, 0));
  const pendiente = redondear(esperado - recaudado);
  return {
    esperado,
    recaudado,
    pendiente,
    porcentaje: esperado > 0 ? Math.round((recaudado / esperado) * 100) : 0,
    pagaron: filas.filter((f) => f.estado === 'pagado').length,
    parciales: filas.filter((f) => f.estado === 'parcial').length,
    deben: filas.filter((f) => f.estado !== 'pagado').length,
    filas: [...filas].sort((a, b) => b.debe - a.debe || a.nombre.localeCompare(b.nombre)),
  };
}

export type Vencimiento = 'sin_fecha' | 'al_dia' | 'por_vencer' | 'hoy' | 'vencida';

/** Estado del vencimiento según los días de aviso del grupo. */
export function estadoVencimiento(vence: string | null, hoy: string, diasAviso: number): Vencimiento {
  if (!vence) return 'sin_fecha';
  const dias = diasEntre(hoy, vence);
  if (dias < 0) return 'vencida';
  if (dias === 0) return 'hoy';
  return dias <= diasAviso ? 'por_vencer' : 'al_dia';
}

export function textoVencimiento(vence: string | null, hoy: string): string {
  if (!vence) return 'Sin fecha límite';
  const dias = diasEntre(hoy, vence);
  if (dias < 0) return `Venció hace ${-dias} ${dias === -1 ? 'día' : 'días'}`;
  if (dias === 0) return 'Vence hoy';
  if (dias === 1) return 'Vence mañana';
  return `Vence en ${dias} días`;
}

/** Día en que suena el aviso: `diasAviso` antes del vencimiento (o mañana si ya pasó esa fecha). */
export function fechaAviso(vence: string, diasAviso: number, hoy: string): string | null {
  if (diasEntre(hoy, vence) < 0) return null;
  const f = sumarDias(vence, -diasAviso);
  return diasEntre(hoy, f) < 0 ? hoy : f;
}

/** RP-05: el aviso solo sigue programado mientras alguien deba. */
export const debeTenerAviso = (r: Pick<ResumenCuota, 'pendiente'>, vence: string | null, hoy: string) => !!vence && r.pendiente > 0 && diasEntre(hoy, vence) >= 0;

/** Mensaje de WhatsApp para una familia que debe (sin datos de otras familias, RP-03). */
export function mensajeRecordatorio(d: { nombre: string; alumno?: string | null; concepto: string; grupo: string; debe: number; vence: string | null; hoy: string }): string {
  const quien = d.alumno ? ` (${d.alumno})` : '';
  const cuando = d.vence ? ` ${textoVencimiento(d.vence, d.hoy).toLowerCase()}` : '';
  return `Hola ${d.nombre}${quien}. Te recordamos que de la cuota «${d.concepto}» de ${d.grupo} falta ${formatearMonto(d.debe)}${cuando ? ` y${cuando}` : ''}. Gracias por tu aporte.`;
}

/** Mensaje con el estado de una familia: solo sus cuotas y el saldo del grupo. */
export function mensajeEstado(d: { nombre: string; grupo: string; cuotas: { concepto: string; pagado: number; debe: number }[]; saldoGrupo: number }): string {
  const lineas = d.cuotas.map((c) => `- ${c.concepto}: ${c.debe > 0 ? `debes ${formatearMonto(c.debe)}` : 'al día'} (pagado ${formatearMonto(c.pagado)})`);
  const deuda = redondear(d.cuotas.reduce((s, c) => s + c.debe, 0));
  return [`Hola ${d.nombre}, este es tu estado en ${d.grupo}:`, ...lineas, deuda > 0 ? `Total pendiente: ${formatearMonto(deuda)}.` : 'Estás al día. Gracias.', `Saldo del grupo: ${formatearMonto(d.saldoGrupo)}.`].join('\n');
}

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

/** Identificador aleatorio largo para el enlace de la familia (HU-03). */
export function generarToken(largo = 24, aleatorio: () => number = Math.random): string {
  let t = '';
  for (let i = 0; i < largo; i++) t += LETRAS[Math.floor(aleatorio() * LETRAS.length)];
  return t;
}

export const METODOS = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash-outline' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal' },
  { valor: 'qr', texto: 'Pago con QR', icono: 'qr-code-outline' },
] as const;
export type Metodo = (typeof METODOS)[number]['valor'];
export const nombreMetodo = (v: string) => METODOS.find((m) => m.valor === v)?.texto ?? 'Efectivo';
