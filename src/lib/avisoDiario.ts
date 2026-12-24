import type { AvisoCuota } from './avisos';

/** Horas posibles para el aviso diario local. */
export const HORAS_AVISO = [8, 13, 20] as const;
export type HoraAviso = (typeof HORAS_AVISO)[number];

/** Texto del aviso diario según lo pendiente (sin nombres de familias: se ve en la pantalla bloqueada). */
export function textoAvisoDiario(avisos: Pick<AvisoCuota, 'tipo'>[]): { titulo: string; cuerpo: string } {
  const cuenta = (t: AvisoCuota['tipo']) => avisos.filter((a) => a.tipo === t).length;
  const porVencer = cuenta('por_vencer');
  const vencidas = cuenta('vencida');
  const fotos = cuenta('sin_respaldo');
  const partes: string[] = [];
  if (porVencer) partes.push(`${porVencer} ${porVencer === 1 ? 'colecta por vencer' : 'colectas por vencer'}`);
  if (vencidas) partes.push(`${vencidas} ${vencidas === 1 ? 'colecta vencida con morosos' : 'colectas vencidas con morosos'}`);
  if (fotos) partes.push(`${fotos} ${fotos === 1 ? 'gasto sin comprobante' : 'gastos sin comprobante'}`);
  if (!partes.length) return { titulo: 'Tus colectas están al día', cuerpo: 'Abre CuotaCurso para registrar los pagos y gastos de hoy.' };
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0];
  return { titulo: 'Para revisar hoy', cuerpo: `Tienes ${lista}. Toca para ver los avisos.` };
}

/** Lee la hora guardada; cualquier otro valor vuelve a las 20. */
export function leerHoraAviso(texto: string | undefined): HoraAviso {
  const n = Number(texto);
  return (HORAS_AVISO as readonly number[]).includes(n) ? (n as HoraAviso) : 20;
}
