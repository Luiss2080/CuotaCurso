/** Datos para los avisos: colectas abiertas con lo que falta y gastos sin comprobante. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { DatosAvisos } from '../lib/avisos';

type Datos = Pick<DatosAvisos, 'cuotas' | 'gastosSinRespaldo'>;

/** Con `miembroId` (rol familia) solo cuenta lo de esa familia: nunca las deudas de otras (RP-03). */
export async function datosAvisos(db: SQLiteDatabase, miembroId: number | null): Promise<Datos> {
  const filtroM = miembroId != null ? 'AND m.id = ?' : '';
  const args = miembroId != null ? [miembroId] : [];
  const cuotas = await db.getAllAsync<DatosAvisos['cuotas'][number]>(
    `SELECT q.id, q.concepto, g.nombre AS grupo, q.vence, g.dias_aviso,
      COUNT(m.id) AS familias,
      SUM(CASE WHEN COALESCE(t.pagado, 0) < q.monto - 0.004 THEN 1 ELSE 0 END) AS deben,
      COALESCE(SUM(MIN(COALESCE(t.pagado, 0), q.monto)), 0) AS recaudado,
      COALESCE(SUM(MAX(0, q.monto - COALESCE(t.pagado, 0))), 0) AS pendiente
      FROM cuotas q JOIN grupos g ON g.id = q.grupo_id
      JOIN miembros m ON m.grupo_id = q.grupo_id AND m.activo = 1 ${filtroM}
      LEFT JOIN (SELECT cuota_id, miembro_id, SUM(monto) AS pagado FROM pagos GROUP BY cuota_id, miembro_id) t ON t.cuota_id = q.id AND t.miembro_id = m.id
      WHERE q.cerrada = 0 GROUP BY q.id ORDER BY q.vence`,
    ...args,
  );
  const gastosSinRespaldo = miembroId != null ? [] : await db.getAllAsync<DatosAvisos['gastosSinRespaldo'][number]>('SELECT id, concepto, monto, fecha FROM gastos WHERE foto_uri IS NULL ORDER BY fecha DESC LIMIT 30');
  return { cuotas, gastosSinRespaldo };
}
