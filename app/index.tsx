import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { TarjetaColecta } from '../src/components/colectas/Piezas';
import { EstadoFamilia } from '../src/components/familia/EstadoFamilia';
import { FilaEvento, rutaEvento } from '../src/components/FilaEvento';
import { AccesosInicio, DatoChip } from '../src/components/inicio/Piezas';
import { Text } from '../src/components/Texto';
import { useAvisos } from '../src/components/useAvisos';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, ContadorMonto, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { leerAjuste } from '../src/db/ajustes';
import { listarCuotas, type CuotaLista } from '../src/db/cuotas';
import { listarGrupos } from '../src/db/grupos';
import { estadoFamilia, type EstadoFamilia as Estado } from '../src/db/miembros';
import { listarEventos, listarMorosos, type Evento } from '../src/db/reportes';
import { textoAvisoDiario } from '../src/lib/avisoDiario';
import { saludo } from '../src/lib/fechas';
import { hoyISO, montoCorto, redondear } from '../src/lib/format';
import { NOMBRE } from '../src/theme';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { programarAvisoDiario } from '../src/ui/notificaciones';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Datos = { organizacion: string; saldo: number; porCobrar: number; morosos: number; grupos: number; colectas: CuotaLista[]; ultimos: Evento[] };

/** Inicio: saldo de los grupos, accesos, colectas abiertas y últimos movimientos; la familia ve su estado. */
export default function Inicio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, salir, puede, nombreRol } = useSesion();
  const { confirmar } = useDialogos();
  const { ocultarMontos, avisoDiario, horaAviso } = usePreferencias();
  const { esTablet, anchoUtil } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [familia, setFamilia] = useState<Estado | null | undefined>(undefined);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [verMontos, setVerMontos] = useState<boolean | null>(null);
  const hoy = hoyISO();
  const oculto = verMontos == null ? ocultarMontos : !verMontos;
  const equipo = puede('ver_grupos');
  const miembroId = usuario?.miembro_id ?? null;

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const avisos = await cargarAvisos();
      if (avisoDiario) void programarAvisoDiario(horaAviso, textoAvisoDiario(avisos), false);
      if (!equipo) {
        setFamilia(miembroId != null ? await estadoFamilia(db, miembroId) : null);
        return;
      }
      const [organizacion, grupos, colectas, morosos, ultimos] = await Promise.all([leerAjuste(db, 'org_nombre'), listarGrupos(db), listarCuotas(db, { soloAbiertas: true }), listarMorosos(db), listarEventos(db, { filtro: 'todos', limite: 5 })]);
      setDatos({
        organizacion: organizacion ?? NOMBRE,
        saldo: redondear(grupos.reduce((s, g) => s + g.saldo, 0)),
        porCobrar: redondear(morosos.reduce((s, m) => s + m.debe, 0)),
        morosos: new Set(morosos.map((m) => m.miembro_id)).size,
        grupos: grupos.length,
        colectas,
        ultimos,
      });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, equipo, miembroId, cargarAvisos, avisoDiario, horaAviso]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;

  async function confirmarSalida() {
    if (await confirmar({ titulo: 'Cerrar sesión', mensaje: `¿Quieres salir de ${NOMBRE}? Los datos quedan guardados en el teléfono.`, icono: 'log-out-outline', textoAceptar: 'Salir' })) void salir();
  }

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${nombreRol}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={sinLeer} onPress={() => router.push('/avisos')} />
          <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={confirmarSalida} />
        </>
      }
    />
  );

  const refresco = (
    <RefreshControl
      refreshing={refrescando}
      onRefresh={async () => {
        setRefrescando(true);
        await cargar();
        setRefrescando(false);
      }}
      tintColor={pal.acento}
    />
  );

  if (!equipo) {
    return (
      <Pantalla encabezado={encabezado} solape={36} barra="inicio" refreshControl={refresco}>
        {familia === undefined ? (
          <Cargando filas={3} />
        ) : familia === null ? (
          <Aviso titulo="Tu cuenta no está enlazada" mensaje="Pídele al tesorero que enlace tu cuenta con tu familia desde Usuarios." imagen={imagenes.vacios.miembros} />
        ) : (
          <EstadoFamilia estado={familia} oculto={oculto} />
        )}
      </Pantalla>
    );
  }

  const celda = esTablet ? anchoCelda(anchoUtil, 2) : undefined;

  return (
    <Pantalla encabezado={encabezado} solape={36} barra="inicio" refreshControl={refresco}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer los datos. Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : (
        <>
          {/* Resumen principal, como el saldo de CrucePass */}
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-m">
              <View className="flex-row items-center gap-m">
                <Image source={imagenes.logo} style={{ width: 56, height: 56, borderRadius: 16 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="font-extra text-[19px] text-tinta" numberOfLines={1}>
                    {datos.organizacion}
                  </Text>
                  <Text className="text-[14px] text-gris">Saldo de tus grupos</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={oculto ? 'Mostrar montos' : 'Ocultar montos'}
                  onPress={() => setVerMontos(oculto)}
                  hitSlop={8}
                  className="h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave"
                >
                  <Ionicons name={oculto ? 'eye-off' : 'eye'} size={21} color={pal.acento} />
                </Pressable>
              </View>
              <ContadorMonto valor={datos.saldo} oculto={oculto} className="font-extra text-[42px] tracking-[-1px] text-tinta" adjustsFontSizeToFit numberOfLines={1} />
              <View className="flex-row gap-s">
                <DatoChip icono="hourglass" etiqueta="Por cobrar" valor={oculto ? '•••' : montoCorto(datos.porCobrar)} alerta={datos.porCobrar > 0} />
                <DatoChip icono="people" etiqueta="Familias que deben" valor={String(datos.morosos)} alerta={datos.morosos > 0} />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <AccesosInicio tesorero={puede('administrar')} esTablet={esTablet} />
          </Aparece>

          {datos.grupos === 0 ? (
            <Aparece indice={2}>
              <Aviso
                titulo="Todavía no tienes grupos"
                mensaje={puede('administrar') ? 'Crea tu curso, comité o junta y agrega a las familias para empezar a cobrar.' : 'El tesorero todavía no creó grupos.'}
                imagen={imagenes.vacios.grupos}
                accion={puede('administrar') ? 'Crear grupo' : undefined}
                iconoAccion="add-circle"
                onAccion={() => router.push('/nuevo')}
              />
            </Aparece>
          ) : (
            <>
              <Aparece indice={2} className="gap-m">
                <TituloSeccion titulo="Colectas abiertas" subtitulo="Las que vencen primero arriba" accion="Grupos" onAccion={() => router.push('/grupos')} />
                {datos.colectas.length === 0 ? (
                  <Aviso
                    titulo="No hay colectas abiertas"
                    mensaje="Crea una colecta con el monto por persona y la fecha límite."
                    imagen={imagenes.vacios.colectas}
                    accion={puede('administrar') ? 'Nueva colecta' : undefined}
                    iconoAccion="add-circle"
                    onAccion={() => router.push('/colecta')}
                  />
                ) : (
                  <View className="flex-row flex-wrap gap-m">
                    {datos.colectas.slice(0, esTablet ? 6 : 4).map((c, i) => (
                      <View key={c.id} style={celda ? { width: celda } : { width: '100%' }}>
                        <TarjetaColecta c={c} hoy={hoy} oculto={oculto} retraso={i * 90} onPress={() => router.push(`/colecta/${c.id}`)} />
                      </View>
                    ))}
                  </View>
                )}
              </Aparece>

              <Aparece indice={3} className="gap-m">
                <TituloSeccion titulo="Últimos movimientos" accion="Historial" onAccion={() => router.push('/historial')} />
                {datos.ultimos.length === 0 ? (
                  <Aviso titulo="Todavía no hay movimientos" mensaje="Registra el primer pago con el botón Pagar." imagen={imagenes.vacios.pagos} accion="Registrar pago" iconoAccion="cash" onAccion={() => router.push('/pago')} />
                ) : (
                  <Hoja relleno={espacios.m}>
                    {datos.ultimos.map((e, i) => (
                      <View key={e.clave}>
                        {i > 0 ? <Separador /> : null}
                        <FilaEvento evento={e} ocultarMonto={oculto} onPress={() => router.push(rutaEvento(e) as never)} />
                      </View>
                    ))}
                  </Hoja>
                )}
              </Aparece>
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}
