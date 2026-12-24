/** Resumen visual de la rendición: saldo, ingresos, gastos, sin respaldo, por categoría y deudores. */
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { DatosRendicion } from '../../db/reportes';
import { formatearMonto } from '../../lib/format';
import { MENSAJE_RP04 } from '../../lib/rendicion';
import { nombreCategoria } from '../../ui/categorias';
import { usePaleta } from '../../ui/paleta';
import { usePreferencias } from '../../ui/preferencias';
import { espacios } from '../../ui/tokens';
import { DatoChip } from '../inicio/Piezas';
import { Text } from '../Texto';
import { Aparece, BarraRanking, ContadorMonto, FilaDato, Hoja, TituloSeccion } from '../ui';

export function ResumenRendicion({ datos }: { datos: DatosRendicion }) {
  const pal = usePaleta();
  const { ocultarMontos } = usePreferencias();
  const m = (v: number) => (ocultarMontos ? '•••' : formatearMonto(v));
  const maxCat = Math.max(1, ...datos.porCategoria.map((c) => c.total));
  const deuda = datos.deudores.reduce((s, d) => s + d.debe, 0);

  return (
    <>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <Text className="text-[13.5px] text-gris">Saldo al final del período</Text>
          <ContadorMonto valor={datos.saldoFinal} oculto={ocultarMontos} className="font-extra text-[38px] tracking-[-1px] text-tinta" numberOfLines={1} adjustsFontSizeToFit />
          <View className="flex-row items-center gap-xs">
            <Ionicons name={datos.cuadra ? 'shield-checkmark' : 'warning'} size={16} color={datos.cuadra ? pal.exito : pal.peligro} />
            <Text className={`text-[13px] font-negrita ${datos.cuadra ? 'text-exito dark:text-exito-claro' : 'text-peligro'}`}>{datos.cuadra ? MENSAJE_RP04 : 'El saldo no cuadra: revisa los datos.'}</Text>
          </View>
          <View>
            <FilaDato etiqueta="Saldo inicial" valor={m(datos.saldoInicial)} />
            <FilaDato etiqueta="Ingresos (pagos)" valor={`+ ${m(datos.ingresos)}`} />
            <FilaDato etiqueta="Gastos" valor={`− ${m(datos.gastos)}`} />
            <FilaDato etiqueta="Saldo final" valor={m(datos.saldoFinal)} separador={false} />
          </View>
          <View className="flex-row flex-wrap gap-s">
            <DatoChip icono="receipt" etiqueta="Pagos" valor={String(datos.pagos.length)} />
            <DatoChip icono="camera" etiqueta="Gastos sin respaldo" valor={String(datos.sinRespaldo)} alerta={datos.sinRespaldo > 0} />
          </View>
        </Hoja>
      </Aparece>
      {datos.porCategoria.length ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.xl} className="gap-m">
            <TituloSeccion titulo="Gastos por categoría" />
            {datos.porCategoria.map((c, i) => (
              <View key={c.categoria} className="gap-xs">
                <View className="flex-row justify-between">
                  <Text className="text-[13.5px] font-negrita text-tinta">{nombreCategoria(c.categoria)}</Text>
                  <Text className="text-[13.5px] text-gris">{m(c.total)}</Text>
                </View>
                <BarraRanking fraccion={c.total / maxCat} color={pal.acento} retraso={i * 60} />
              </View>
            ))}
          </Hoja>
        </Aparece>
      ) : null}
      <Aparece indice={3}>
        <Hoja relleno={espacios.xl} className="gap-s">
          <TituloSeccion titulo="Deudores" subtitulo={datos.deudores.length ? `Por cobrar ${m(deuda)}` : 'Nadie debe en las colectas abiertas'} />
          {datos.deudores.slice(0, 8).map((d, i) => (
            <FilaDato key={`${d.miembro_id}-${d.cuota_id}`} etiqueta={`${d.nombre} · ${d.concepto}`} valor={m(d.debe)} separador={i < Math.min(8, datos.deudores.length) - 1} />
          ))}
          {datos.deudores.length > 8 ? <Text className="text-[12.5px] text-gris">y {datos.deudores.length - 8} más en el PDF</Text> : null}
        </Hoja>
      </Aparece>
    </>
  );
}
