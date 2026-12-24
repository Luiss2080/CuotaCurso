/** HTML de los PDF (rendición de cuentas y recibo de pago) y CSV. Sin dependencias: se prueba en Jest. */
import { nombreMetodo } from './cuotas';
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';
import { MENSAJE_RP02, type Rendicion } from './rendicion';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; }
  .banda { background: linear-gradient(90deg, #831843, #9d174d, #db2777); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .92; font-size: 13px; }
  h2 { font-size: 15px; border-left: 4px solid #ec4899; padding-left: 8px; margin: 22px 0 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding: 6px 4px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .kpis { display: flex; gap: 10px; margin-top: 16px; } .kpis div { flex: 1; background: #fce7f3; border-radius: 14px; padding: 10px 12px; }
  .kpis span { display: block; font-size: 11px; color: #64748b; } .kpis b { font-size: 16px; }
  .total { display: flex; justify-content: space-between; background: #fce7f3; border-radius: 999px; padding: 10px 18px; margin-top: 14px; font-weight: 800; font-size: 16px; }
  .sin { color: #c2410c; font-weight: 700; } .ok { color: #15803d; font-weight: 700; }
  .pie { margin-top: 26px; color: #64748b; font-size: 11px; text-align: center; }
  .firmas { display: flex; gap: 40px; margin-top: 46px; } .firmas div { flex: 1; border-top: 1px solid #94a3b8; padding-top: 6px; text-align: center; font-size: 12px; color: #475569; }
`;

function pagina(titulo: string, cuerpo: string, generado: string): string {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con CuotaCurso el ${fechaCorta(generado)}. Documento interno del grupo, sin valor fiscal.</p></body></html>`;
}

export const rango = (desde: string, hasta: string) => (desde === hasta ? fechaCorta(desde) : `${fechaCorta(desde)} al ${fechaCorta(hasta)}`);

export type DatosHtmlRendicion = {
  organizacion: string;
  grupo: string;
  desde: string;
  hasta: string;
  rendicion: Rendicion;
  pagos: { fecha: string; familia: string; concepto: string; monto: number }[];
  gastos: { fecha: string; concepto: string; categoria: string; monto: number; foto_uri: string | null }[];
  deudores: { nombre: string; concepto: string; debe: number }[];
  nombreCategoria: (c: string) => string;
};

/** Rendición de cuentas del período (HU-04): ingresos, gastos, saldo y deudores. */
export function htmlRendicion(d: DatosHtmlRendicion, generado: string): string {
  const r = d.rendicion;
  const filasPagos = d.pagos.map((p) => `<tr><td>${fechaCorta(p.fecha)}</td><td>${escapar(p.familia)}</td><td>${escapar(p.concepto)}</td><td class="n">${formatearMonto(p.monto)}</td></tr>`).join('');
  const filasGastos = d.gastos
    .map((g) => `<tr><td>${fechaCorta(g.fecha)}</td><td>${escapar(g.concepto)}</td><td>${escapar(d.nombreCategoria(g.categoria))}</td><td>${g.foto_uri ? '<span class="ok">Con foto</span>' : '<span class="sin">Sin respaldo</span>'}</td><td class="n">${formatearMonto(g.monto)}</td></tr>`)
    .join('');
  const filasCategorias = r.porCategoria.map((c) => `<tr><td>${escapar(d.nombreCategoria(c.categoria))}</td><td class="n">${formatearMonto(c.total)}</td></tr>`).join('');
  const filasDeudores = d.deudores.map((m) => `<tr><td>${escapar(m.nombre)}</td><td>${escapar(m.concepto)}</td><td class="n">${formatearMonto(m.debe)}</td></tr>`).join('');
  const cuerpo = `
    <div class="banda"><h1>${escapar(d.organizacion || d.grupo)}</h1><p>Rendición de cuentas · ${escapar(d.grupo)} · ${rango(d.desde, d.hasta)}</p></div>
    <div class="kpis"><div><span>Saldo inicial</span><b>${formatearMonto(r.saldoInicial)}</b></div><div><span>Ingresos</span><b>${formatearMonto(r.ingresos)}</b></div><div><span>Gastos</span><b>${formatearMonto(r.gastos)}</b></div><div><span>Saldo final</span><b>${formatearMonto(r.saldoFinal)}</b></div></div>
    <h2>Ingresos (pagos de las familias)</h2>
    ${filasPagos ? `<table><tr><th>Fecha</th><th>Familia</th><th>Colecta</th><th class="n">Monto</th></tr>${filasPagos}</table>` : '<p>Sin pagos en el período.</p>'}
    <h2>Gastos</h2>
    ${filasGastos ? `<table><tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th>Comprobante</th><th class="n">Monto</th></tr>${filasGastos}</table>` : '<p>Sin gastos en el período.</p>'}
    ${r.sinRespaldo ? `<p class="sin">${r.sinRespaldo} ${r.sinRespaldo === 1 ? 'gasto' : 'gastos'} sin foto. ${MENSAJE_RP02}</p>` : ''}
    ${filasCategorias ? `<h2>Gastos por categoría</h2><table>${filasCategorias}</table>` : ''}
    <h2>Deudores al día de hoy</h2>
    ${filasDeudores ? `<table><tr><th>Familia</th><th>Colecta</th><th class="n">Debe</th></tr>${filasDeudores}</table>` : '<p class="ok">Todas las familias están al día.</p>'}
    <div class="total"><span>Saldo final = ${formatearMonto(r.saldoInicial)} + ${formatearMonto(r.ingresos)} - ${formatearMonto(r.gastos)}</span><span>${formatearMonto(r.saldoFinal)}</span></div>
    <div class="firmas"><div>Firma del tesorero</div><div>Firma del revisor</div></div>`;
  return pagina(`Rendición ${d.grupo}`, cuerpo, generado);
}

export type DatosRecibo = { numero: number; organizacion: string; grupo: string; familia: string; alumno: string | null; concepto: string; monto: number; fecha: string; metodo: string; pagadoTotal: number; montoCuota: number; registradoPor: string | null };

/** Recibo de un pago (interno, sin valor fiscal). */
export function htmlRecibo(d: DatosRecibo, generado: string): string {
  const falta = Math.max(0, d.montoCuota - d.pagadoTotal);
  const cuerpo = `
    <div class="banda"><h1>${escapar(d.organizacion || d.grupo)}</h1><p>Recibo de pago N.° ${d.numero} · ${fechaCorta(d.fecha)}</p></div>
    <h2>Datos del pago</h2>
    <table>
      <tr><td>Familia</td><td class="n">${escapar(d.familia)}${d.alumno ? ` (${escapar(d.alumno)})` : ''}</td></tr>
      <tr><td>Grupo</td><td class="n">${escapar(d.grupo)}</td></tr>
      <tr><td>Colecta</td><td class="n">${escapar(d.concepto)}</td></tr>
      <tr><td>Forma de pago</td><td class="n">${escapar(nombreMetodo(d.metodo))}</td></tr>
      <tr><td>Cuota por persona</td><td class="n">${formatearMonto(d.montoCuota)}</td></tr>
      <tr><td>Pagado hasta ahora</td><td class="n">${formatearMonto(d.pagadoTotal)}</td></tr>
      <tr><td>Falta</td><td class="n">${falta > 0 ? formatearMonto(falta) : '<span class="ok">Cuota completa</span>'}</td></tr>
    </table>
    <div class="total"><span>Monto recibido</span><span>${formatearMonto(d.monto)}</span></div>
    <div class="firmas"><div>${escapar(d.registradoPor ?? 'Tesorero')}</div><div>Recibí conforme</div></div>`;
  return pagina(`Recibo ${d.numero}`, cuerpo, generado);
}

/** Texto corto del recibo para WhatsApp. */
export function textoRecibo(d: DatosRecibo): string {
  const falta = Math.max(0, d.montoCuota - d.pagadoTotal);
  return `Recibo N.° ${d.numero} · ${d.grupo}\n${d.familia}: pagaste ${formatearMonto(d.monto)} de «${d.concepto}» el ${fechaCorta(d.fecha)} (${nombreMetodo(d.metodo)}).\n${falta > 0 ? `Falta ${formatearMonto(falta)}.` : 'Cuota completa. Gracias.'}`;
}

const celda = (v: string) => (/[;"\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const num = (n: number) => n.toFixed(2).replace('.', ',');

/** CSV con punto y coma (Excel en español), decimales con coma y BOM para las tildes. */
export function csv(encabezados: string[], filas: (string | number)[][]): string {
  return '\uFEFF' + [encabezados.map(celda).join(';'), ...filas.map((f) => f.map((v) => celda(typeof v === 'number' ? num(v) : v)).join(';'))].join('\r\n');
}
