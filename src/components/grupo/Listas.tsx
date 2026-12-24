/** Listas del detalle del grupo: familias, colectas y gastos, con su estado vacío y la acción para empezar. */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, View } from 'react-native';

import type { CuotaLista } from '../../db/cuotas';
import type { GastoLista } from '../../db/gastos';
import type { MiembroResumen } from '../../db/miembros';
import { fechaAmigable } from '../../lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../../lib/format';
import { nombreCategoria } from '../../ui/categorias';
import { anchoCelda, useDiseno } from '../../ui/diseno';
import { imagenCategoria, imagenes } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { FilaFamilia, TarjetaColecta } from '../colectas/Piezas';
import { Text } from '../Texto';
import { Aparece, Aviso, BotonDegradado, Hoja, Insignia, Pulsa, Separador } from '../ui';

export function ListaFamilias({ grupoId, familias, oculto, administra }: { grupoId: number; familias: MiembroResumen[]; oculto: boolean; administra: boolean }) {
  if (!familias.length) {
    return (
      <Aviso
        titulo="Todavía no hay familias"
        mensaje="Agrega a cada familia con el nombre del responsable, del alumno y su celular para los recordatorios."
        imagen={imagenes.vacios.miembros}
        accion={administra ? 'Agregar familia' : undefined}
        iconoAccion="person-add"
        onAccion={() => router.push(`/miembro?grupo=${grupoId}`)}
      />
    );
  }
  return (
    <Aparece indice={2} className="gap-m">
      <Hoja relleno={espacios.m}>
        {familias.map((m, i) => (
          <View key={m.id}>
            {i > 0 ? <Separador /> : null}
            <FilaFamilia
              nombre={m.nombre}
              alumno={m.alumno}
              detalle={`${m.alumno ? `${m.alumno} · ` : ''}${m.activo ? `pagó ${oculto ? '•••' : montoCorto(m.pagado)}` : 'ya no participa'}`}
              estado={!m.activo ? undefined : m.debe > 0 ? (m.pagado > 0 ? 'parcial' : 'pendiente') : 'pagado'}
              monto={m.debe > 0 ? (oculto ? '•••' : montoCorto(m.debe)) : undefined}
              apagado={!m.activo}
              onPress={() => router.push(`/miembro/${m.id}`)}
            />
          </View>
        ))}
      </Hoja>
      {administra ? <BotonDegradado texto="Agregar familia" icono="person-add-outline" variante="contorno" onPress={() => router.push(`/miembro?grupo=${grupoId}`)} /> : null}
    </Aparece>
  );
}

export function ListaColectas({ grupoId, colectas, oculto, administra }: { grupoId: number; colectas: CuotaLista[]; oculto: boolean; administra: boolean }) {
  const { esTablet, anchoUtil } = useDiseno();
  const hoy = hoyISO();
  if (!colectas.length) {
    return (
      <Aviso
        titulo="Todavía no hay colectas"
        mensaje="Crea una colecta con el monto por persona: todas las familias activas quedan con esa cuota."
        imagen={imagenes.vacios.colectas}
        accion={administra ? 'Nueva colecta' : undefined}
        iconoAccion="add-circle"
        onAccion={() => router.push(`/colecta?grupo=${grupoId}`)}
      />
    );
  }
  const ancho = esTablet ? anchoCelda(anchoUtil, 2) : undefined;
  return (
    <Aparece indice={2} className="gap-m">
      <View className="flex-row flex-wrap gap-m">
        {colectas.map((c, i) => (
          <View key={c.id} style={ancho ? { width: ancho } : { width: '100%' }}>
            <TarjetaColecta c={c} hoy={hoy} oculto={oculto} retraso={i * 80} onPress={() => router.push(`/colecta/${c.id}`)} />
          </View>
        ))}
      </View>
      {administra ? <BotonDegradado texto="Nueva colecta" icono="add-circle-outline" variante="contorno" onPress={() => router.push(`/colecta?grupo=${grupoId}`)} /> : null}
    </Aparece>
  );
}

export function FilaGasto({ g, oculto, onPress }: { g: GastoLista; oculto: boolean; onPress: () => void }) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${g.concepto}, ${formatearMonto(g.monto)}, ${g.con_foto ? 'con comprobante' : 'sin respaldo'}`} className="min-h-[64px] flex-row items-center gap-m py-s">
      <Image source={imagenCategoria(g.categoria)} style={{ width: 46, height: 46 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      <View className="flex-1">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {g.concepto}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {nombreCategoria(g.categoria)} · {fechaAmigable(g.fecha, hoyISO())}
        </Text>
      </View>
      <View className="items-end gap-[3px]">
        <Text className="font-extra text-[14.5px] text-tinta">{oculto ? '•••' : formatearMonto(g.monto)}</Text>
        {g.con_foto ? <Insignia texto="Con foto" tono="exito" icono="camera" /> : <Insignia texto="Sin respaldo" tono="deuda" icono="alert-circle" />}
      </View>
    </Pulsa>
  );
}

export function ListaGastos({ grupoId, gastos, oculto }: { grupoId: number; gastos: GastoLista[]; oculto: boolean }) {
  if (!gastos.length) {
    return (
      <Aviso
        titulo="Todavía no hay gastos"
        mensaje="Registra cada gasto con la foto del recibo para rendir cuentas con pruebas."
        imagen={imagenes.vacios.gastos}
        accion="Registrar gasto"
        iconoAccion="camera"
        onAccion={() => router.push(`/gasto?grupo=${grupoId}`)}
      />
    );
  }
  const sin = gastos.filter((g) => !g.con_foto).length;
  return (
    <Aparece indice={2} className="gap-m">
      {sin ? (
        <View className="flex-row items-center gap-s rounded-campo bg-deuda-suave p-m">
          <Ionicons name="camera-outline" size={18} color="#C2410C" />
          <Text className="flex-1 text-[13px] font-negrita text-deuda dark:text-deuda-claro">
            {sin} {sin === 1 ? 'gasto sin foto' : 'gastos sin foto'}. Un gasto sin foto queda marcado sin respaldo.
          </Text>
        </View>
      ) : null}
      <Hoja relleno={espacios.m}>
        {gastos.map((g, i) => (
          <View key={g.id}>
            {i > 0 ? <Separador /> : null}
            <FilaGasto g={g} oculto={oculto} onPress={() => router.push(`/gasto?id=${g.id}`)} />
          </View>
        ))}
      </Hoja>
      <BotonDegradado texto="Registrar gasto" icono="camera-outline" variante="contorno" onPress={() => router.push(`/gasto?grupo=${grupoId}`)} />
    </Aparece>
  );
}
