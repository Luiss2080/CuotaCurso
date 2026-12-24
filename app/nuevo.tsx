import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { existeNombreGrupo, guardarGrupo, obtenerGrupo, type TipoGrupo } from '../src/db/grupos';
import { leerMonto, montoParaCampo, redondear } from '../src/lib/format';
import { validarNombre } from '../src/lib/validacion';
import { TIPOS_GRUPO } from '../src/ui/categorias';
import { useDiseno } from '../src/ui/diseno';
import { imagenTipo } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'nombre' | 'institucion' | 'cuota' | 'nota', string>>;
const DIAS = [1, 3, 5, 7] as const;

/** Alta y edición de un grupo (curso, comité, promoción o junta), con validación y nombre único. */
export default function NuevoGrupo() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = id ? Number(id) : null;
  const { toast, avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const [cargando, setCargando] = useState(!!editando);
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState<TipoGrupo>('curso');
  const [institucion, setInstitucion] = useState('');
  const [cuota, setCuota] = useState('');
  const [dias, setDias] = useState<(typeof DIAS)[number]>(3);
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';

  useEffect(() => {
    if (!editando) return;
    void obtenerGrupo(db, editando).then((g) => {
      if (g) {
        setNombre(g.nombre);
        setTipo(g.tipo);
        setInstitucion(g.institucion ?? '');
        setCuota(g.cuota ? montoParaCampo(g.cuota) : '');
        setDias((DIAS as readonly number[]).includes(g.dias_aviso) ? (g.dias_aviso as (typeof DIAS)[number]) : 3);
        setNota(g.nota ?? '');
      }
      setCargando(false);
    });
  }, [db, editando]);

  async function guardar() {
    const e: Errores = {};
    const eN = validarNombre(nombre, { minimo: 3, maximo: 60 });
    if (eN) e.nombre = eN;
    else if (await existeNombreGrupo(db, nombre, editando ?? undefined)) e.nombre = 'Ya tienes un grupo con ese nombre';
    if (institucion.length > 80) e.institucion = 'Usa como máximo 80 caracteres';
    const monto = cuota.trim() ? leerMonto(cuota) : 0;
    if (!Number.isFinite(monto) || monto < 0) e.cuota = 'Escribe un número mayor o igual a cero';
    else if (monto > 100000) e.cuota = 'El monto no puede pasar de Bs 100.000';
    if (nota.length > 300) e.nota = 'Usa como máximo 300 caracteres';
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      const nuevo = await guardarGrupo(db, { nombre, tipo, institucion, cuota: redondear(monto), periodo: 'mensual', dias_aviso: dias, nota }, editando ?? undefined);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      if (editando) router.back();
      else router.replace(`/detalle/${nuevo}`);
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={editando ? 'Editar grupo' : 'Nuevo grupo'} subtitulo="Curso, comité, promoción o junta" onAtras={() => router.back()} />}>
        {cargando ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <View className="flex-row items-center gap-m">
                  <Image source={imagenTipo(tipo)} style={{ width: 64, height: 64 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                  <View className="flex-1">
                    <TituloSeccion titulo="Datos del grupo" subtitulo="Aparecen en la rendición y en los recordatorios" />
                  </View>
                </View>
                <Chips<TipoGrupo> etiqueta="Tipo de grupo" valor={tipo} onCambiar={setTipo} opciones={TIPOS_GRUPO.map((t) => ({ valor: t.valor, texto: t.texto, icono: `${t.icono}-outline` as never }))} />
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Nombre" icono="school" placeholder="Ej.: 5.º B de primaria" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="sentences" />
                  </View>
                  <View className={celda}>
                    <Campo etiqueta="Colegio o barrio (opcional)" icono="business" placeholder="Ej.: Unidad Educativa San Andrés" value={institucion} onChangeText={setInstitucion} error={errores.institucion} autoCapitalize="words" />
                  </View>
                </View>
                <Campo
                  etiqueta="Cuota sugerida por persona (opcional)"
                  icono="cash"
                  placeholder="Ej.: 50"
                  value={cuota}
                  onChangeText={setCuota}
                  error={errores.cuota}
                  keyboardType="decimal-pad"
                  sufijo="Bs"
                  ayuda="Se propone al crear cada colecta; puedes cambiarla en cada una."
                />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Recordatorios" subtitulo="Cuántos días antes del vencimiento te avisamos" />
                <Chips<(typeof DIAS)[number]> etiqueta="Días de aviso" valor={dias} onCambiar={setDias} opciones={DIAS.map((d) => ({ valor: d, texto: d === 1 ? '1 día' : `${d} días` }))} />
                <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: reunión de padres el primer lunes del mes" value={nota} onChangeText={setNota} error={errores.nota} multiline />
                <BotonDegradado texto={editando ? 'Guardar cambios' : 'Crear grupo'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
