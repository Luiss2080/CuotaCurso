/** Cursos, comités y juntas: alta, edición, borrado y resumen de cada uno. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { redondear } from '../lib/format';
import { patron } from './index';

export type TipoGrupo = 'curso' | 'comite' | 'promocion' | 'junta';

export type Grupo = {
  id: number;
  nombre: string;
  tipo: TipoGrupo;
  institucion: string | null;
  /** Cuota sugerida por persona para las colectas nuevas. */
  cuota: number;
  periodo: string;
  dias_aviso: number;
  favorito: number;
  nota: string | null;
};

export type GrupoResumen = Grupo & { familias: number; colectas: number; recaudado: number; gastado: number; saldo: number; deuda: number };

/** Lo que debe cada familia en cada colecta del grupo (solo lo que falta, nunca negativo). */
export const DEUDA_GRUPO = `(SELECT COALESCE(SUM(MAX(0, q.monto - COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.cuota_id = q.id AND p.miembro_id = m.id), 0))), 0)
  FROM cuotas q JOIN miembros m ON m.grupo_id = q.grupo_id AND m.activo = 1 WHERE q.grupo_id = g.id AND q.cerrada = 0)`;

const RESUMEN = `g.*, (SELECT COUNT(*) FROM miembros m WHERE m.grupo_id = g.id AND m.activo = 1) AS familias,
  (SELECT COUNT(*) FROM cuotas q WHERE q.grupo_id = g.id) AS colectas,
  (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p JOIN cuotas q ON q.id = p.cuota_id WHERE q.grupo_id = g.id) AS recaudado,
  (SELECT COALESCE(SUM(x.monto), 0) FROM gastos x WHERE x.grupo_id = g.id) AS gastado,
  ${DEUDA_GRUPO} AS deuda`;

function conSaldo(g: Omit<GrupoResumen, 'saldo'>): GrupoResumen {
  return { ...g, saldo: redondear(g.recaudado - g.gastado) };
}

export async function listarGrupos(db: SQLiteDatabase, texto = ''): Promise<GrupoResumen[]> {
  const busca = texto.trim();
  const filas = await db.getAllAsync<Omit<GrupoResumen, 'saldo'>>(
    `SELECT ${RESUMEN} FROM grupos g ${busca ? "WHERE g.nombre LIKE ? ESCAPE '\\' OR g.institucion LIKE ? ESCAPE '\\'" : ''} ORDER BY g.favorito DESC, g.nombre COLLATE NOCASE`,
    ...(busca ? [patron(busca), patron(busca)] : []),
  );
  return filas.map(conSaldo);
}

export async function obtenerGrupo(db: SQLiteDatabase, id: number): Promise<GrupoResumen | null> {
  const g = await db.getFirstAsync<Omit<GrupoResumen, 'saldo'>>(`SELECT ${RESUMEN} FROM grupos g WHERE g.id = ?`, id);
  return g ? conSaldo(g) : null;
}

export type DatosGrupo = { nombre: string; tipo: TipoGrupo; institucion: string | null; cuota: number; periodo: string; dias_aviso: number; nota: string | null };

export async function guardarGrupo(db: SQLiteDatabase, d: DatosGrupo, id?: number): Promise<number> {
  const valores = [d.nombre.trim(), d.tipo, d.institucion?.trim() || null, d.cuota, d.periodo, d.dias_aviso, d.nota?.trim() || null] as const;
  if (id) {
    await db.runAsync('UPDATE grupos SET nombre = ?, tipo = ?, institucion = ?, cuota = ?, periodo = ?, dias_aviso = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync(
    'INSERT INTO grupos (nombre, tipo, institucion, cuota, periodo, dias_aviso, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ...valores,
    new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function existeNombreGrupo(db: SQLiteDatabase, nombre: string, salvoId?: number): Promise<boolean> {
  const f = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM grupos WHERE nombre = ? COLLATE NOCASE AND id != ?', nombre.trim(), salvoId ?? 0);
  return (f?.n ?? 0) > 0;
}

/** Borra el grupo con sus familias, colectas, pagos y gastos (y las fotos, que viven en la base). */
export async function borrarGrupo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM grupos WHERE id = ?', id);
}

export async function cambiarFavorito(db: SQLiteDatabase, id: number, favorito: boolean): Promise<void> {
  await db.runAsync('UPDATE grupos SET favorito = ? WHERE id = ?', favorito ? 1 : 0, id);
}

export async function guardarDiasAviso(db: SQLiteDatabase, id: number, dias: number): Promise<void> {
  await db.runAsync('UPDATE grupos SET dias_aviso = ? WHERE id = ?', dias, id);
}

/** Opciones cortas para los selectores. */
export function opcionesGrupos(db: SQLiteDatabase): Promise<{ id: number; nombre: string; cuota: number }[]> {
  return db.getAllAsync('SELECT id, nombre, cuota FROM grupos ORDER BY favorito DESC, nombre COLLATE NOCASE');
}
