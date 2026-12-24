import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { existeMiembro, guardarMiembro, obtenerMiembro } from '../src/db/miembros';
import { validarTelefono } from '../src/lib/telefono';
import { validarNombre } from '../src/lib/validacion';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'nombre' | 'alumno' | 'telefono' | 'nota', string>>;

/** Alta y edición de una familia del grupo (responsable, alumno y celular para WhatsApp). */
export default function Miembro() {
  const db = useSQLiteContext();
  const { id, grupo } = useLocalSearchParams<{ id?: string; grupo?: string }>();
  const editando = id ? Number(id) : null;
  const { toast, avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const [grupoId, setGrupoId] = useState<number | null>(grupo ? Number(grupo) : null);
  const [cargando, setCargando] = useState(!!editando);
  const [nombre, setNombre] = useState('');
  const [alumno, setAlumno] = useState('');
  const [telefono, setTelefono] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const [otra, setOtra] = useState(false);
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';

  useEffect(() => {
    if (!editando) return;
    void obtenerMiembro(db, editando).then((m) => {
      if (m) {
        setGrupoId(m.grupo_id);
        setNombre(m.nombre);
        setAlumno(m.alumno ?? '');
        setTelefono(m.telefono ?? '');
        setNota(m.nota ?? '');
      }
      setCargando(false);
    });
  }, [db, editando]);

  async function guardar(seguir: boolean) {
    if (!grupoId) return void avisar({ titulo: 'Falta el grupo', mensaje: 'Abre el grupo y toca «Agregar familia».', tipo: 'aviso' });
    const e: Errores = {};
    const eN = validarNombre(nombre, { minimo: 3, maximo: 60 });
    if (eN) e.nombre = eN;
    else if (await existeMiembro(db, grupoId, nombre, editando ?? undefined)) e.nombre = 'Ya hay una familia con ese nombre en el grupo';
    if (alumno.length > 60) e.alumno = 'Usa como máximo 60 caracteres';
    const eT = validarTelefono(telefono);
    if (eT) e.telefono = eT;
    if (nota.length > 200) e.nota = 'Usa como máximo 200 caracteres';
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await guardarMiembro(db, { grupo_id: grupoId, nombre, alumno, telefono, nota }, editando ?? undefined);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      if (seguir) {
        setNombre('');
        setAlumno('');
        setTelefono('');
        setNota('');
        setOtra(true);
      } else router.back();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={editando ? 'Editar familia' : 'Nueva familia'} subtitulo={otra ? 'Agrega la siguiente' : 'Datos mínimos para cobrar y avisar'} onAtras={() => router.back()} />}>
        {cargando ? (
          <Cargando filas={2} />
        ) : (
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-l">
              <TituloSeccion titulo="Datos de la familia" subtitulo="Solo lo necesario: se puede borrar cuando la familia lo pida" />
              <View className={fila}>
                <View className={celda}>
                  <Campo etiqueta="Responsable" icono="person" placeholder="Ej.: Rosa Quispe" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" />
                </View>
                <View className={celda}>
                  <Campo etiqueta="Alumno (opcional)" icono="school" placeholder="Ej.: Mateo Quispe" value={alumno} onChangeText={setAlumno} error={errores.alumno} autoCapitalize="words" />
                </View>
              </View>
              <Campo
                etiqueta="Celular (opcional)"
                icono="logo-whatsapp"
                placeholder="Ej.: 71234567"
                value={telefono}
                onChangeText={setTelefono}
                error={errores.telefono}
                keyboardType="phone-pad"
                ayuda="Para mandarle recordatorios y recibos por WhatsApp."
              />
              <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: paga en dos partes" value={nota} onChangeText={setNota} error={errores.nota} multiline />
              <BotonDegradado texto={editando ? 'Guardar cambios' : 'Guardar familia'} icono="checkmark-circle-outline" onPress={() => void guardar(false)} cargando={guardando} />
              {!editando ? <BotonDegradado texto="Guardar y agregar otra" icono="person-add-outline" variante="contorno" onPress={() => void guardar(true)} /> : null}
            </Hoja>
          </Aparece>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
