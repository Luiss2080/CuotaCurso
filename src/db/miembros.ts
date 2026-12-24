/** Familias (miembros) de cada grupo y su estado: solo sus cuotas, nunca las de otras familias (RP-03). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { generarToken } from '../lib/cuotas';
import { redondear } from '../lib/format';

export type Miembro = { id: number; grupo_id: number; nombre: string; alumno: string | null; telefono: string | null; token: string | null; activo: number; nota: string | null };
export type MiembroResumen = Miembro & { pagado: number; debe: number };

const DEUDA = `(SELECT COALESCE(SUM(MAX(0, q.monto - COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.cuota_id = q.id AND p.miembro_id = m.id), 0))), 0)
  FROM cuotas q WHERE q.grupo_id = m.grupo_id AND q.cerrada = 0)`;
const PAGADO = '(SELECT COALESCE(SUM(p.monto), 0) FROM pagos p WHERE p.miembro_id = m.id)';

export function listarMiembros(db: SQLiteDatabase, grupoId: number): Promise<MiembroResumen[]> {
  return db.getAllAsync<MiembroResumen>(`SELECT m.*, ${PAGADO} AS pagado, (${DEUDA}) * m.activo AS debe FROM miembros m WHERE m.grupo_id = ? ORDER BY m.activo DESC, m.nombre COLLATE NOCASE`, grupoId);
}

export function obtenerMiembro(db: SQLiteDatabase, id: number): Promise<Miembro | null> {
  return db.getFirstAsync<Miembro>('SELECT * FROM miembros WHERE id = ?', id);
}

export function buscarPorToken(db: SQLiteDatabase, token: string): Promise<Miembro | null> {
  return db.getFirstAsync<Miembro>('SELECT * FROM miembros WHERE token = ? AND activo = 1', token.trim());
}

export type DatosMiembro = { grupo_id: number; nombre: string; alumno: string | null; telefono: string | null; nota: string | null };

export async function guardarMiembro(db: SQLiteDatabase, d: DatosMiembro, id?: number): Promise<number> {
  const valores = [d.nombre.trim(), d.alumno?.trim() || null, d.telefono?.trim() || null, d.nota?.trim() || null] as const;
  if (id) {
    await db.runAsync('UPDATE miembros SET nombre = ?, alumno = ?, telefono = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync(
    'INSERT INTO miembros (grupo_id, nombre, alumno, telefono, nota, token, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
    d.grupo_id,
    ...valores,
    generarToken(),
    new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function existeMiembro(db: SQLiteDatabase, grupoId: number, nombre: string, salvoId?: number): Promise<boolean> {
  const f = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM miembros WHERE grupo_id = ? AND nombre = ? COLLATE NOCASE AND id != ?', grupoId, nombre.trim(), salvoId ?? 0);
  return (f?.n ?? 0) > 0;
}

/** Una familia que deja el grupo no cuenta para las colectas nuevas, pero se conservan sus pagos. */
export async function cambiarActivoMiembro(db: SQLiteDatabase, id: number, activo: boolean): Promise<void> {
  await db.runAsync('UPDATE miembros SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
}

export async function borrarMiembro(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM miembros WHERE id = ?', id);
}

/** Cambia el enlace de la familia (el anterior deja de servir). */
export async function renovarToken(db: SQLiteDatabase, id: number): Promise<string> {
  const token = generarToken();
  await db.runAsync('UPDATE miembros SET token = ? WHERE id = ?', token, id);
  return token;
}

export type CuotaFamilia = { cuota_id: number; concepto: string; monto: number; vence: string | null; pagado: number; debe: number };
export type PagoFamilia = { id: number; concepto: string; monto: number; fecha: string; metodo: string };
export type EstadoFamilia = { miembro: Miembro; grupo: string; cuotas: CuotaFamilia[]; pagos: PagoFamilia[]; totalDebe: number; totalPagado: number; saldoGrupo: number };

/** Estado de una familia (HU-03): sus cuotas, sus pagos y el saldo del grupo; nada de otras familias. */
export async function estadoFamilia(db: SQLiteDatabase, miembroId: number): Promise<EstadoFamilia | null> {
  const miembro = await obtenerMiembro(db, miembroId);
  if (!miembro) return null;
  const grupo = await db.getFirstAsync<{ nombre: string; saldo: number }>(
    `SELECT g.nombre, (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p JOIN cuotas q ON q.id = p.cuota_id WHERE q.grupo_id = g.id)
      - (SELECT COALESCE(SUM(x.monto), 0) FROM gastos x WHERE x.grupo_id = g.id) AS saldo FROM grupos g WHERE g.id = ?`,
    miembro.grupo_id,
  );
  const cuotas = await db.getAllAsync<CuotaFamilia>(
    `SELECT q.id AS cuota_id, q.concepto, q.monto, q.vence, COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.cuota_id = q.id AND p.miembro_id = ?), 0) AS pagado, 0 AS debe
      FROM cuotas q WHERE q.grupo_id = ? ORDER BY COALESCE(q.vence, q.creado_en) DESC`,
    miembroId,
    miembro.grupo_id,
  );
  for (const c of cuotas) c.debe = redondear(Math.max(0, c.monto - c.pagado));
  const pagos = await db.getAllAsync<PagoFamilia>(
    'SELECT p.id, q.concepto, p.monto, p.fecha, p.metodo FROM pagos p JOIN cuotas q ON q.id = p.cuota_id WHERE p.miembro_id = ? ORDER BY p.fecha DESC, p.id DESC',
    miembroId,
  );
  return {
    miembro,
    grupo: grupo?.nombre ?? '',
    cuotas,
    pagos,
    totalDebe: redondear(cuotas.reduce((s, c) => s + c.debe, 0)),
    totalPagado: redondear(pagos.reduce((s, p) => s + p.monto, 0)),
    saldoGrupo: redondear(grupo?.saldo ?? 0),
  };
}

/** Familias activas de todos los grupos, para elegir en los formularios. */
export function opcionesMiembros(db: SQLiteDatabase, grupoId: number): Promise<{ id: number; nombre: string; alumno: string | null }[]> {
  return db.getAllAsync('SELECT id, nombre, alumno FROM miembros WHERE grupo_id = ? AND activo = 1 ORDER BY nombre COLLATE NOCASE', grupoId);
}

/** Todas las familias activas con su grupo (para enlazar una cuenta de familia). */
export function opcionesFamilias(db: SQLiteDatabase): Promise<{ id: number; nombre: string; alumno: string | null; grupo: string }[]> {
  return db.getAllAsync('SELECT m.id, m.nombre, m.alumno, g.nombre AS grupo FROM miembros m JOIN grupos g ON g.id = m.grupo_id WHERE m.activo = 1 ORDER BY g.nombre, m.nombre COLLATE NOCASE');
}
