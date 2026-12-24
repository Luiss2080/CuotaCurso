import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { useSesion } from '../auth';
import { avisosLeidos } from '../db/extras';
import { datosAvisos } from '../db/avisos';
import { generarAvisos, type AvisoCuota } from '../lib/avisos';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

export type AvisoConEstado = AvisoCuota & { leido: boolean };

/** Avisos de las colectas con su estado de leído, según las preferencias del teléfono. La familia ve los de su deuda. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisarPorVencer, avisarVencidas, avisarSinRespaldo } = usePreferencias();
  const [avisos, setAvisos] = useState<AvisoConEstado[] | null>(null);
  const miembro = usuario?.rol === 'familia' ? (usuario.miembro_id ?? -1) : null;

  const cargar = useCallback(async () => {
    const hoy = hoyISO();
    const [datos, leidos] = await Promise.all([datosAvisos(db, miembro), avisosLeidos(db)]);
    const lista = generarAvisos({ ...datos, hoy, avisarPorVencer, avisarVencidas, avisarSinRespaldo: avisarSinRespaldo && miembro == null }).map((a) => ({
      ...a,
      ruta: miembro != null ? '/' : a.ruta,
      clave: miembro != null ? `f${miembro}:${a.clave}` : a.clave,
      leido: leidos.has(miembro != null ? `f${miembro}:${a.clave}` : a.clave),
    }));
    setAvisos(lista);
    return lista;
  }, [db, miembro, avisarPorVencer, avisarVencidas, avisarSinRespaldo]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
