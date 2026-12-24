import { useCallback } from 'react';

import { mensajeRecordatorio } from '../lib/cuotas';
import { hoyISO } from '../lib/format';
import { mandarWhatsApp } from '../ui/whatsapp';
import { useDialogos } from './ui';

export type DatosRecordatorio = { nombre: string; alumno: string | null; telefono: string | null; concepto: string; grupo: string; debe: number; vence: string | null };

/** Abre WhatsApp con el recordatorio de una familia (solo su deuda, RP-03) o explica por qué no se puede. */
export function useRecordar() {
  const { avisar, toast } = useDialogos();
  return useCallback(
    async (d: DatosRecordatorio) => {
      const motivo = await mandarWhatsApp({ nombre: d.nombre, telefono: d.telefono }, mensajeRecordatorio({ ...d, hoy: hoyISO() }));
      if (motivo) void avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: motivo, tipo: 'aviso' });
      else toast({ texto: `Recordatorio listo para ${d.nombre.split(' ')[0]}`, icono: 'logo-whatsapp' });
    },
    [avisar, toast],
  );
}
