/** Piezas del Inicio: accesos rápidos y datos chicos del resumen. */
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { AccesoRapido } from '../ui';

type Acceso = { icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; ruta: Href; soloTesorero?: boolean };

/** Los mismos accesos en celular (deslizables) y en tablet (en grilla). */
const ACCESOS: Acceso[] = [
  { icono: 'add-circle', titulo: 'Colecta', detalle: 'nueva', ruta: '/colecta', soloTesorero: true },
  { icono: 'cash', titulo: 'Pago', detalle: 'registrar', ruta: '/pago' },
  { icono: 'camera', titulo: 'Gasto', detalle: 'con foto', ruta: '/gasto' },
  { icono: 'alert-circle', titulo: 'Morosos', detalle: 'por WhatsApp', ruta: '/morosos' },
  { icono: 'document-text', titulo: 'Rendición', detalle: 'en PDF', ruta: '/informe' },
  { icono: 'alarm', titulo: 'Avisos', detalle: 'días antes', ruta: '/recordatorios' },
  { icono: 'stats-chart', titulo: 'Estadísticas', detalle: 'gráficos', ruta: '/estadisticas' },
  { icono: 'time', titulo: 'Historial', detalle: 'con filtros', ruta: '/historial' },
];

export function AccesosInicio({ tesorero, esTablet }: { tesorero: boolean; esTablet: boolean }) {
  const lista = ACCESOS.filter((a) => tesorero || !a.soloTesorero);
  if (esTablet) {
    return (
      <View className="flex-row flex-wrap gap-m">
        {lista.map((a) => (
          <View key={a.titulo} className="min-w-[120px] flex-1">
            <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {lista.map((a) => (
        <View key={a.titulo} className="w-[112px]">
          <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
        </View>
      ))}
    </ScrollView>
  );
}

export function DatoChip({ icono, etiqueta, valor, alerta }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; valor: string; alerta?: boolean }) {
  const pal = usePaleta();
  return (
    <View className="flex-1 flex-row items-center gap-s rounded-pildora bg-fondo px-[14px] py-[10px]" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Ionicons name={icono} size={20} color={alerta ? pal.deuda : pal.acento} />
      <View className="shrink">
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {valor}
        </Text>
      </View>
    </View>
  );
}
