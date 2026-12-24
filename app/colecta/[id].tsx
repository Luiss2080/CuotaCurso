import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, Share, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FilaFamilia, InsigniaVence } from '../../src/components/colectas/Piezas';
import { sincronizarAviso } from '../../src/components/colectas/sincronizar';
import { DatoChip } from '../../src/components/inicio/Piezas';
import { Text } from '../../src/components/Texto';
import { useRecordar } from '../../src/components/useRecordar';
import { Aparece, Aviso, BarraRanking, BotonDegradado, BotonRedondo, Cargando, Chips, ContadorMonto, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos } from '../../src/components/ui';
import { borrarCuota, cerrarCuota, estadoCuota, obtenerCuota, type CuotaLista } from '../../src/db/cuotas';
import { textoVencimiento, type ResumenCuota } from '../../src/lib/cuotas';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../../src/lib/format';
import { imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { usePreferencias } from '../../src/ui/preferencias';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'todas' | 'deben' | 'pagaron';

/** Colecta: avance, pagado y pendiente por familia (HU-01), recordatorio por WhatsApp y acciones. */
export default function DetalleColecta() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const cuotaId = Number(id);
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const { ocultarMontos } = usePreferencias();
  const recordar = useRecordar();
  const [c, setC] = useState<CuotaLista | null | undefined>(undefined);
  const [r, setR] = useState<ResumenCuota | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const cuota = await obtenerCuota(db, cuotaId);
    setC(cuota);
    if (cuota) setR(await estadoCuota(db, cuota));
  }, [db, cuotaId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function alternarCierre() {
    if (!c) return;
    await cerrarCuota(db, cuotaId, !c.cerrada);
    await sincronizarAviso(db, cuotaId);
    await cargar();
    toast({ texto: c.cerrada ? 'Colecta abierta otra vez' : 'Colecta cerrada: ya no cuenta como deuda', icono: c.cerrada ? 'lock-open' : 'lock-closed' });
  }

  async function borrar() {
    if (!c) return;
    const ok = await confirmar({ titulo: `¿Borrar «${c.concepto}»?`, mensaje: 'Se borran también todos sus pagos. ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar colecta', peligro: true });
    if (!ok) return;
    if (c.aviso_id) await sincronizarAviso(db, cuotaId).catch(() => undefined);
    await borrarCuota(db, cuotaId);
    toast({ texto: 'Colecta borrada', icono: 'trash' });
    router.back();
  }

  function avisoGeneral() {
    if (!c) return;
    // Mensaje para el grupo sin nombres ni montos de nadie (RP-03).
    const texto = `Recordatorio de ${c.grupo}: la cuota «${c.concepto}» es de ${formatearMonto(c.monto)} por persona${c.vence ? ` y ${textoVencimiento(c.vence, hoy).toLowerCase()} (${fechaCorta(c.vence)})` : ''}. Si ya pagaste, ¡gracias!`;
    void Share.share({ message: texto }).catch(() => undefined);
  }

  function menu() {
    if (!c) return;
    opciones(c.concepto, [
      { icono: 'megaphone' as const, texto: 'Aviso general para el grupo', detalle: 'Sin nombres ni montos de nadie', onPress: avisoGeneral },
      ...(puede('administrar')
        ? [
            { icono: 'create' as const, texto: 'Editar colecta', onPress: () => router.push(`/colecta?id=${cuotaId}`) },
            { icono: (c.cerrada ? 'lock-open' : 'lock-closed') as 'lock-open', texto: c.cerrada ? 'Abrir otra vez' : 'Cerrar colecta', detalle: c.cerrada ? 'Vuelve a contar lo que falta' : 'Lo que falta deja de contar como deuda', onPress: () => void alternarCierre() },
          ]
        : []),
      ...(puede('borrar') ? [{ icono: 'trash' as const, texto: 'Borrar colecta', peligro: true, onPress: () => void borrar() }] : []),
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo={c?.concepto ?? 'Colecta'}
      subtitulo={c ? `${c.grupo} · ${montoCorto(c.monto)} por persona` : undefined}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={c ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones de la colecta" onPress={menu} /> : null}
    />
  );

  if (c === undefined || (c && !r)) return <Pantalla encabezado={encabezado}><Cargando filas={4} /></Pantalla>;
  if (!c || !r) return <Pantalla encabezado={encabezado}><Aviso titulo="La colecta ya no existe" imagen={imagenes.vacios.busqueda} /></Pantalla>;

  const filas = r.filas.filter((f) => (filtro === 'todas' ? true : filtro === 'deben' ? f.estado !== 'pagado' : f.estado === 'pagado'));
  const m = (v: number) => (ocultarMontos ? '•••' : montoCorto(v));

  return (
    <Pantalla
      encabezado={encabezado}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center justify-between gap-s">
            <Text className="text-[13.5px] text-gris">Recaudado de {m(r.esperado)}</Text>
            {c.cerrada ? null : <InsigniaVence vence={c.vence} hoy={hoy} diasAviso={c.dias_aviso} completa={r.filas.length > 0 && r.pendiente <= 0} />}
          </View>
          <ContadorMonto valor={r.recaudado} oculto={ocultarMontos} className="font-extra text-[40px] tracking-[-1px] text-tinta" numberOfLines={1} adjustsFontSizeToFit />
          <BarraRanking fraccion={r.porcentaje / 100} color={r.pendiente > 0 ? pal.acento : pal.exito} />
          <Text className="text-[13px] text-gris">
            {r.porcentaje} % cobrado{r.pendiente > 0 ? ` · faltan ${m(r.pendiente)}` : ' · colecta completa'}
            {c.cerrada ? ' · cerrada' : ''}
          </Text>
          <View className="flex-row gap-s">
            <DatoChip icono="checkmark-done" etiqueta="Pagaron" valor={String(r.pagaron)} />
            <DatoChip icono="pie-chart" etiqueta="Parcial" valor={String(r.parciales)} />
            <DatoChip icono="time" etiqueta="Deben" valor={String(r.deben - r.parciales)} alerta={r.deben > 0} />
          </View>
        </Hoja>
      </Aparece>

      {puede('registrar') && r.pendiente > 0 && !c.cerrada ? (
        <Aparece indice={1}>
          <BotonDegradado texto="Registrar pago" icono="cash-outline" onPress={() => router.push(`/pago?cuota=${cuotaId}`)} />
        </Aparece>
      ) : null}

      <Aparece indice={2}>
        <Hoja relleno={12}>
          <Chips<Filtro>
            etiqueta="Filtrar familias"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todas', texto: 'Todas', contador: r.filas.length },
              { valor: 'deben', texto: 'Deben', icono: 'time-outline', contador: r.deben },
              { valor: 'pagaron', texto: 'Pagaron', icono: 'checkmark-done-outline', contador: r.pagaron },
            ]}
          />
        </Hoja>
      </Aparece>

      {r.filas.length === 0 ? (
        <Aviso titulo="El grupo no tiene familias" mensaje="Agrega las familias del grupo para cobrar esta colecta." imagen={imagenes.vacios.miembros} accion={puede('administrar') ? 'Agregar familia' : undefined} iconoAccion="person-add" onAccion={() => router.push(`/miembro?grupo=${c.grupo_id}`)} />
      ) : filas.length === 0 ? (
        <Aviso titulo={filtro === 'deben' ? 'Nadie debe esta colecta' : 'Nadie pagó todavía'} imagen={filtro === 'deben' ? imagenes.vacios.morosos : imagenes.vacios.pagos} />
      ) : (
        <Aparece indice={3}>
          <Hoja relleno={espacios.m}>
            {filas.map((f, i) => (
              <View key={f.miembro_id}>
                {i > 0 ? <Separador /> : null}
                <FilaFamilia
                  nombre={f.nombre}
                  alumno={f.alumno}
                  detalle={`${f.alumno ? `${f.alumno} · ` : ''}pagó ${m(f.pagado)}`}
                  estado={f.estado}
                  monto={f.debe > 0 ? `Debe ${m(f.debe)}` : undefined}
                  onPress={() => (f.debe > 0 && puede('registrar') && !c.cerrada ? router.push(`/pago?cuota=${cuotaId}&miembro=${f.miembro_id}`) : router.push(`/miembro/${f.miembro_id}`))}
                  onWhatsApp={f.debe > 0 && !c.cerrada ? () => void recordar({ ...f, concepto: c.concepto, grupo: c.grupo, vence: c.vence }) : undefined}
                />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
