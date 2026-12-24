import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { Selector } from '../src/components/Selector';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarCuota, obtenerCuota } from '../src/db/cuotas';
import { opcionesGrupos } from '../src/db/grupos';
import { sumarDias } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoParaCampo } from '../src/lib/format';
import { validarMonto, validarNombre } from '../src/lib/validacion';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'grupo' | 'concepto' | 'monto' | 'nota', string>>;
type OpcionGrupo = { id: number; nombre: string; cuota: number; familias?: number };

/** Nueva colecta (o edición): concepto, monto por persona y fecha límite para todas las familias del grupo. */
export default function Colecta() {
  const db = useSQLiteContext();
  const { id, grupo } = useLocalSearchParams<{ id?: string; grupo?: string }>();
  const editando = id ? Number(id) : null;
  const { toast, avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const hoy = hoyISO();
  const [grupos, setGrupos] = useState<OpcionGrupo[] | null>(null);
  const [grupoId, setGrupoId] = useState<number | null>(grupo ? Number(grupo) : null);
  const [concepto, setConcepto] = useState('');
  const [monto, setMonto] = useState('');
  const [vence, setVence] = useState<string | null>(sumarDias(hoy, 14));
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';

  useEffect(() => {
    void (async () => {
      const lista = await opcionesGrupos(db);
      const familias = await db.getAllAsync<{ grupo_id: number; n: number }>('SELECT grupo_id, COUNT(*) AS n FROM miembros WHERE activo = 1 GROUP BY grupo_id');
      setGrupos(lista.map((g) => ({ ...g, familias: familias.find((f) => f.grupo_id === g.id)?.n ?? 0 })));
      if (editando) {
        const c = await obtenerCuota(db, editando);
        if (c) {
          setGrupoId(c.grupo_id);
          setConcepto(c.concepto);
          setMonto(montoParaCampo(c.monto));
          setVence(c.vence);
          setNota(c.nota ?? '');
        }
      } else {
        const inicial = lista.find((g) => g.id === Number(grupo)) ?? (lista.length === 1 ? lista[0] : null);
        if (inicial) {
          setGrupoId(inicial.id);
          if (inicial.cuota) setMonto(montoParaCampo(inicial.cuota));
        }
      }
    })();
  }, [db, editando, grupo]);

  function elegirGrupo(nuevo: number) {
    setGrupoId(nuevo);
    const g = grupos?.find((x) => x.id === nuevo);
    if (g?.cuota && !monto) setMonto(montoParaCampo(g.cuota));
  }

  const elegido = grupos?.find((g) => g.id === grupoId);
  const leido = validarMonto(monto);
  const total = 'valor' in leido && elegido?.familias ? leido.valor * elegido.familias : null;

  async function guardar() {
    const e: Errores = {};
    if (!grupoId) e.grupo = 'Elige el grupo';
    const eC = validarNombre(concepto, { minimo: 3, maximo: 60 });
    if (eC) e.concepto = eC;
    if ('error' in leido) e.monto = leido.error;
    if (nota.length > 200) e.nota = 'Usa como máximo 200 caracteres';
    setErrores(e);
    if (Object.keys(e).length || !('valor' in leido) || !grupoId) return;
    setGuardando(true);
    try {
      const nueva = await guardarCuota(db, { grupo_id: grupoId, concepto, monto: leido.valor, vence, nota }, editando ?? undefined);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      if (editando) router.back();
      else router.replace(`/colecta/${nueva}`);
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : '';
      if (mensaje.startsWith('Ya hay una familia')) setErrores({ monto: mensaje });
      else void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={editando ? 'Editar colecta' : 'Nueva colecta'} subtitulo="Monto por persona y fecha límite" onAtras={() => router.back()} />}>
        {!grupos ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="¿Para qué juntan?" subtitulo="Todas las familias activas del grupo quedan con esta cuota" />
                <Selector
                  etiqueta="Grupo"
                  icono="school"
                  vacio={grupos.length ? 'Elegir grupo' : 'Primero crea un grupo'}
                  items={grupos.map((g) => ({ id: g.id, texto: g.nombre, detalle: `${g.familias} familias` }))}
                  valor={grupoId}
                  onCambiar={elegirGrupo}
                  error={errores.grupo}
                />
                <Campo etiqueta="Concepto" icono="pricetag" placeholder="Ej.: Paseo de fin de año" value={concepto} onChangeText={setConcepto} error={errores.concepto} autoCapitalize="sentences" />
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Monto por persona" icono="cash" placeholder="Ej.: 120" value={monto} onChangeText={setMonto} error={errores.monto} keyboardType="decimal-pad" sufijo="Bs" />
                  </View>
                  <View className={celda}>
                    <SelectorFecha etiqueta="Fecha límite (opcional)" valor={vence} onCambiar={setVence} minimo={editando ? '2000-01-01' : hoy} maximo={sumarDias(hoy, 730)} opcional />
                  </View>
                </View>
                {total != null ? (
                  <View className="rounded-campo bg-marca-suave p-m">
                    <Text className="text-[13.5px] text-tinta">
                      Si pagan las {elegido?.familias} familias se juntan <Text className="font-extra">{formatearMonto(total)}</Text>.
                    </Text>
                  </View>
                ) : null}
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: incluye transporte y refrigerio" value={nota} onChangeText={setNota} error={errores.nota} multiline />
                <BotonDegradado texto={editando ? 'Guardar cambios' : 'Crear colecta'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} deshabilitado={!grupos.length} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
