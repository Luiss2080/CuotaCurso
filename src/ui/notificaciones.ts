import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { HoraAviso } from '../lib/avisoDiario';

/** Identificador fijo: al volver a programar se reemplaza el aviso anterior. */
const ID_AVISO = 'aviso-diario';
const CANAL = 'avisos';

export type ResultadoAviso = 'ok' | 'sin_permiso' | 'no_disponible';

/** En la vista web no hay avisos locales: la función existe solo en el teléfono. */
export const avisosDisponibles = Platform.OS !== 'web';

async function modulo() {
  return import('expo-notifications');
}

/** Programa (o reprograma) el aviso diario con lo pendiente de las colectas. */
export async function programarAvisoDiario(hora: HoraAviso, texto: { titulo: string; cuerpo: string }, pedirPermiso = true): Promise<ResultadoAviso> {
  if (!avisosDisponibles) return 'no_disponible';
  try {
    const N = await modulo();
    let permiso = await N.getPermissionsAsync();
    if (!permiso.granted && pedirPermiso && permiso.canAskAgain) permiso = await N.requestPermissionsAsync();
    if (!permiso.granted) return 'sin_permiso';
    if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: 'Avisos de las colectas', importance: N.AndroidImportance.DEFAULT });
    await N.cancelScheduledNotificationAsync(ID_AVISO).catch(() => undefined);
    await N.scheduleNotificationAsync({
      identifier: ID_AVISO,
      content: { title: texto.titulo, body: texto.cuerpo, data: { ruta: '/avisos' } },
      trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: hora, minute: 0, channelId: CANAL },
    });
    return 'ok';
  } catch {
    return 'no_disponible';
  }
}

export async function cancelarAvisoDiario(): Promise<void> {
  if (!avisosDisponibles) return;
  try {
    const N = await modulo();
    await N.cancelScheduledNotificationAsync(ID_AVISO);
  } catch {
    // Sin avisos programados no hay nada que cancelar.
  }
}

/** Al tocar el aviso se abre la pantalla de avisos. Se monta una vez en el layout. */
export function useAbrirDesdeAviso(activo: boolean) {
  useEffect(() => {
    if (!avisosDisponibles || !activo) return;
    let quitar: (() => void) | undefined;
    let vivo = true;
    void modulo().then((N) => {
      if (!vivo) return;
      N.setNotificationHandler({
        handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
      });
      const sub = N.addNotificationResponseReceivedListener((r) => {
        const ruta = r.notification.request.content.data?.ruta;
        if (ruta === '/avisos') router.push('/avisos');
      });
      quitar = () => sub.remove();
    });
    return () => {
      vivo = false;
      quitar?.();
    };
  }, [activo]);
}

/**
 * Aviso local de una colecta (HU-05): suena a las 9:00 del día de aviso con lo pendiente. Si ya pagaron
 * todos, o la colecta venció o se cerró, se cancela (RP-05). Devuelve el id programado o null.
 */
export async function sincronizarAvisoCuota(c: { id: number; concepto: string; grupo: string; aviso_id: string | null }, fecha: string | null, pendientes: number): Promise<string | null> {
  if (!avisosDisponibles) return null;
  try {
    const N = await modulo();
    if (c.aviso_id) await N.cancelScheduledNotificationAsync(c.aviso_id).catch(() => undefined);
    if (!fecha || pendientes <= 0) return null;
    const permiso = await N.getPermissionsAsync();
    if (!permiso.granted) return null;
    const [a, m, d] = fecha.split('-').map(Number);
    const cuando = new Date(a, m - 1, d, 9, 0, 0);
    if (cuando.getTime() <= Date.now()) cuando.setTime(Date.now() + 60_000);
    if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: 'Avisos de las colectas', importance: N.AndroidImportance.DEFAULT });
    const identifier = `cuota-${c.id}`;
    await N.scheduleNotificationAsync({
      identifier,
      content: { title: `«${c.concepto}» está por vencer`, body: `${c.grupo}: ${pendientes} ${pendientes === 1 ? 'familia todavía debe' : 'familias todavía deben'}. Toca para ver los avisos.`, data: { ruta: '/avisos' } },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL },
    });
    return identifier;
  } catch {
    return null;
  }
}

/** Pide permiso para los avisos (desde Recordatorios). */
export async function pedirPermisoAvisos(): Promise<ResultadoAviso> {
  if (!avisosDisponibles) return 'no_disponible';
  try {
    const N = await modulo();
    let permiso = await N.getPermissionsAsync();
    if (!permiso.granted && permiso.canAskAgain) permiso = await N.requestPermissionsAsync();
    return permiso.granted ? 'ok' : 'sin_permiso';
  } catch {
    return 'no_disponible';
  }
}
