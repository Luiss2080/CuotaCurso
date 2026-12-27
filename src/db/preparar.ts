import type { SQLiteDatabase } from 'expo-sqlite';

import { CUENTAS_DEMO } from '../lib/demo';
import { buscarUsuario, crearUsuario } from './cuentas';
import { sembrarDemo } from './demo';
import { migrarBaseDeDatos, migrarCuentas } from './index';
import { MODO_DEMO } from '../modoDemo';

/** Prepara la base de cuentas al abrir la app: migra y, en modo demostración, crea las cuentas de demostración. */
export async function prepararCuentas(db: SQLiteDatabase): Promise<void> {
  await migrarCuentas(db);
  if (MODO_DEMO) {
    for (const c of CUENTAS_DEMO) {
      if (!(await buscarUsuario(db, c.usuario))) await crearUsuario(db, c);
    }
  }
}

/** Prepara la base de un espacio: migra y siembra la de demostración. */
export async function prepararEspacio(db: SQLiteDatabase, espacio: string): Promise<void> {
  await migrarBaseDeDatos(db);
  if (espacio === 'demo' && MODO_DEMO) await sembrarDemo(db);
}
