import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, RefreshControl, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { ListaColectas, ListaFamilias, ListaGastos } from '../../src/components/grupo/Listas';
import { DatoChip } from '../../src/components/inicio/Piezas';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, ContadorMonto, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { listarCuotas, type CuotaLista } from '../../src/db/cuotas';
import { listarGastos, type GastoLista } from '../../src/db/gastos';
import { borrarGrupo, obtenerGrupo, type GrupoResumen } from '../../src/db/grupos';
import { listarMiembros, type MiembroResumen } from '../../src/db/miembros';
import { montoCorto } from '../../src/lib/format';
import { nombreTipo } from '../../src/ui/categorias';
import { imagenes, imagenTipo } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { usePreferencias } from '../../src/ui/preferencias';
import { espacios } from '../../src/ui/tokens';

type Pestana = 'familias' | 'colectas' | 'gastos';
type Datos = { grupo: GrupoResumen; familias: MiembroResumen[]; colectas: CuotaLista[]; gastos: GastoLista[] };

/** Detalle del grupo: saldo, familias con lo que deben, colectas y gastos; editar y borrar. */
export default function DetalleGrupo() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const grupoId = Number(id);
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const { ocultarMontos } = usePreferencias();
  const [datos, setDatos] = useState<Datos | null | undefined>(undefined);
  const [pestana, setPestana] = useState<Pestana>('familias');
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    const grupo = await obtenerGrupo(db, grupoId);
    if (!grupo) return setDatos(null);
    const [familias, colectas, gastos] = await Promise.all([listarMiembros(db, grupoId), listarCuotas(db, { grupoId }), listarGastos(db, { grupoId })]);
    setDatos({ grupo, familias, colectas, gastos });
  }, [db, grupoId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function borrar() {
    if (!datos) return;
    const ok = await confirmar({
      titulo: `¿Borrar ${datos.grupo.nombre}?`,
      mensaje: `Se borran sus ${datos.grupo.familias} familias, sus colectas, pagos y gastos con sus fotos. ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar grupo',
      peligro: true,
    });
    if (!ok) return;
    await borrarGrupo(db, grupoId);
    toast({ texto: 'Grupo borrado', icono: 'trash' });
    router.back();
  }

  function menu() {
    opciones(datos?.grupo.nombre ?? 'Grupo', [
      ...(puede('administrar')
        ? [
            { icono: 'create' as const, texto: 'Editar grupo', detalle: 'Nombre, tipo, cuota sugerida y días de aviso', onPress: () => router.push(`/nuevo?id=${grupoId}`) },
            { icono: 'person-add' as const, texto: 'Agregar familia', onPress: () => router.push(`/miembro?grupo=${grupoId}`) },
            { icono: 'add-circle' as const, texto: 'Nueva colecta', onPress: () => router.push(`/colecta?grupo=${grupoId}`) },
          ]
        : []),
      { icono: 'camera' as const, texto: 'Registrar gasto', onPress: () => router.push(`/gasto?grupo=${grupoId}`) },
      { icono: 'document-text' as const, texto: 'Rendición del grupo', detalle: 'PDF con ingresos, gastos y deudores', onPress: () => router.push(`/informe?grupo=${grupoId}`) },
      { icono: 'alert-circle' as const, texto: 'Morosos del grupo', onPress: () => router.push(`/morosos?grupo=${grupoId}`) },
      ...(puede('borrar') ? [{ icono: 'trash' as const, texto: 'Borrar grupo', peligro: true, onPress: () => void borrar() }] : []),
    ]);
  }

  const g = datos?.grupo;
  const encabezado = (
    <EncabezadoApp
      titulo={g?.nombre ?? 'Grupo'}
      subtitulo={g ? `${nombreTipo(g.tipo)}${g.institucion ? ` · ${g.institucion}` : ''}` : undefined}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/grupos'))}
      acciones={datos ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones del grupo" onPress={menu} /> : null}
    />
  );

  if (datos === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={4} /></Pantalla>;
  if (datos === null || !g) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo="El grupo ya no existe" mensaje="Puede que lo hayan borrado." imagen={imagenes.vacios.busqueda} accion="Ver grupos" onAccion={() => router.replace('/grupos')} />
      </Pantalla>
    );
  }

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
          <View className="flex-row items-center gap-m">
            <Image source={imagenTipo(g.tipo)} style={{ width: 60, height: 60 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1">
              <Text className="text-[13.5px] text-gris">Saldo del grupo (ingresos menos gastos)</Text>
              <ContadorMonto valor={g.saldo} oculto={ocultarMontos} className="font-extra text-[34px] tracking-[-1px] text-tinta" numberOfLines={1} adjustsFontSizeToFit />
            </View>
          </View>
          <View className="flex-row flex-wrap gap-s">
            <DatoChip icono="arrow-down-circle" etiqueta="Recaudado" valor={ocultarMontos ? '•••' : montoCorto(g.recaudado)} />
            <DatoChip icono="receipt" etiqueta="Gastado" valor={ocultarMontos ? '•••' : montoCorto(g.gastado)} />
          </View>
          <DatoChip icono="hourglass" etiqueta="Por cobrar en colectas abiertas" valor={ocultarMontos ? '•••' : montoCorto(g.deuda)} alerta={g.deuda > 0} />
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={12}>
          <Chips<Pestana>
            etiqueta="Sección del grupo"
            valor={pestana}
            onCambiar={setPestana}
            opciones={[
              { valor: 'familias', texto: 'Familias', icono: 'people-outline', contador: datos.familias.length },
              { valor: 'colectas', texto: 'Colectas', icono: 'cash-outline', contador: datos.colectas.length },
              { valor: 'gastos', texto: 'Gastos', icono: 'receipt-outline', contador: datos.gastos.length },
            ]}
          />
        </Hoja>
      </Aparece>

      {pestana === 'familias' ? (
        <ListaFamilias grupoId={grupoId} familias={datos.familias} oculto={ocultarMontos} administra={puede('administrar')} />
      ) : pestana === 'colectas' ? (
        <ListaColectas grupoId={grupoId} colectas={datos.colectas} oculto={ocultarMontos} administra={puede('administrar')} />
      ) : (
        <ListaGastos grupoId={grupoId} gastos={datos.gastos} oculto={ocultarMontos} />
      )}
    </Pantalla>
  );
}
