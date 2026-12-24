import { Linking } from 'react-native';

import { enlaceWhatsApp, motivoSinWhatsApp, normalizarTelefono } from '../lib/telefono';

/** Abre WhatsApp con el mensaje listo para la familia; devuelve el motivo si no se puede. */
export async function mandarWhatsApp(familia: { nombre: string; telefono: string | null }, mensaje: string): Promise<string | null> {
  const motivo = motivoSinWhatsApp(familia);
  if (motivo) return motivo;
  try {
    await Linking.openURL(enlaceWhatsApp(normalizarTelefono(familia.telefono)!, mensaje));
    return null;
  } catch {
    return 'No se pudo abrir WhatsApp en este teléfono.';
  }
}
