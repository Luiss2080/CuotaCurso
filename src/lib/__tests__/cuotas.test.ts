import { debeTenerAviso, estadoPago, estadoVencimiento, fechaAviso, generarToken, mensajeRecordatorio, resumirCuota, validarPago } from '../cuotas';

describe('validarPago (RP-01)', () => {
  it('admite pagos parciales y el saldo exacto', () => {
    expect(validarPago(100, 0, 40)).toBeNull();
    expect(validarPago(100, 40, 60)).toBeNull();
  });
  it('rechaza superar lo que falta, cero y cuotas ya pagadas', () => {
    expect(validarPago(100, 40, 61)).toMatch(/sin superar el monto/);
    expect(validarPago(100, 0, 0)).toMatch(/mayor a cero/);
    expect(validarPago(100, 100, 1)).toMatch(/completa/);
  });
});

describe('resumirCuota', () => {
  const familias = [
    { miembro_id: 1, nombre: 'Ana', alumno: null, telefono: null, pagado: 50 },
    { miembro_id: 2, nombre: 'Beto', alumno: null, telefono: null, pagado: 20 },
    { miembro_id: 3, nombre: 'Cora', alumno: null, telefono: null, pagado: 0 },
  ];
  it('calcula esperado, recaudado, pendiente y estados', () => {
    const r = resumirCuota(50, familias);
    expect(r).toMatchObject({ esperado: 150, recaudado: 70, pendiente: 80, porcentaje: 47, pagaron: 1, parciales: 1, deben: 2 });
    expect(r.filas[0].nombre).toBe('Cora');
    expect(estadoPago(50, 20)).toBe('parcial');
  });
});

describe('vencimientos y avisos (HU-05, RP-05)', () => {
  it('clasifica según los días de aviso', () => {
    expect(estadoVencimiento(null, '2026-05-10', 3)).toBe('sin_fecha');
    expect(estadoVencimiento('2026-05-09', '2026-05-10', 3)).toBe('vencida');
    expect(estadoVencimiento('2026-05-10', '2026-05-10', 3)).toBe('hoy');
    expect(estadoVencimiento('2026-05-12', '2026-05-10', 3)).toBe('por_vencer');
    expect(estadoVencimiento('2026-05-30', '2026-05-10', 3)).toBe('al_dia');
  });
  it('programa el aviso N días antes y nunca en el pasado', () => {
    expect(fechaAviso('2026-05-20', 3, '2026-05-10')).toBe('2026-05-17');
    expect(fechaAviso('2026-05-11', 3, '2026-05-10')).toBe('2026-05-10');
    expect(fechaAviso('2026-05-01', 3, '2026-05-10')).toBeNull();
  });
  it('cancela el aviso cuando ya pagaron todos', () => {
    expect(debeTenerAviso({ pendiente: 0 }, '2026-05-20', '2026-05-10')).toBe(false);
    expect(debeTenerAviso({ pendiente: 10 }, '2026-05-20', '2026-05-10')).toBe(true);
  });
});

describe('mensajes', () => {
  it('el recordatorio solo menciona la deuda propia (RP-03)', () => {
    const t = mensajeRecordatorio({ nombre: 'Rosa Quispe', concepto: 'Paseo', grupo: '5.º B', debe: 30, vence: null, hoy: '2026-05-10' });
    expect(t).toContain('Rosa');
    expect(t).toContain('Paseo');
  });
  it('genera tokens del largo pedido', () => {
    expect(generarToken(12)).toHaveLength(12);
  });
});
