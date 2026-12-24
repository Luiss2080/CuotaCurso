/** Estado de una familia (HU-03): sus cuotas, sus pagos y el saldo del grupo; nada de otras familias (RP-03). */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, View } from 'react-native';

import type { EstadoFamilia as Estado } from '../../db/miembros';
import { estadoPago, nombreMetodo, textoVencimiento } from '../../lib/cuotas';
import { fechaAmigable } from '../../lib/fechas';
import { formatearMonto, hoyISO } from '../../lib/format';
import { useDiseno } from '../../ui/diseno';
import { imagenes } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { InsigniaEstado } from '../colectas/Piezas';
import { Text } from '../Texto';
import { Aparece, BarraRanking, ContadorMonto, Hoja, IconoMarca, Pulsa, Separador, TituloSeccion } from '../ui';

export function EstadoFamilia({ estado: e, oculto, propio = true }: { estado: Estado; oculto?: boolean; propio?: boolean }) {
  const pal = usePaleta();
  const { esTablet } = useDiseno();
  const hoy = hoyISO();
  const monto = (v: number) => (oculto ? '•••' : formatearMonto(v));
  return (
    <>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <Image source={imagenes.ilustraciones.familia} style={{ width: 64, height: 52 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1">
              <Text className="font-extra text-[18px] text-tinta" numberOfLines={1}>
                {e.miembro.nombre}
              </Text>
              <Text className="text-[13.5px] text-gris" numberOfLines={1}>
                {e.miembro.alumno ? `${e.miembro.alumno} · ` : ''}
                {e.grupo}
              </Text>
            </View>
          </View>
          <Text className="text-[13.5px] text-gris">{e.totalDebe > 0 ? (propio ? 'Te falta pagar' : 'Le falta pagar') : propio ? 'Estás al día' : 'Está al día'}</Text>
          <ContadorMonto valor={e.totalDebe} oculto={oculto} className={`font-extra text-[40px] tracking-[-1px] ${e.totalDebe > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-exito dark:text-exito-claro'}`} numberOfLines={1} adjustsFontSizeToFit />
          <View className="flex-row gap-s">
            <View className="flex-1 flex-row items-center gap-s rounded-pildora bg-fondo px-[14px] py-[10px]">
              <Ionicons name="checkmark-done" size={20} color={pal.exito} />
              <View className="shrink">
                <Text className="text-[12px] text-gris">{propio ? 'Pagaste en total' : 'Pagó en total'}</Text>
                <Text className="font-extra text-[14.5px] text-tinta">{monto(e.totalPagado)}</Text>
              </View>
            </View>
            <View className="flex-1 flex-row items-center gap-s rounded-pildora bg-fondo px-[14px] py-[10px]">
              <Ionicons name="wallet" size={20} color={pal.acento} />
              <View className="shrink">
                <Text className="text-[12px] text-gris">Saldo del grupo</Text>
                <Text className="font-extra text-[14.5px] text-tinta">{monto(e.saldoGrupo)}</Text>
              </View>
            </View>
          </View>
        </Hoja>
      </Aparece>

      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece indice={1} className={esTablet ? 'flex-1' : undefined}>
          <Hoja className="gap-s">
            <TituloSeccion titulo={propio ? 'Tus cuotas' : 'Sus cuotas'} subtitulo={propio ? 'Cada colecta del grupo y cuánto te falta' : 'Cada colecta del grupo y cuánto le falta'} />
            {e.cuotas.length === 0 ? (
              <Text className="py-s text-[14px] text-gris">El grupo todavía no tiene colectas.</Text>
            ) : (
              e.cuotas.map((c, i) => (
                <View key={c.cuota_id} className="gap-s">
                  {i > 0 ? <Separador /> : null}
                  <View className="flex-row items-center gap-m pt-xs">
                    <IconoMarca icono="cash" tamano={40} variante="suave" />
                    <View className="flex-1">
                      <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
                        {c.concepto}
                      </Text>
                      <Text className="text-[12.5px] text-gris">
                        {monto(c.pagado)} de {monto(c.monto)} · {c.debe > 0 ? textoVencimiento(c.vence, hoy) : 'al día'}
                      </Text>
                    </View>
                    <InsigniaEstado estado={estadoPago(c.monto, c.pagado)} />
                  </View>
                  <BarraRanking fraccion={c.monto > 0 ? c.pagado / c.monto : 0} color={c.debe > 0 ? pal.acento : pal.exito} retraso={i * 80} />
                </View>
              ))
            )}
          </Hoja>
        </Aparece>

        <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
          <Hoja className="gap-xs">
            <TituloSeccion titulo={propio ? 'Tus pagos' : 'Sus pagos'} subtitulo="Toca uno para ver su recibo" />
            {e.pagos.length === 0 ? (
              <Text className="py-s text-[14px] text-gris">Todavía no hay pagos registrados.</Text>
            ) : (
              e.pagos.map((p, i) => (
                <View key={p.id}>
                  {i > 0 ? <Separador /> : null}
                  <Pulsa onPress={() => router.push(`/recibo/${p.id}`)} accessibilityLabel={`Pago de ${p.concepto}, ${formatearMonto(p.monto)}, ver recibo`} className="min-h-[56px] flex-row items-center gap-m py-s">
                    <View className="h-[40px] w-[40px] items-center justify-center rounded-icono bg-exito-suave">
                      <Ionicons name="receipt" size={19} color={pal.exito} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                        {p.concepto}
                      </Text>
                      <Text className="text-[12.5px] text-gris">
                        {fechaAmigable(p.fecha, hoy)} · {nombreMetodo(p.metodo)}
                      </Text>
                    </View>
                    <Text className="font-extra text-[14.5px] text-exito dark:text-exito-claro">{monto(p.monto)}</Text>
                  </Pulsa>
                </View>
              ))
            )}
          </Hoja>
        </Aparece>
      </View>
      <View className="flex-row items-center justify-center gap-[6px] px-l">
        <Ionicons name="shield-checkmark-outline" size={14} color={pal.gris} />
        <Text className="text-center text-[12px] text-gris">Solo ves tu estado: las deudas de otras familias no se muestran.</Text>
      </View>
    </>
  );
}
