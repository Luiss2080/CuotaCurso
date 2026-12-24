/** Datos de la rendición (HU-04), los morosos, las estadísticas y el historial. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { calcularRendicion, type GastoRendicion, type Rendicion } from '../lib/rendicion';
import { patron } from './index';

export type Moroso = {
  miembro_id: number;
  nombre: string;
  alumno: string | null;
  telefono: string | null;
  cuota_id: number;
  concepto: string;
  vence: string | null;
  monto: number;
  pagado: number;
  debe: number;
  grupo_id: number;
  grupo: string;
  dias_aviso: number;
};

/** Cada familia activa que debe algo de una colecta abierta (HU-01). */
export function listarMorosos(db: SQLiteDatabase, o: { grupoId?: number | null; cuotaId?: number | null } = {}): Promise<Moroso[]> {
  const donde = ['q.cerrada = 0', 'm.activo = 1'];
  const args: number[] = [];
  if (o.grupoId) {
    donde.push('q.grupo_id = ?');
    args.push(o.grupoId);
  }
  if (o.cuotaId) {
    donde.push('q.id = ?');
    args.push(o.cuotaId);
  }
  return db.getAllAsync<Moroso>(
    `SELECT * FROM (SELECT m.id AS miembro_id, m.nombre, m.alumno, m.telefono, q.id AS cuota_id, q.concepto, q.vence, q.monto, g.id AS grupo_id, g.nombre AS grupo, g.dias_aviso,
      COALESCE((SELECT SUM(p.monto) FROM pagos p WHERE p.cuota_id = q.id AND p.miembro_id = m.id), 0) AS pagado, 0 AS debe
      FROM cuotas q JOIN grupos g ON g.id = q.grupo_id JOIN miembros m ON m.grupo_id = q.grupo_id WHERE ${donde.join(' AND ')}) t
      WHERE t.pagado < t.monto - 0.004 ORDER BY CASE WHEN t.vence IS NULL THEN 1 ELSE 0 END, t.vence, t.nombre COLLATE NOCASE`,
    ...args,
  ).then((l) => l.map((f) => ({ ...f, debe: Math.round((f.monto - f.pagado) * 100) / 100 })));
}

export type DatosRendicion = Rendicion & { deudores: Moroso[]; pagos: { fecha: string; monto: number; familia: string; concepto: string }[]; listaGastos: (GastoRendicion & { id: number })[] };

/** Rendición de un grupo (o de todos) en el período. */
export async function datosRendicion(db: SQLiteDatabase, grupoId: number | null, desde: string, hasta: string): Promise<DatosRendicion> {
  const filtro = grupoId ? 'WHERE q.grupo_id = ?' : '';
  const filtroG = grupoId ? 'WHERE x.grupo_id = ?' : '';
  const args = grupoId ? [grupoId] : [];
  const pagos = await db.getAllAsync<{ fecha: string; monto: number; familia: string; concepto: string }>(
    `SELECT p.fecha, p.monto, m.nombre AS familia, q.concepto FROM pagos p JOIN cuotas q ON q.id = p.cuota_id JOIN miembros m ON m.id = p.miembro_id ${filtro} ORDER BY p.fecha, p.id`,
    ...args,
  );
  const gastos = await db.getAllAsync<GastoRendicion & { id: number }>(
    `SELECT x.id, x.fecha, x.monto, x.concepto, x.categoria, CASE WHEN x.foto_uri IS NULL THEN NULL ELSE 'si' END AS foto_uri FROM gastos x ${filtroG} ORDER BY x.fecha, x.id`,
    ...args,
  );
  const r = calcularRendicion(pagos, gastos, desde, hasta);
  const dentro = (f: string) => f.slice(0, 10) >= desde && f.slice(0, 10) <= hasta;
  return { ...r, deudores: await listarMorosos(db, { grupoId }), pagos: pagos.filter((p) => dentro(p.fecha)), listaGastos: gastos.filter((g) => dentro(g.fecha)) };
}

