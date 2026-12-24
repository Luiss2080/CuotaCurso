import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaFamilia } from '../src/components/colectas/Piezas';
import { Selector } from '../src/components/Selector';
import { Text } from '../src/components/Texto';
import { useRecordar } from '../src/components/useRecordar';
import { Aparece, Aviso, Cargando, ContadorMonto, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion } from '../src/components/ui';
import { opcionesGrupos } from '../src/db/grupos';
import { listarMorosos, type Moroso } from '../src/db/reportes';
import { estadoVencimiento, textoVencimiento } from '../src/lib/cuotas';
import { hoyISO, montoCorto } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Familia = { miembro_id: number; nombre: string; alumno: string | null; telefono: string | null; grupo: string; debe: number; items: Moroso[] };

/** Morosos (HU-03): quién debe y cuánto, con recordatorio individual por WhatsApp (solo su deuda, RP-03). */
export default function Morosos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { grupo } = useLocalSearchParams<{ grupo?: string }>();
  const { ocultarMontos } = usePreferencias();
  const recordar = useRecordar();
  const hoy = hoyISO();
  const [grupoId, setGrupoId] = useState<number | null>(grupo ? Number(grupo) : null);
  const [grupos, setGrupos] = useState<{ id: number; nombre: string }[]>([]);
  const [lista, setLista] = useState<Moroso[] | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    setGrupos(await opcionesGrupos(db));
    setLista(await listarMorosos(db, { grupoId }));
  }, [db, grupoId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const familias = useMemo(() => {
    const mapa = new Map<number, Familia>();
    for (const m of lista ?? []) {
      const f = mapa.get(m.miembro_id) ?? { miembro_id: m.miembro_id, nombre: m.nombre, alumno: m.alumno, telefono: m.telefono, grupo: m.grupo, debe: 0, items: [] };
      f.debe += m.debe;
      f.items.push(m);
      mapa.set(m.miembro_id, f);
    }
    return [...mapa.values()].sort((a, b) => b.debe - a.debe);
  }, [lista]);

  const total = familias.reduce((s, f) => s + f.debe, 0);
  const vencidas = (lista ?? []).filter((m) => estadoVencimiento(m.vence, hoy, m.dias_aviso) === 'vencida').length;

  function avisar(f: Familia) {
    // Un mensaje por colecta adeudada; si debe varias, la más antigua primero.
    const m = [...f.items].sort((a, b) => (a.vence ?? '9999').localeCompare(b.vence ?? '9999'))[0];
    void recordar({ nombre: f.nombre, alumno: f.alumno, telefono: f.telefono, concepto: f.items.length > 1 ? `${m.concepto} (y ${f.items.length - 1} más)` : m.concepto, grupo: f.grupo, debe: f.debe, vence: m.vence });
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Morosos" subtitulo="Quién debe y cuánto" />}
      barra="morosos"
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
      {grupos.length > 1 ? (
        <Aparece>
          <Hoja relleno={espacios.l}>
          <Selector etiqueta="Grupo" icono="school" vacio="Todos los grupos" items={[{ id: 0, texto: 'Todos los grupos' }, ...grupos.map((g) => ({ id: g.id, texto: g.nombre }))]} valor={grupoId ?? 0} onCambiar={(v) => setGrupoId(v || null)} />
          </Hoja>
        </Aparece>
      ) : null}
      {!lista ? (
        <Cargando filas={4} />
      ) : familias.length === 0 ? (
        <Aviso titulo="Nadie debe" mensaje="Todas las familias están al día con las colectas abiertas." imagen={imagenes.vacios.morosos} />
      ) : (
        <>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} curva className="gap-s">
              <Text className="text-[13.5px] text-gris">Por cobrar en colectas abiertas</Text>
              <ContadorMonto valor={total} oculto={ocultarMontos} className="font-extra text-[36px] tracking-[-1px] text-tinta" numberOfLines={1} adjustsFontSizeToFit />
              <Text className="text-[13px] text-gris">
                {familias.length} {familias.length === 1 ? 'familia debe' : 'familias deben'}
                {vencidas ? ` · ${vencidas} ${vencidas === 1 ? 'cuota vencida' : 'cuotas vencidas'}` : ''}
              </Text>
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            <TituloSeccion titulo="Familias" subtitulo="Toca el ícono de WhatsApp para mandarle su recordatorio" />
          </Aparece>
          <Aparece indice={3}>
            <Hoja relleno={espacios.m}>
              {familias.map((f, i) => {
                const vence = f.items.map((x) => x.vence).filter(Boolean).sort()[0] ?? null;
                return (
                  <View key={f.miembro_id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaFamilia
                      nombre={f.nombre}
                      alumno={f.alumno}
                      detalle={`${grupoId ? '' : `${f.grupo} · `}${f.items.length === 1 ? f.items[0].concepto : `${f.items.length} colectas`}${vence ? ` · ${textoVencimiento(vence, hoy).toLowerCase()}` : ''}`}
                      estado={f.items.some((x) => x.pagado > 0) ? 'parcial' : 'pendiente'}
                      monto={ocultarMontos ? '•••' : montoCorto(f.debe)}
                      onPress={() => (puede('registrar') && f.items.length === 1 ? router.push(`/pago?cuota=${f.items[0].cuota_id}&miembro=${f.miembro_id}`) : router.push(`/miembro/${f.miembro_id}`))}
                      onWhatsApp={() => avisar(f)}
                    />
                  </View>
                );
              })}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
