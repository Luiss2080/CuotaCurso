import { generarAvisos } from '../avisos';
import { calcularRendicion, tieneRespaldo, validarPeriodo } from '../rendicion';

describe('calcularRendicion (RP-04, RP-02)', () => {
  const pagos = [
    { fecha: '2026-01-15', monto: 100 },
    { fecha: '2026-02-10', monto: 200 },
    { fecha: '2026-02-20', monto: 50 },
  ];
  const gastos = [
    { fecha: '2026-01-20', monto: 30, concepto: 'Hojas', categoria: 'material', foto_uri: 'data:x' },
    { fecha: '2026-02-12', monto: 80, concepto: 'Torta', categoria: 'comida', foto_uri: null },
    { fecha: '2026-02-14', monto: 20, concepto: 'Globos', categoria: 'decoracion', foto_uri: 'data:y' },
  ];
  it('saldo = saldo inicial + ingresos − gastos y cuadra', () => {
    const r = calcularRendicion(pagos, gastos, '2026-02-01', '2026-02-28');
    expect(r).toMatchObject({ saldoInicial: 70, ingresos: 250, gastos: 100, saldoFinal: 220, sinRespaldo: 1, cuadra: true });
    expect(r.porCategoria[0]).toEqual({ categoria: 'comida', total: 80 });
  });
  it('un gasto sin foto no tiene respaldo', () => {
    expect(tieneRespaldo({ foto_uri: null })).toBe(false);
    expect(tieneRespaldo({ foto_uri: 'data:x' })).toBe(true);
  });
  it('valida el período', () => {
    expect(validarPeriodo('2026-03-01', '2026-02-01')).toMatch(/posterior/);
    expect(validarPeriodo('2026-01-01', '2026-02-01')).toBeNull();
  });
});

describe('generarAvisos', () => {
  const base = { hoy: '2026-05-10', gastosSinRespaldo: [{ id: 9, concepto: 'Torta', monto: 80, fecha: '2026-05-01' }], avisarPorVencer: true, avisarVencidas: true, avisarSinRespaldo: true };
  const cuota = { id: 1, concepto: 'Paseo', grupo: '5.º B', dias_aviso: 3, familias: 10, deben: 2, recaudado: 400 };
  it('avisa vencidas primero y gastos sin foto', () => {
    const l = generarAvisos({ ...base, cuotas: [{ ...cuota, vence: '2026-05-08', pendiente: 100 }] });
    expect(l.map((a) => a.tipo)).toEqual(['vencida', 'sin_respaldo']);
  });
  it('con todos al día no hay aviso de cobro (RP-05)', () => {
    const l = generarAvisos({ ...base, avisarSinRespaldo: false, cuotas: [{ ...cuota, vence: '2026-05-11', pendiente: 0 }] });
    expect(l.map((a) => a.tipo)).toEqual(['completa']);
  });
});
