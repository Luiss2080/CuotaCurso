/** Colectas (cuotas) del grupo con monto por persona, y sus pagos parciales (HU-01, RP-01). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { resumirCuota, validarPago, type FilaFamilia, type ResumenCuota } from '../lib/cuotas';
import { redondear } from '../lib/format';

export type Cuota = { id: number; grupo_id: number; concepto: string; monto: number; vence: string | null; aviso_id: string | null; nota: string | null; cerrada: number; creado_en: string };
export type CuotaLista = Cuota & { grupo: string; dias_aviso: number; familias: number; recaudado: number; pendiente: number };

const LISTA = `SELECT q.*, g.nombre AS grupo, g.dias_aviso,
  (SELECT COUNT(*) FROM miembros m WHERE m.grupo_id = q.grupo_id AND m.activo = 1) AS familias,
  (SELECT COALESCE(SUM(MIN(t.pagado, q.monto)), 0) FROM (SELECT SUM(p.monto) AS pagado FROM pagos p WHERE p.cuota_id = q.id GROUP BY p.miembro_id) t) AS recaudado,
  0 AS pendiente FROM cuotas q JOIN grupos g ON g.id = q.grupo_id`;

function conPendiente(c: CuotaLista): CuotaLista {
  return { ...c, pendiente: redondear(Math.max(0, c.monto * c.familias - c.recaudado)) };
}

/** Colectas abiertas primero, las que vencen antes arriba. */
export async function listarCuotas(db: SQLiteDatabase, o: { grupoId?: number | null; soloAbiertas?: boolean } = {}): Promise<CuotaLista[]> {
  const donde: string[] = [];
  const args: number[] = [];
  if (o.grupoId) {
    donde.push('q.grupo_id = ?');
    args.push(o.grupoId);
  }
  if (o.soloAbiertas) donde.push('q.cerrada = 0');
  const filas = await db.getAllAsync<CuotaLista>(
    `${LISTA} ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''} ORDER BY q.cerrada, CASE WHEN q.vence IS NULL THEN 1 ELSE 0 END, q.vence, q.id DESC`,
    ...args,
  );
  return filas.map(conPendiente);
}

export async function obtenerCuota(db: SQLiteDatabase, id: number): Promise<CuotaLista | null> {
  const c = await db.getFirstAsync<CuotaLista>(`${LISTA} WHERE q.id = ?`, id);
  return c ? conPendiente(c) : null;
}

/** Pagado y pendiente de cada familia activa en la colecta. */
export async function estadoCuota(db: SQLiteDatabase, cuota: Pick<Cuota, 'id' | 'grupo_id' | 'monto'>): Promise<ResumenCuota> {
  const familias = await db.getAllAsync<FilaFamilia>(
    `SELECT m.id AS miembro_id, m.nombre, m.alumno, m.telefono, COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.cuota_id = ? AND p.miembro_id = m.id), 0) AS pagado
      FROM miembros m WHERE m.grupo_id = ? AND m.activo = 1`,
    cuota.id,
    cuota.grupo_id,
  );
  return resumirCuota(cuota.monto, familias);
}

export type DatosCuota = { grupo_id: number; concepto: string; monto: number; vence: string | null; nota: string | null };

