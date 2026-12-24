import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { InsigniaVence } from '../src/components/colectas/Piezas';
import { sincronizarAviso } from '../src/components/colectas/sincronizar';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { listarCuotas, type CuotaLista } from '../src/db/cuotas';
import { guardarDiasAviso, listarGrupos, type GrupoResumen } from '../src/db/grupos';
import { fechaAviso } from '../src/lib/cuotas';
import { fechaCorta } from '../src/lib/fechas';
import { hoyISO, montoCorto } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { avisosDisponibles, pedirPermisoAvisos } from '../src/ui/notificaciones';
import { espacios } from '../src/ui/tokens';

const DIAS = [1, 3, 5, 7];

/** Recordatorios (HU-05): días de aviso por grupo y avisos de cada colecta; se cancelan al pagar todos (RP-05). */
export default function Recordatorios() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar, toast } = useDialogos();
  const hoy = hoyISO();
  const [grupos, setGrupos] = useState<GrupoResumen[] | null>(null);
  const [cuotas, setCuotas] = useState<CuotaLista[]>([]);
  const [programando, setProgramando] = useState(false);

  const cargar = useCallback(async () => {
    setGrupos(await listarGrupos(db));
    setCuotas((await listarCuotas(db, { soloAbiertas: true })).filter((c) => c.vence));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function cambiarDias(g: GrupoResumen, dias: number) {
    await guardarDiasAviso(db, g.id, dias);
    await Promise.all(cuotas.filter((c) => c.grupo_id === g.id).map((c) => sincronizarAviso(db, c.id)));
    await cargar();
    toast({ texto: `${g.nombre}: aviso ${dias === 1 ? '1 día' : `${dias} días`} antes`, icono: 'notifications' });
  }

  async function programar() {
    setProgramando(true);
    try {
      const r = await pedirPermisoAvisos();
      if (r !== 'ok') {
        void avisar({ titulo: r === 'sin_permiso' ? 'Falta el permiso' : 'No disponible aquí', mensaje: r === 'sin_permiso' ? 'Permite las notificaciones de CuotaCurso en los ajustes del teléfono.' : 'Los avisos del teléfono funcionan en la app instalada. Aquí los ves en «Avisos».', tipo: 'aviso' });
        return;
      }
      await Promise.all(cuotas.map((c) => sincronizarAviso(db, c.id)));
      await cargar();
      toast({ texto: 'Avisos programados', icono: 'notifications' });
    } finally {
      setProgramando(false);
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Recordatorios" subtitulo="Te avisamos antes del vencimiento" onAtras={() => router.back()} />}>
      {!grupos ? (
        <Cargando filas={3} />
      ) : grupos.length === 0 ? (
        <Aviso titulo="Todavía no hay grupos" mensaje="Crea un grupo y una colecta con fecha límite para recibir avisos." imagen={imagenes.vacios.avisos} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-l">
              <TituloSeccion titulo="Días de aviso" subtitulo="Cuántos días antes del vencimiento te avisamos en cada grupo" />
              {grupos.map((g, i) => (
                <View key={g.id} className="gap-s">
                  {i > 0 ? <Separador /> : null}
                  <Text className="font-extra text-[15px] text-tinta">{g.nombre}</Text>
                  <Chips<number> etiqueta={`Días de aviso de ${g.nombre}`} valor={g.dias_aviso} onCambiar={(d) => (puede('configurar') ? void cambiarDias(g, d) : undefined)} opciones={DIAS.map((d) => ({ valor: d, texto: d === 1 ? '1 día' : `${d} días` }))} />
                </View>
              ))}
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <TituloSeccion titulo="Colectas con fecha límite" subtitulo="Si ya pagaron todos, el aviso se cancela solo" />
          </Aparece>
          {cuotas.length === 0 ? (
            <Aviso titulo="No hay colectas con fecha límite" mensaje="Ponle fecha límite a una colecta para que te avisemos." imagen={imagenes.vacios.avisos} />
          ) : (
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                {cuotas.map((c, i) => {
                  const completa = c.pendiente <= 0;
                  const dia = c.vence ? fechaAviso(c.vence, c.dias_aviso, hoy) : null;
                  return (
                    <View key={c.id}>
                      {i > 0 ? <Separador /> : null}
                      <Pulsa onPress={() => router.push(`/colecta/${c.id}`)} accessibilityLabel={`${c.concepto}, ${c.grupo}`} className="min-h-[64px] flex-row items-center gap-m py-s">
                        <View className="flex-1">
                          <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
                            {c.concepto}
                          </Text>
                          <Text className="text-[12.5px] text-gris" numberOfLines={2}>
                            {c.grupo} · {completa ? 'todos pagaron, sin aviso' : `faltan ${montoCorto(c.pendiente)} · ${dia ? `aviso el ${fechaCorta(dia)}` : 'ya venció, recuérdales desde Morosos'}`}
                            {c.aviso_id ? ' · programado' : ''}
                          </Text>
                        </View>
                        <InsigniaVence vence={c.vence} hoy={hoy} diasAviso={c.dias_aviso} completa={completa} />
                      </Pulsa>
                    </View>
                  );
                })}
              </Hoja>
            </Aparece>
          )}
          {avisosDisponibles && cuotas.some((c) => c.pendiente > 0) ? (
            <Aparece indice={3}>
              <BotonDegradado texto="Programar avisos en el teléfono" icono="notifications-outline" onPress={() => void programar()} cargando={programando} />
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