/** Recaudado y gastado por mes (AAAA-MM), los últimos `meses`. */
export async function porMes(db: SQLiteDatabase, desde: string): Promise<{ mes: string; ingresos: number; gastos: number }[]> {
  return db.getAllAsync(
    `SELECT mes, SUM(ingresos) AS ingresos, SUM(gastos) AS gastos FROM (
      SELECT substr(fecha, 1, 7) AS mes, monto AS ingresos, 0 AS gastos FROM pagos WHERE fecha >= ?
      UNION ALL SELECT substr(fecha, 1, 7), 0, monto FROM gastos WHERE fecha >= ?) GROUP BY mes ORDER BY mes`,
    desde,
    desde,
  );
}

export function gastosPorCategoria(db: SQLiteDatabase, desde: string): Promise<{ categoria: string; total: number }[]> {
  return db.getAllAsync('SELECT categoria, SUM(monto) AS total FROM gastos WHERE fecha >= ? GROUP BY categoria ORDER BY total DESC', desde);
}

export function pagosPorMetodo(db: SQLiteDatabase, desde: string): Promise<{ metodo: string; total: number }[]> {
  return db.getAllAsync('SELECT metodo, SUM(monto) AS total FROM pagos WHERE fecha >= ? GROUP BY metodo ORDER BY total DESC', desde);
}

export type TipoEvento = 'pago' | 'gasto';
export type FiltroEvento = 'todos' | 'pagos' | 'gastos';
export type Evento = { clave: string; tipo: TipoEvento; id: number; fecha: string; titulo: string; detalle: string; monto: number; sin_respaldo: number };

/** Pagos y gastos, del más nuevo al más viejo, con filtro y búsqueda. */
export async function listarEventos(db: SQLiteDatabase, o: { filtro: FiltroEvento; texto?: string; limite: number; desplazamiento?: number; grupoId?: number | null }): Promise<Evento[]> {
  const partes: string[] = [];
  const gp = o.grupoId ? `WHERE q.grupo_id = ${Number(o.grupoId)}` : '';
  const gg = o.grupoId ? `WHERE x.grupo_id = ${Number(o.grupoId)}` : '';
  if (o.filtro !== 'gastos')
    partes.push(`SELECT 'p' || p.id AS clave, 'pago' AS tipo, p.id, p.fecha, m.nombre AS titulo, q.concepto || ' · ' || g.nombre AS detalle, p.monto, 0 AS sin_respaldo
      FROM pagos p JOIN cuotas q ON q.id = p.cuota_id JOIN miembros m ON m.id = p.miembro_id JOIN grupos g ON g.id = q.grupo_id ${gp}`);
  if (o.filtro !== 'pagos')
    partes.push(`SELECT 'g' || x.id, 'gasto', x.id, x.fecha, x.concepto, g.nombre, x.monto, CASE WHEN x.foto_uri IS NULL THEN 1 ELSE 0 END
      FROM gastos x JOIN grupos g ON g.id = x.grupo_id ${gg}`);
  const busca = o.texto?.trim();
  return db.getAllAsync<Evento>(
    `SELECT * FROM (${partes.join(' UNION ALL ')}) ${busca ? "WHERE titulo LIKE ? ESCAPE '\\' OR detalle LIKE ? ESCAPE '\\'" : ''} ORDER BY fecha DESC, id DESC LIMIT ? OFFSET ?`,
    ...(busca ? [patron(busca), patron(busca)] : []),
    o.limite,
    o.desplazamiento ?? 0,
  );
}

/** Agrupa una lista por su fecha (AAAA-MM-DD), manteniendo el orden. */
export function agruparPorFecha<T extends { fecha: string }>(lista: T[]): { fecha: string; items: T[] }[] {
  const grupos: { fecha: string; items: T[] }[] = [];
  for (const item of lista) {
    const f = item.fecha.slice(0, 10);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.fecha === f) ultimo.items.push(item);
    else grupos.push({ fecha: f, items: [item] });
  }
  return grupos;
}
