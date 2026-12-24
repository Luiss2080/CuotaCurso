import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { EstadoFamilia } from '../../src/components/familia/EstadoFamilia';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, useDialogos } from '../../src/components/ui';
import { borrarMiembro, cambiarActivoMiembro, estadoFamilia, type EstadoFamilia as Estado } from '../../src/db/miembros';
import { mensajeEstado } from '../../src/lib/cuotas';
import { mostrarTelefono } from '../../src/lib/telefono';
import { imagenes } from '../../src/ui/imagenes';
import { usePreferencias } from '../../src/ui/preferencias';
import { espacios } from '../../src/ui/tokens';
import { mandarWhatsApp } from '../../src/ui/whatsapp';

/** Ficha de la familia: lo mismo que ve ella (su estado) y las acciones del tesorero. */
export default function DetalleMiembro() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const miembroId = Number(id);
  const { puede } = useSesion();
  const { confirmar, avisar, toast } = useDialogos();
  const { ocultarMontos } = usePreferencias();
  const [estado, setEstado] = useState<Estado | null | undefined>(undefined);

  const cargar = useCallback(async () => setEstado(await estadoFamilia(db, miembroId)), [db, miembroId]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function compartir() {
    if (!estado) return;
    const texto = mensajeEstado({ nombre: estado.miembro.nombre, grupo: estado.grupo, cuotas: estado.cuotas, saldoGrupo: estado.saldoGrupo });
    const motivo = await mandarWhatsApp(estado.miembro, texto);
    if (motivo) void avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: motivo, tipo: 'aviso' });
  }

  async function activar() {
    if (!estado) return;
    const activo = !!estado.miembro.activo;
    if (activo && !(await confirmar({ titulo: '¿Ya no participa?', mensaje: 'Deja de contar en las colectas abiertas y en las nuevas. Sus pagos quedan en la rendición.', icono: 'person-remove-outline', textoAceptar: 'Desactivar' }))) return;
    await cambiarActivoMiembro(db, miembroId, !activo);
    await cargar();
    toast({ texto: activo ? 'Familia desactivada' : 'Familia activa otra vez', icono: 'people', accion: { texto: 'Deshacer', onPress: () => void cambiarActivoMiembro(db, miembroId, activo).then(cargar) } });
  }

  async function borrar() {
    if (!estado) return;
    const ok = await confirmar({
      titulo: `¿Borrar a ${estado.miembro.nombre}?`,
      mensaje: `Se borran también sus ${estado.pagos.length} pagos. ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar familia',
      peligro: true,
    });
    if (!ok) return;
    await borrarMiembro(db, miembroId);
    toast({ texto: 'Familia borrada', icono: 'trash' });
    router.back();
  }

  const m = estado?.miembro;
  const encabezado = (
    <EncabezadoApp
      titulo={m?.nombre ?? 'Familia'}
      subtitulo={m ? (m.telefono ? mostrarTelefono(m.telefono) : 'Sin celular') : undefined}
      onAtras={() => router.back()}
      acciones={m && puede('administrar') ? <BotonRedondo icono="create-outline" etiqueta="Editar familia" onPress={() => router.push(`/miembro?id=${miembroId}`)} /> : null}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      {estado === undefined ? (
        <Cargando filas={3} />
      ) : !estado || !m ? (
        <Aviso titulo="La familia ya no existe" mensaje="Puede que la hayan borrado." imagen={imagenes.vacios.busqueda} />
      ) : (
        <>
          <EstadoFamilia estado={estado} oculto={ocultarMontos} propio={false} />
          <Aparece indice={3}>
            <View className="gap-m">
              {estado.totalDebe > 0 && m.activo ? <BotonDegradado texto="Registrar pago" icono="cash-outline" onPress={() => router.push(`/pago?miembro=${miembroId}`)} /> : null}
              <Hoja relleno={espacios.m}>
                <OpcionHoja icono="logo-whatsapp" texto="Mandarle su estado por WhatsApp" detalle="Solo sus cuotas y el saldo del grupo" onPress={() => void compartir()} />
                {puede('administrar') ? (
                  <>
                    <Separador />
                    <OpcionHoja icono={m.activo ? 'person-remove' : 'person-add'} texto={m.activo ? 'Ya no participa' : 'Volver a activar'} detalle={m.activo ? 'Deja de contar en las colectas' : 'Vuelve a contar en las colectas abiertas'} onPress={() => void activar()} />
                  </>
                ) : null}
                {puede('borrar') ? (
                  <>
                    <Separador />
                    <OpcionHoja icono="trash" texto="Borrar familia" detalle="Borra sus datos y sus pagos" peligro onPress={() => void borrar()} />
                  </>
                ) : null}
              </Hoja>
            </View>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
