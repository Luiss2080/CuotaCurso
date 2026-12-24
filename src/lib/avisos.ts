/** Avisos de las colectas (como las alertas de CrucePass): se calculan con los datos, sin servidor. */
import { estadoVencimiento, textoVencimiento } from './cuotas';
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';

export type TipoAviso = 'por_vencer' | 'vencida' | 'sin_respaldo' | 'completa';

export type AvisoCuota = {
  /** Clave estable para marcar como leído (cambia si cambia la situación). */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  detalle: string;
  /** Ruta que abre el aviso. */
  ruta: string;
  urgente: boolean;
};

export type DatosAvisos = {
  hoy: string;
  cuotas: { id: number; concepto: string; grupo: string; vence: string | null; dias_aviso: number; pendiente: number; familias: number; deben: number; recaudado: number }[];
  gastosSinRespaldo: { id: number; concepto: string; monto: number; fecha: string }[];
  avisarPorVencer: boolean;
  avisarVencidas: boolean;
  avisarSinRespaldo: boolean;
};

export function generarAvisos(d: DatosAvisos): AvisoCuota[] {
  const lista: AvisoCuota[] = [];
  for (const c of d.cuotas) {
    const estado = estadoVencimiento(c.vence, d.hoy, c.dias_aviso);
    const ruta = `/colecta/${c.id}`;
    if (c.pendiente <= 0) {
      // RP-05: con todos al día el aviso de cobro desaparece y queda solo la buena noticia.
      if (c.familias > 0 && c.recaudado > 0) lista.push({ clave: `completa:${c.id}`, tipo: 'completa', titulo: `Todos pagaron «${c.concepto}»`, detalle: `${c.grupo} · ${formatearMonto(c.recaudado)} recaudados`, ruta, urgente: false });
      continue;
    }
    const quienes = `${c.deben} ${c.deben === 1 ? 'familia debe' : 'familias deben'} ${formatearMonto(c.pendiente)}`;
    if (d.avisarVencidas && estado === 'vencida') {
      lista.push({ clave: `vencida:${c.id}:${Math.round(c.pendiente)}`, tipo: 'vencida', titulo: `«${c.concepto}» ya venció`, detalle: `${c.grupo} · ${quienes}`, ruta, urgente: true });
    } else if (d.avisarPorVencer && (estado === 'por_vencer' || estado === 'hoy')) {
      lista.push({ clave: `vence:${c.id}:${c.vence}:${Math.round(c.pendiente)}`, tipo: 'por_vencer', titulo: `«${c.concepto}»: ${textoVencimiento(c.vence, d.hoy).toLowerCase()}`, detalle: `${c.grupo} · ${quienes}`, ruta, urgente: estado === 'hoy' });
    }
  }
  if (d.avisarSinRespaldo) {
    for (const g of d.gastosSinRespaldo) {
      lista.push({ clave: `foto:${g.id}`, tipo: 'sin_respaldo', titulo: `«${g.concepto}» no tiene comprobante`, detalle: `${formatearMonto(g.monto)} · ${fechaCorta(g.fecha)} · sube la foto para rendir cuentas`, ruta: `/gasto?id=${g.id}`, urgente: false });
    }
  }
  return lista.sort((a, b) => Number(b.urgente) - Number(a.urgente));
}
