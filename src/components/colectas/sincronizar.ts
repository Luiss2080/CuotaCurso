import type { SQLiteDatabase } from 'expo-sqlite';

import { estadoCuota, guardarAvisoId, obtenerCuota } from '../../db/cuotas';
import { debeTenerAviso, fechaAviso } from '../../lib/cuotas';
import { hoyISO } from '../../lib/format';
import { sincronizarAvisoCuota } from '../../ui/notificaciones';

/** Reprograma (o cancela, RP-05) el aviso de una colecta según lo que falta cobrar. */
export async function sincronizarAviso(db: SQLiteDatabase, cuotaId: number): Promise<void> {
  const c = await obtenerCuota(db, cuotaId);
  if (!c) return;
  const r = await estadoCuota(db, c);
  const hoy = hoyISO();
  const activo = !c.cerrada && debeTenerAviso(r, c.vence, hoy);
  const fecha = activo && c.vence ? fechaAviso(c.vence, c.dias_aviso, hoy) : null;
  const id = await sincronizarAvisoCuota(c, fecha, activo ? r.deben : 0);
  if (id !== c.aviso_id) await guardarAvisoId(db, cuotaId, id);
}
