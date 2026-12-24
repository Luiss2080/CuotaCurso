import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Image, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraRanking, BotonRedondo, Buscador, Cargando, EncabezadoApp, Insignia, Pantalla, Pulsa, useDialogos } from '../src/components/ui';
import { cambiarFavorito, listarGrupos, type GrupoResumen } from '../src/db/grupos';
import { montoCorto } from '../src/lib/format';
import { nombreTipo } from '../src/ui/categorias';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes, imagenTipo } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';

/** Cursos, comités y juntas con su saldo y lo que falta cobrar; buscador y favoritos arriba. */
export default function Grupos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { toast } = useDialogos();
  const { ocultarMontos } = usePreferencias();
  const { columnas, anchoUtil } = useDiseno();
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [lista, setLista] = useState<GrupoResumen[] | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(async () => setLista(await listarGrupos(db, buscado)), [db, buscado]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function favorito(g: GrupoResumen) {
    await cambiarFavorito(db, g.id, !g.favorito);
    await cargar();
    toast({ texto: g.favorito ? 'Quitado de favoritos' : 'Marcado como favorito', icono: 'star' });
  }

  const ancho = anchoCelda(anchoUtil, columnas);
  const monto = (v: number) => (ocultarMontos ? '•••' : montoCorto(v));

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Grupos"
          subtitulo="Cursos, comités y juntas"
          acciones={puede('administrar') ? <BotonRedondo icono="add" etiqueta="Nuevo grupo" onPress={() => router.push('/nuevo')} /> : null}
        />
      }
      barra="grupos"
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
        <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar curso, comité o colegio" />
      </Aparece>
      {!lista ? (
        <Cargando filas={4} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={buscado ? 'No hay grupos con ese nombre' : 'Todavía no hay registros'}
          mensaje={buscado ? 'Prueba con otra palabra.' : 'Crea el curso o comité y agrega a sus familias.'}
          imagen={buscado ? imagenes.vacios.busqueda : imagenes.vacios.grupos}
          accion={!buscado && puede('administrar') ? 'Crear grupo' : undefined}
          iconoAccion="add-circle"
          onAccion={() => router.push('/nuevo')}
        />
      ) : (
        <View className="flex-row flex-wrap gap-l">
          {lista.map((g, i) => {
            const esperado = g.recaudado + g.deuda;
            return (
              <Aparece key={g.id} indice={Math.min(i, 8)} style={{ width: ancho }}>
                <Pulsa onPress={() => router.push(`/detalle/${g.id}`)} accessibilityLabel={`${g.nombre}, ${g.familias} familias, saldo ${montoCorto(g.saldo)}`} className="gap-m rounded-tarjeta bg-superficie p-l shadow-tarjeta">
                  <View className="flex-row items-center gap-m">
                    <Image source={imagenTipo(g.tipo)} style={{ width: 56, height: 56 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                    <View className="flex-1">
                      <Text className="font-extra text-[16px] text-tinta" numberOfLines={1}>
                        {g.nombre}
                      </Text>
                      <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                        {nombreTipo(g.tipo)}
                        {g.institucion ? ` · ${g.institucion}` : ''}
                      </Text>
                    </View>
                    <View className="w-11" />
                  </View>
                  <BarraRanking fraccion={esperado > 0 ? g.recaudado / esperado : 1} color={g.deuda > 0 ? pal.acento : pal.exito} retraso={i * 60} />
                  <View className="flex-row flex-wrap items-center gap-s">
                    <Insignia texto={`${g.familias} ${g.familias === 1 ? 'familia' : 'familias'}`} tono="neutro" icono="people" />
                    <Insignia texto={`Saldo ${monto(g.saldo)}`} tono="marca" icono="wallet" />
                    {g.deuda > 0 ? <Insignia texto={`Por cobrar ${monto(g.deuda)}`} tono="deuda" icono="hourglass" /> : <Insignia texto="Al día" tono="exito" icono="checkmark-done" />}
                  </View>
                </Pulsa>
                <Pulsa onPress={() => void favorito(g)} accessibilityLabel={g.favorito ? `Quitar ${g.nombre} de favoritos` : `Marcar ${g.nombre} como favorito`} className="absolute right-m top-l h-11 w-11 items-center justify-center rounded-pildora">
                  <Ionicons name={g.favorito ? 'star' : 'star-outline'} size={22} color={g.favorito ? pal.aviso : pal.gris} />
                </Pulsa>
              </Aparece>
            );
          })}
        </View>
      )}
    </Pantalla>
  );
}