export async function guardarCuota(db: SQLiteDatabase, d: DatosCuota, id?: number): Promise<number> {
  if (id) {
    const pagado = await db.getFirstAsync<{ maximo: number }>('SELECT COALESCE(MAX(t.s), 0) AS maximo FROM (SELECT SUM(monto) AS s FROM pagos WHERE cuota_id = ? GROUP BY miembro_id) t', id);
    if ((pagado?.maximo ?? 0) > d.monto + 0.005) throw new Error(`Ya hay una familia que pagó Bs ${pagado!.maximo}: el monto no puede ser menor`);
    await db.runAsync('UPDATE cuotas SET concepto = ?, monto = ?, vence = ?, nota = ? WHERE id = ?', d.concepto.trim(), d.monto, d.vence, d.nota?.trim() || null, id);
    return id;
  }
  const r = await db.runAsync(
    'INSERT INTO cuotas (grupo_id, concepto, monto, vence, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?)',
    d.grupo_id,
    d.concepto.trim(),
    d.monto,
    d.vence,
    d.nota?.trim() || null,
    new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function borrarCuota(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM cuotas WHERE id = ?', id);
}

export async function cerrarCuota(db: SQLiteDatabase, id: number, cerrada: boolean): Promise<void> {
  await db.runAsync('UPDATE cuotas SET cerrada = ? WHERE id = ?', cerrada ? 1 : 0, id);
}

export async function guardarAvisoId(db: SQLiteDatabase, id: number, avisoId: string | null): Promise<void> {
  await db.runAsync('UPDATE cuotas SET aviso_id = ? WHERE id = ?', avisoId, id);
}

// ───────────────────────── Pagos ─────────────────────────

export type Pago = { id: number; cuota_id: number; miembro_id: number; monto: number; fecha: string; metodo: string; nota: string | null; registrado_por: string | null; creado_en: string };
export type PagoDetalle = Pago & { concepto: string; monto_cuota: number; familia: string; alumno: string | null; telefono: string | null; grupo: string; grupo_id: number; pagado_total: number };

export async function pagadoPor(db: SQLiteDatabase, cuotaId: number, miembroId: number): Promise<number> {
  const f = await db.getFirstAsync<{ s: number }>('SELECT COALESCE(SUM(monto), 0) AS s FROM pagos WHERE cuota_id = ? AND miembro_id = ?', cuotaId, miembroId);
  return f?.s ?? 0;
}

export type DatosPago = { cuota_id: number; miembro_id: number; monto: number; fecha: string; metodo: string; nota: string | null; registrado_por: string | null };

/** Registra el pago dentro de una transacción y vuelve a comprobar RP-01 con lo que ya está guardado. */
export async function registrarPago(db: SQLiteDatabase, d: DatosPago): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const cuota = await db.getFirstAsync<{ monto: number }>('SELECT monto FROM cuotas WHERE id = ?', d.cuota_id);
    if (!cuota) throw new Error('La colecta ya no existe');
    const ya = await db.getFirstAsync<{ s: number }>('SELECT COALESCE(SUM(monto), 0) AS s FROM pagos WHERE cuota_id = ? AND miembro_id = ?', d.cuota_id, d.miembro_id);
    const error = validarPago(cuota.monto, ya?.s ?? 0, d.monto);
    if (error) throw new Error(error);
    const r = await db.runAsync(
      'INSERT INTO pagos (cuota_id, miembro_id, monto, fecha, metodo, nota, registrado_por, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      d.cuota_id,
      d.miembro_id,
      redondear(d.monto),
      d.fecha,
      d.metodo,
      d.nota?.trim() || null,
      d.registrado_por,
      new Date().toISOString(),
    );
    id = r.lastInsertRowId;
  });
  return id;
}

export async function borrarPago(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM pagos WHERE id = ?', id);
}

export async function obtenerPago(db: SQLiteDatabase, id: number): Promise<PagoDetalle | null> {
  return db.getFirstAsync<PagoDetalle>(
    `SELECT p.*, q.concepto, q.monto AS monto_cuota, m.nombre AS familia, m.alumno, m.telefono, g.nombre AS grupo, g.id AS grupo_id,
      (SELECT COALESCE(SUM(x.monto), 0) FROM pagos x WHERE x.cuota_id = p.cuota_id AND x.miembro_id = p.miembro_id AND x.id <= p.id) AS pagado_total
      FROM pagos p JOIN cuotas q ON q.id = p.cuota_id JOIN miembros m ON m.id = p.miembro_id JOIN grupos g ON g.id = q.grupo_id WHERE p.id = ?`,
    id,
  );
}

export function pagosDeCuota(db: SQLiteDatabase, cuotaId: number, miembroId?: number): Promise<(Pago & { familia: string })[]> {
  return db.getAllAsync(
    `SELECT p.*, m.nombre AS familia FROM pagos p JOIN miembros m ON m.id = p.miembro_id WHERE p.cuota_id = ? ${miembroId ? 'AND p.miembro_id = ?' : ''} ORDER BY p.fecha DESC, p.id DESC`,
    ...(miembroId ? [cuotaId, miembroId] : [cuotaId]),
  );
}
