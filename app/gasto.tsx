import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FotoComprobante } from '../src/components/gastos/FotoComprobante';
import { Selector } from '../src/components/Selector';
import { Aparece, BotonDegradado, BotonRedondo, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { listarCuotas } from '../src/db/cuotas';
import { borrarGasto, guardarGasto, obtenerGasto } from '../src/db/gastos';
import { opcionesGrupos } from '../src/db/grupos';
import { hoyISO, montoParaCampo } from '../src/lib/format';
import { MENSAJE_RP02 } from '../src/lib/rendicion';
import { validarMonto, validarNombre } from '../src/lib/validacion';
import { CATEGORIAS } from '../src/ui/categorias';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'grupo' | 'concepto' | 'monto' | 'fecha' | 'nota', string>>;

/** Registrar o editar un gasto con la foto del comprobante (HU-02); sin foto queda sin respaldo (RP-02). */
export default function Gasto() {
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ id?: string; grupo?: string }>();
  const editando = params.id ? Number(params.id) : null;
  const { usuario, puede } = useSesion();
  const { toast, avisar, confirmar } = useDialogos();
  const { esTablet } = useDiseno();
  const hoy = hoyISO();
  const [grupos, setGrupos] = useState<{ id: number; nombre: string }[] | null>(null);
  const [colectas, setColectas] = useState<{ id: number; concepto: string; grupo_id: number }[]>([]);
  const [grupoId, setGrupoId] = useState<number | null>(params.grupo ? Number(params.grupo) : null);
  const [cuotaId, setCuotaId] = useState<number | null>(null);
  const [concepto, setConcepto] = useState('');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState<string | null>(hoy);
  const [categoria, setCategoria] = useState('material');
  const [foto, setFoto] = useState<string | null>(null);
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';

  useEffect(() => {
    void (async () => {
      const lista = await opcionesGrupos(db);
      setColectas((await listarCuotas(db)).map((c) => ({ id: c.id, concepto: c.concepto, grupo_id: c.grupo_id })));
      if (editando) {
        const g = await obtenerGasto(db, editando);
        if (g) {
          setGrupoId(g.grupo_id);
          setCuotaId(g.cuota_id);
          setConcepto(g.concepto);
          setMonto(montoParaCampo(g.monto));
          setFecha(g.fecha);
          setCategoria(g.categoria);
          setFoto(g.foto_uri);
          setNota(g.nota ?? '');
        }
      } else if (!params.grupo && lista.length === 1) setGrupoId(lista[0].id);
      setGrupos(lista);
    })();
  }, [db, editando, params.grupo]);

  async function guardar() {
    const e: Errores = {};
    if (!grupoId) e.grupo = 'Elige el grupo';
    const eC = validarNombre(concepto, { minimo: 3, maximo: 80 });
    if (eC) e.concepto = eC;
    const leido = validarMonto(monto);
    if ('error' in leido) e.monto = leido.error;
    if (!fecha) e.fecha = 'Elige la fecha';
    if (nota.length > 200) e.nota = 'Usa como máximo 200 caracteres';
    setErrores(e);
    if (Object.keys(e).length || !('valor' in leido) || !grupoId || !fecha) return;
    if (!foto && !(await confirmar({ titulo: '¿Guardar sin foto?', mensaje: `${MENSAJE_RP02} Puedes agregarla después.`, icono: 'camera-outline', textoAceptar: 'Guardar sin foto' }))) return;
    setGuardando(true);
    try {
      await guardarGasto(db, { grupo_id: grupoId, cuota_id: cuotaId, concepto, monto: leido.valor, fecha, categoria, foto_uri: foto, nota, registrado_por: usuario?.nombre ?? null }, editando ?? undefined);
      toast({ texto: foto ? 'Gasto guardado con su comprobante' : 'Gasto guardado sin respaldo', icono: foto ? 'checkmark-circle' : 'alert-circle' });
      router.back();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!editando) return;
    const ok = await confirmar({ titulo: `¿Borrar «${concepto}»?`, mensaje: 'Se borra el gasto y su foto. ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar gasto', peligro: true });
    if (!ok) return;
    await borrarGasto(db, editando);
    toast({ texto: 'Gasto borrado', icono: 'trash' });
    router.back();
  }

  const propias = colectas.filter((c) => c.grupo_id === grupoId);

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={
          <EncabezadoApp
            titulo={editando ? 'Editar gasto' : 'Registrar gasto'}
            subtitulo="Con la foto del recibo"
            onAtras={() => router.back()}
            acciones={editando && puede('borrar') ? <BotonRedondo icono="trash-outline" etiqueta="Borrar gasto" onPress={() => void borrar()} /> : null}
          />
        }
      >
        {!grupos ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Comprobante" subtitulo="Foto del recibo, factura o nota de venta" />
                <FotoComprobante foto={foto} onCambiar={setFoto} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Datos del gasto" />
                <Selector etiqueta="Grupo" icono="school" vacio={grupos.length ? 'Elegir grupo' : 'Primero crea un grupo'} items={grupos.map((g) => ({ id: g.id, texto: g.nombre }))} valor={grupoId} onCambiar={(v) => { setGrupoId(v); setCuotaId(null); }} error={errores.grupo} />
                <Campo etiqueta="Concepto" icono="pricetag" placeholder="Ej.: Torta del Día del Maestro" value={concepto} onChangeText={setConcepto} error={errores.concepto} autoCapitalize="sentences" />
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Monto" icono="cash" placeholder="Ej.: 180" value={monto} onChangeText={setMonto} error={errores.monto} keyboardType="decimal-pad" sufijo="Bs" />
                  </View>
                  <View className={celda}>
                    <SelectorFecha etiqueta="Fecha" valor={fecha} onCambiar={setFecha} maximo={hoy} minimo="2000-01-01" />
                  </View>
                </View>
                <Chips<string> etiqueta="Categoría" valor={categoria} onCambiar={setCategoria} opciones={CATEGORIAS.map((c) => ({ valor: c.valor, texto: c.texto, icono: c.icono }))} />
                {propias.length ? (
                  <Selector etiqueta="Colecta (opcional)" icono="cash" vacio="Sin colecta" items={[{ id: 0, texto: 'Sin colecta' }, ...propias.map((c) => ({ id: c.id, texto: c.concepto }))]} valor={cuotaId ?? 0} onCambiar={(v) => setCuotaId(v || null)} />
                ) : null}
                <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: compró la mamá de Sofía" value={nota} onChangeText={setNota} error={errores.nota} multiline />
                <BotonDegradado texto={editando ? 'Guardar cambios' : 'Guardar gasto'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} deshabilitado={!grupos.length} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
