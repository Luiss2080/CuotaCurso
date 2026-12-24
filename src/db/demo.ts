import type { SQLiteDatabase } from 'expo-sqlite';

import { generarToken } from '../lib/cuotas';
import { aleatorio, COLECTAS_DEMO, FAMILIAS_DEMO, GASTOS_DEMO, GRUPOS_DEMO } from '../lib/demo';
import { sumarDias } from '../lib/fechas';
import { FOTO_DEMO } from '../lib/fotoDemo';
import { hoyISO, redondear } from '../lib/format';

const METODOS = ['efectivo', 'efectivo', 'transferencia', 'qr'];

/**
 * Siembra el espacio de demostración: 3 grupos, 17 familias, 7 colectas con pagos completos, parciales y
 * pendientes (una vence pasado mañana y otras ya vencieron) y gastos con y sin comprobante. Las fechas
 * salen de hoy, así los datos se ven siempre actuales.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy: string = hoyISO()): Promise<void> {
  const ya = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM grupos');
  if ((ya?.n ?? 0) > 0) return;
  const r = aleatorio(20261224);
  const ahora = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    const grupos: number[] = [];
    const familias: number[][] = [];
    for (const [i, g] of GRUPOS_DEMO.entries()) {
      const res = await db.runAsync(
        'INSERT INTO grupos (nombre, tipo, institucion, cuota, periodo, dias_aviso, favorito, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        g.nombre,
        g.tipo,
        g.institucion,
        g.cuota,
        'mensual',
        g.diasAviso,
        g.favorito ? 1 : 0,
        ahora,
      );
      grupos.push(res.lastInsertRowId);
      const ids: number[] = [];
      for (const [nombre, alumno, telefono] of FAMILIAS_DEMO[i]) {
        const m = await db.runAsync(
          'INSERT INTO miembros (grupo_id, nombre, alumno, telefono, token, creado_en) VALUES (?, ?, ?, ?, ?, ?)',
          res.lastInsertRowId,
          nombre,
          alumno,
          telefono,
          generarToken(24, r),
          ahora,
        );
        ids.push(m.lastInsertRowId);
      }
      familias.push(ids);
    }

    for (const c of COLECTAS_DEMO) {
      const creada = sumarDias(hoy, -c.creada);
      const q = await db.runAsync(
        'INSERT INTO cuotas (grupo_id, concepto, monto, vence, creado_en) VALUES (?, ?, ?, ?, ?)',
        grupos[c.g],
        c.concepto,
        c.monto,
        c.vence != null ? sumarDias(hoy, c.vence) : null,
        `${creada}T09:00:00.000Z`,
      );
      const lista = familias[c.g];
      const completas = Math.round(lista.length * c.pagan);
      const parciales = Math.round(lista.length * c.parcial);
      for (const [k, miembro] of lista.entries()) {
        // Rosa Quispe (cuenta «rosa») debe el paseo y una parte del Día del Maestro, para ver su estado.
        const esRosa = c.g === 0 && k === 0;
        const paga = esRosa ? (c.concepto === 'Paseo de fin de año' ? 0 : c.concepto === 'Día del Maestro' ? c.monto / 2 : c.monto) : k < completas ? c.monto : k < completas + parciales ? redondear(c.monto * (0.3 + r() * 0.4)) : 0;
        if (paga <= 0) continue;
        const dias = Math.max(0, c.creada - 2 - Math.floor(r() * Math.max(1, c.creada - 4)));
        const dividir = paga === c.monto && c.monto >= 100 && r() < 0.5;
        const partes = dividir ? [redondear(paga / 2), redondear(paga - redondear(paga / 2))] : [paga];
        for (const [j, monto] of partes.entries()) {
          await db.runAsync(
            'INSERT INTO pagos (cuota_id, miembro_id, monto, fecha, metodo, registrado_por, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
            q.lastInsertRowId,
            miembro,
            monto,
            sumarDias(hoy, -Math.max(0, dias - j * 7)),
            METODOS[Math.floor(r() * METODOS.length)],
            'Lucía Mendoza',
            ahora,
          );
        }
      }
    }

    for (const g of GASTOS_DEMO) {
      await db.runAsync(
        'INSERT INTO gastos (grupo_id, concepto, monto, fecha, categoria, foto_uri, registrado_por, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        grupos[g.g],
        g.concepto,
        g.monto,
        sumarDias(hoy, -g.hace),
        g.categoria,
        g.foto ? FOTO_DEMO : null,
        'Lucía Mendoza',
        ahora,
      );
    }
  });
}
