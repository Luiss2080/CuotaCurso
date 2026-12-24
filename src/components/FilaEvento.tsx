import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Evento, TipoEvento } from '../db/reportes';
import { formatearMonto } from '../lib/format';
import { usePaleta, type Paleta } from '../ui/paleta';
import { Text } from './Texto';
import { Pulsa } from './ui';

type Estilo = { icono: keyof typeof Ionicons.glyphMap; nombre: string; fondo: keyof Paleta; color: keyof Paleta };

const ESTILOS: Record<TipoEvento, Estilo> = {
  pago: { icono: 'arrow-down-circle', nombre: 'Pago', fondo: 'exitoSuave', color: 'exito' },
  gasto: { icono: 'receipt', nombre: 'Gasto', fondo: 'peligroSuave', color: 'peligro' },
};

type Props = { evento: Evento; onPress?: () => void; ocultarMonto?: boolean };

/** Fila del historial: ícono por tipo, quién o qué, detalle, monto y si el gasto no tiene comprobante. */
export function FilaEvento({ evento: e, onPress, ocultarMonto }: Props) {
  const pal = usePaleta();
  const est = ESTILOS[e.tipo];
  const monto = ocultarMonto ? '•••' : `${e.tipo === 'pago' ? '+' : '-'} ${formatearMonto(e.monto)}`;
  return (
    <Pulsa
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel={`${est.nombre}: ${e.titulo}, ${e.detalle}, ${monto}${e.sin_respaldo ? ', sin comprobante' : ''}`}
      className="min-h-[64px] flex-row items-center gap-m py-s"
    >
      <View className="h-[44px] w-[44px] items-center justify-center rounded-[14px]" style={{ backgroundColor: pal[est.fondo] as string }}>
        <Ionicons name={est.icono} size={20} color={pal[est.color] as string} />
      </View>
      <View className="flex-1">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {e.titulo}
        </Text>
        <Text className="mt-[1px] text-[12.5px] text-gris" numberOfLines={1}>
          {est.nombre} · {e.detalle}
        </Text>
      </View>
      <View className="items-end gap-[2px]">
        <Text className="font-extra text-[14.5px]" style={{ color: e.tipo === 'pago' ? pal.exito : pal.tinta }}>
          {monto}
        </Text>
        {e.sin_respaldo ? <Text className="text-[11.5px] font-negrita text-deuda dark:text-deuda-claro">Sin comprobante</Text> : null}
      </View>
    </Pulsa>
  );
}

/** Ruta que abre un evento del historial. */
export function rutaEvento(e: Evento): string {
  return e.tipo === 'gasto' ? `/gasto?id=${e.id}` : `/recibo/${e.id}`;
}
