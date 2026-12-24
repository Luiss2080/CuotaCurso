import { anchoCelda } from '../diseno';
import { leerTextos, PREFERENCIAS_INICIALES } from '../preferencias';

describe('preferencias', () => {
  it('sin nada guardado quedan las iniciales', () => {
    expect(leerTextos({})).toEqual(PREFERENCIAS_INICIALES);
  });
  it('lee booleanos guardados', () => {
    const p = leerTextos({ bienvenida: '1', avisarPorVencer: '0', avisarSinRespaldo: '0' });
    expect(p.bienvenida).toBe(true);
    expect(p.avisarPorVencer).toBe(false);
    expect(p.avisarSinRespaldo).toBe(false);
    expect(p.avisarVencidas).toBe(true);
  });
  it('lee el aviso diario y su hora', () => {
    const p = leerTextos({ avisoDiario: '1', horaAviso: '8' });
    expect(p.avisoDiario).toBe(true);
    expect(p.horaAviso).toBe(8);
  });
  it('valores raros vuelven a los iniciales', () => {
    expect(leerTextos({ tema: 'rosa' }).tema).toBe('sistema');
    expect(leerTextos({ horaAviso: '3' }).horaAviso).toBe(20);
  });
});

describe('diseño', () => {
  it('reparte el ancho en columnas con hueco', () => {
    expect(anchoCelda(700, 2, 20)).toBe(340);
    expect(anchoCelda(380, 1)).toBe(380);
  });
});
