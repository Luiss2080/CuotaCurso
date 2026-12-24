/** Gastos del grupo con foto del comprobante (HU-02): sin foto quedan marcados sin respaldo (RP-02). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { patron } from './index';

export type Gasto = {
  id: number;
  grupo_id: number;
  concepto: string;
  monto: number;
  fecha: string;
  categoria: string;
  foto_uri: string | null;
  cuota_id: number | null;
  nota: string | null;
  registrado_por: string | null;
};
export type GastoLista = Omit<Gasto, 'foto_uri'> & { grupo: string; cuota: string | null; con_foto: number };

export type FiltroGasto = 'todos' | 'con_respaldo' | 'sin_respaldo';

/** Lista sin la foto (que pesa) para que la lista sea liviana; la foto se lee al abrir el gasto. */
export async function listarGastos(db: SQLiteDatabase, o: { grupoId?: number | null; filtro?: FiltroGasto; texto?: string; categoria?: string | null } = {}): Promise<GastoLista[]> {
  const donde: string[] = [];
  const args: (string | number)[] = [];
  if (o.grupoId) {
    donde.push('x.grupo_id = ?');
    args.push(o.grupoId);
  }
  if (o.filtro === 'con_respaldo') donde.push('x.foto_uri IS NOT NULL');
  if (o.filtro === 'sin_respaldo') donde.push('x.foto_uri IS NULL');
  if (o.categoria) {
    donde.push('x.categoria = ?');
    args.push(o.categoria);
  }
  if (o.texto?.trim()) {
    donde.push("(x.concepto LIKE ? ESCAPE '\\' OR x.nota LIKE ? ESCAPE '\\')");
    args.push(patron(o.texto), patron(o.texto));
  }
  return db.getAllAsync<GastoLista>(
    `SELECT x.id, x.grupo_id, x.concepto, x.monto, x.fecha, x.categoria, x.cuota_id, x.nota, x.registrado_por, g.nombre AS grupo, q.concepto AS cuota,
      CASE WHEN x.foto_uri IS NULL THEN 0 ELSE 1 END AS con_foto
      FROM gastos x JOIN grupos g ON g.id = x.grupo_id LEFT JOIN cuotas q ON q.id = x.cuota_id
      ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''} ORDER BY x.fecha DESC, x.id DESC`,
    ...args,
  );
}

export function obtenerGasto(db: SQLiteDatabase, id: number): Promise<Gasto | null> {
  return db.getFirstAsync<Gasto>('SELECT * FROM gastos WHERE id = ?', id);
}

export type DatosGasto = Omit<Gasto, 'id'>;

export async function guardarGasto(db: SQLiteDatabase, d: DatosGasto, id?: number): Promise<number> {
  const valores = [d.grupo_id, d.concepto.trim(), d.monto, d.fecha, d.categoria, d.foto_uri, d.cuota_id, d.nota?.trim() || null] as const;
  if (id) {
    await db.runAsync('UPDATE gastos SET grupo_id = ?, concepto = ?, monto = ?, fecha = ?, categoria = ?, foto_uri = ?, cuota_id = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync(
    'INSERT INTO gastos (grupo_id, concepto, monto, fecha, categoria, foto_uri, cuota_id, nota, registrado_por, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ...valores,
    d.registrado_por,
    new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

/** Borra el gasto y con él su foto (vive en la misma fila). */
export async function borrarGasto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM gastos WHERE id = ?', id);
}

export async function contarSinRespaldo(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM gastos WHERE foto_uri IS NULL'))?.n ?? 0;
}
