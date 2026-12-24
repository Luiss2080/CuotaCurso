/** Piezas de las colectas: tarjeta con avance, insignia de vencimiento y fila de familia. */
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { CuotaLista } from '../../db/cuotas';
import { estadoVencimiento, textoVencimiento, type EstadoPago, type Vencimiento } from '../../lib/cuotas';
import { formatearMonto, montoCorto } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Avatar, BarraRanking, Insignia, Pulsa } from '../ui';

const TONO_VENCE: Record<Vencimiento, { tono: 'peligro' | 'aviso' | 'neutro' | 'exito'; icono: keyof typeof Ionicons.glyphMap }> = {
  vencida: { tono: 'peligro', icono: 'alert-circle' },
  hoy: { tono: 'peligro', icono: 'alarm' },
  por_vencer: { tono: 'aviso', icono: 'hourglass' },
  al_dia: { tono: 'neutro', icono: 'calendar' },
  sin_fecha: { tono: 'neutro', icono: 'infinite' },
};

export function InsigniaVence({ vence, hoy, diasAviso, completa }: { vence: string | null; hoy: string; diasAviso: number; completa?: boolean }) {
  if (completa) return <Insignia texto="Todos pagaron" tono="exito" icono="checkmark-done" />;
  const e = estadoVencimiento(vence, hoy, diasAviso);
  return <Insignia texto={textoVencimiento(vence, hoy)} tono={TONO_VENCE[e].tono} icono={TONO_VENCE[e].icono} />;
}

const TEXTO_ESTADO: Record<EstadoPago, { texto: string; tono: 'exito' | 'aviso' | 'deuda' }> = {
  pagado: { texto: 'Pagó', tono: 'exito' },
  parcial: { texto: 'Parcial', tono: 'aviso' },
  pendiente: { texto: 'Debe', tono: 'deuda' },
};

export function InsigniaEstado({ estado }: { estado: EstadoPago }) {
  return <Insignia texto={TEXTO_ESTADO[estado].texto} tono={TEXTO_ESTADO[estado].tono} icono={estado === 'pagado' ? 'checkmark-circle' : estado === 'parcial' ? 'pie-chart' : 'time'} />;
}

/** Tarjeta de una colecta con su avance (como las tarjetas de CrucePass). */
export function TarjetaColecta({ c, hoy, onPress, oculto, retraso = 0 }: { c: CuotaLista; hoy: string; onPress: () => void; oculto?: boolean; retraso?: number }) {
  const pal = usePaleta();
  const esperado = c.monto * c.familias;
  const fraccion = esperado > 0 ? c.recaudado / esperado : 0;
  const completa = c.familias > 0 && c.pendiente <= 0;
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={`${c.concepto}, ${c.grupo}, recaudado ${formatearMonto(c.recaudado)} de ${formatearMonto(esperado)}`}
      className="gap-s rounded-tarjeta bg-superficie p-l shadow-tarjeta"
    >
      <View className="flex-row items-start gap-m">
        <View className="h-[44px] w-[44px] items-center justify-center rounded-icono bg-marca-suave">
          <Ionicons name={c.cerrada ? 'lock-closed' : 'cash'} size={21} color={pal.acento} />
        </View>
        <View className="flex-1">
          <Text className="font-extra text-[15.5px] text-tinta" numberOfLines={1}>
            {c.concepto}
          </Text>
          <Text className="text-[12.5px] text-gris" numberOfLines={1}>
            {c.grupo} · {montoCorto(c.monto)} por persona
          </Text>
        </View>
        {c.cerrada ? <Insignia texto="Cerrada" tono="neutro" icono="lock-closed" /> : <InsigniaVence vence={c.vence} hoy={hoy} diasAviso={c.dias_aviso} completa={completa} />}
      </View>
      <BarraRanking fraccion={fraccion} color={completa ? pal.exito : pal.acento} retraso={retraso} />
      <View className="flex-row justify-between">
        <Text className="text-[12.5px] text-gris">
          {oculto ? '•••' : montoCorto(c.recaudado)} de {oculto ? '•••' : montoCorto(esperado)} · {Math.round(fraccion * 100)} %
        </Text>
        <Text className={`font-negrita text-[12.5px] ${c.pendiente > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-exito dark:text-exito-claro'}`}>{c.pendiente > 0 ? `Faltan ${oculto ? '•••' : montoCorto(c.pendiente)}` : 'Completa'}</Text>
      </View>
    </Pulsa>
  );
}

type FilaProps = { nombre: string; alumno: string | null; detalle?: string; estado?: EstadoPago; monto?: string; onPress?: () => void; onWhatsApp?: () => void; apagado?: boolean };

/** Fila de una familia con su estado y, si debe, el botón de recordatorio por WhatsApp. */
export function FilaFamilia({ nombre, alumno, detalle, estado, monto, onPress, onWhatsApp, apagado }: FilaProps) {
  return (
    <View className="min-h-[64px] flex-row items-center gap-s py-s">
      <Pulsa onPress={onPress} disabled={!onPress} accessibilityLabel={`${nombre}${alumno ? `, ${alumno}` : ''}${monto ? `, ${monto}` : ''}`} className="flex-1 flex-row items-center gap-m">
        <Avatar nombre={nombre} tamano={42} apagado={apagado} />
        <View className="flex-1">
          <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
            {nombre}
          </Text>
          <Text className="text-[12.5px] text-gris" numberOfLines={1}>
            {detalle ?? alumno ?? 'Sin alumno'}
          </Text>
        </View>
        <View className="items-end gap-[3px]">
          {monto ? <Text className="font-extra text-[14px] text-tinta">{monto}</Text> : null}
          {estado ? <InsigniaEstado estado={estado} /> : null}
        </View>
      </Pulsa>
      {onWhatsApp ? (
        <Pulsa onPress={onWhatsApp} accessibilityLabel={`Recordar a ${nombre} por WhatsApp`} className="h-[44px] w-[44px] items-center justify-center rounded-pildora bg-exito-suave">
          <Ionicons name="logo-whatsapp" size={22} color="#16A34A" />
        </Pulsa>
      ) : null}
    </View>
  );
}
