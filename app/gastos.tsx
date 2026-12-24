import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { FilaGasto } from '../src/components/grupo/Listas';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador } from '../src/components/ui';
import { listarGastos, type FiltroGasto, type GastoLista } from '../src/db/gastos';
import { formatearMonto } from '../src/lib/format';
import { CATEGORIAS } from '../src/ui/categorias';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

/** Todos los gastos: con o sin respaldo, por categoría y búsqueda por concepto. */
export default function Gastos() {
  const db = useSQLiteContext();
  const { ocultarMontos } = usePreferencias();
  const [filtro, setFiltro] = useState<FiltroGasto>('todos');
  const [categoria, setCategoria] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [lista, setLista] = useState<GastoLista[] | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(async () => setLista(await listarGastos(db, { filtro, texto: buscado, categoria })), [db, filtro, buscado, categoria]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const total = (lista ?? []).reduce((s, g) => s + g.monto, 0);
  const filtrando = filtro !== 'todos' || !!categoria || !!buscado;

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Gastos" subtitulo="Cada gasto con su comprobante" onAtras={() => router.back()} acciones={<BotonRedondo icono="camera-outline" etiqueta="Registrar gasto" onPress={() => router.push('/gasto')} />} />}>
      <Aparece>
        <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar por concepto" />
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={12} className="gap-s">
          <Chips<FiltroGasto>
            etiqueta="Respaldo"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'con_respaldo', texto: 'Con foto', icono: 'camera-outline' },
              { valor: 'sin_respaldo', texto: 'Sin respaldo', icono: 'alert-circle-outline' },
            ]}
          />
          <Chips<string>
            etiqueta="Categoría"
            valor={categoria ?? 'todas'}
            onCambiar={(v) => setCategoria(v === 'todas' ? null : v)}
            opciones={[{ valor: 'todas', texto: 'Todas' }, ...CATEGORIAS.map((c) => ({ valor: c.valor, texto: c.texto }))]}
          />
        </Hoja>
      </Aparece>
      {!lista ? (
        <Cargando filas={4} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={filtrando ? 'No hay gastos con ese filtro' : 'Todavía no hay gastos'}
          mensaje={filtrando ? 'Prueba con otro filtro o palabra.' : 'Registra cada gasto con la foto del recibo para rendir cuentas.'}
          imagen={filtrando ? imagenes.vacios.busqueda : imagenes.vacios.gastos}
          accion={filtrando ? undefined : 'Registrar gasto'}
          iconoAccion="camera"
          onAccion={() => router.push('/gasto')}
        />
      ) : (
        <Aparece indice={2} className="gap-s">
          <Text className="px-xs text-[13px] text-gris">
            {lista.length} {lista.length === 1 ? 'gasto' : 'gastos'} · total {ocultarMontos ? '•••' : formatearMonto(total)}
          </Text>
          <Hoja relleno={espacios.m}>
            {lista.map((g, i) => (
              <View key={g.id}>
                {i > 0 ? <Separador /> : null}
                <FilaGasto g={g} oculto={ocultarMontos} onPress={() => router.push(`/gasto?id=${g.id}`)} />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
