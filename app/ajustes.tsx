import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import {
  Aparece,
  Avatar,
  BotonDegradado,
  Campo,
  EncabezadoApp,
  Hoja,
  HojaApp,
  Insignia,
  OpcionHoja,
  Pantalla,
  Pulsa,
  Separador,
  SelectorAvatar,
  TituloSeccion,
  useDialogos,
} from '../src/components/ui';
import { guardarAjuste, leerAjuste } from '../src/db/ajustes';
import { CLAVE_MIN } from '../src/lib/roles';
import { validarNombre } from '../src/lib/validacion';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';

/** Cuenta: perfil con avatar, seguridad, preferencias, datos de la rendición, administración, ayuda y legales. */
export default function Ajustes() {
  const db = useSQLiteContext();
  const { usuario, nombreRol, salir, cambiarClave, actualizarPerfil, puede } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();

  const [flota, setFlota] = useState('');
  const [errorFlota, setErrorFlota] = useState<string | null>(null);
  const [ciudad, setCiudad] = useState('');
  const [errorCiudad, setErrorCiudad] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const [hojaClave, setHojaClave] = useState(false);
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetir, setRepetir] = useState('');
  const [erroresClave, setErroresClave] = useState<{ actual?: string; nueva?: string; repetir?: string }>({});
  const [guardandoClave, setGuardandoClave] = useState(false);

  const [hojaPerfil, setHojaPerfil] = useState(false);
  const [nombre, setNombre] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [errorNombre, setErrorNombre] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        setFlota((await leerAjuste(db, 'org_nombre')) ?? '');
        setCiudad((await leerAjuste(db, 'org_ciudad')) ?? '');
      })();
    }, [db]),
  );

  function abrirPerfil() {
    setNombre(usuario?.nombre ?? '');
    setAvatar(usuario?.avatar ?? null);
    setErrorNombre(null);
    setHojaPerfil(true);
  }

  async function guardarPerfil() {
    const anterior = { nombre: usuario?.nombre ?? '', avatar: usuario?.avatar ?? null };
    const r = await actualizarPerfil(nombre, avatar);
    if (!r.ok) return setErrorNombre(r.error);
    setHojaPerfil(false);
    toast({ texto: 'Perfil actualizado', icono: 'person-circle', accion: { texto: 'Deshacer', onPress: () => void actualizarPerfil(anterior.nombre, anterior.avatar) } });
  }

  async function guardarFlota() {
    const eT = validarNombre(flota, { minimo: 3, maximo: 60 });
    const eD = ciudad.length > 60 ? 'Usa como máximo 60 caracteres' : null;
    setErrorFlota(eT);
    setErrorCiudad(eD);
    if (eT || eD) return;
    setGuardando(true);
    try {
      await guardarAjuste(db, 'org_nombre', flota.trim());
      await guardarAjuste(db, 'org_ciudad', ciudad.trim());
      toast({ texto: 'Datos de la rendición guardados', icono: 'document-text' });
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function guardarClave() {
    const e: typeof erroresClave = {};
    if (!actual) e.actual = 'Completa este campo';
    if (nueva.length < CLAVE_MIN) e.nueva = `Usa al menos ${CLAVE_MIN} caracteres`;
    if (repetir !== nueva) e.repetir = 'Las contraseñas no coinciden';
    setErroresClave(e);
    if (Object.keys(e).length) return;
    setGuardandoClave(true);
    const r = await cambiarClave(actual, nueva);
    setGuardandoClave(false);
    if (!r.ok) {
      setErroresClave({ [r.campo === 'nueva' ? 'nueva' : 'actual']: r.error });
      return;
    }
    setHojaClave(false);
    setActual('');
    setNueva('');
    setRepetir('');
    void avisar({ titulo: 'Contraseña cambiada', mensaje: 'La próxima vez entra con la contraseña nueva.', tipo: 'exito' });
  }

  async function cerrarSesion() {
    const ok = await confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Tus datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await salir();
  }

  const encabezado = <EncabezadoApp titulo="Cuenta" subtitulo="Tu perfil, la tesorería y la app" />;

  return (
    <Pantalla encabezado={encabezado} barra="ajustes">
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-l">
            <Pulsa onPress={abrirPerfil} accessibilityLabel="Cambiar avatar" className="rounded-pildora">
              <Avatar nombre={usuario?.nombre ?? '?'} clave={usuario?.avatar} tamano={68} />
              <View className="absolute -bottom-[2px] -right-[2px] h-6 w-6 items-center justify-center rounded-pildora border-2 border-superficie bg-marca-secundario">
                <Ionicons name="camera" size={12} color="#FFFFFF" />
              </View>
            </Pulsa>
            <View className="flex-1 gap-xs">
              <Text className="font-extra text-[19px] text-tinta">{usuario?.nombre}</Text>
              <Text className="text-[13.5px] text-gris">@{usuario?.usuario}</Text>
              <Insignia texto={nombreRol} tono="marca" icono={usuario?.rol === 'familia' ? 'home' : usuario?.rol === 'colaborador' ? 'clipboard' : 'wallet'} />
            </View>
          </View>
          <Separador />
          <OpcionHoja icono="create" texto="Editar perfil" detalle="Nombre visible y avatar" onPress={abrirPerfil} />
        </Hoja>
      </Aparece>

      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece indice={1} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.m}>
            <View className="px-s pt-s">
              <TituloSeccion titulo="Seguridad y preferencias" />
            </View>
            <OpcionHoja icono="key" texto="Cambiar contraseña" detalle={`Mínimo ${CLAVE_MIN} caracteres`} onPress={() => setHojaClave(true)} />
            <Separador />
            <OpcionHoja icono="options" texto="Preferencias" detalle="Tema, tamaño de letra, avisos y montos ocultos" onPress={() => router.push('/preferencias')} />
            <Separador />
            <OpcionHoja icono="notifications" texto="Avisos" detalle="Colectas por vencer, morosos y comprobantes" onPress={() => router.push('/avisos')} />
          </Hoja>
        </Aparece>

        <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.m}>
            <View className="px-s pt-s">
              <TituloSeccion titulo="Ayuda" />
            </View>
            <OpcionHoja icono="help-buoy" texto="Ayuda y preguntas frecuentes" detalle="Cómo llevar las cuotas del curso" onPress={() => router.push('/ayuda')} />
            <Separador />
            <OpcionHoja icono="chatbox-ellipses" texto="Reclamos y sugerencias" detalle="Anota un problema y sigue su estado" onPress={() => router.push('/reclamos')} />
            <Separador />
            <OpcionHoja icono="document-text" texto="Términos, privacidad y versión" detalle={`CuotaCurso ${Constants.expoConfig?.version ?? ''}`} onPress={() => router.push('/acerca')} />
          </Hoja>
        </Aparece>
      </View>

      {puede('configurar') ? (
        <Aparece indice={3}>
          <Hoja relleno={espacios.xl} className="gap-l">
            <TituloSeccion titulo="Datos de la rendición" subtitulo="Aparecen en el encabezado del PDF y de los recibos" />
            <View className={esTablet ? 'flex-row gap-l' : 'gap-l'}>
              <View className={esTablet ? 'flex-1' : undefined}>
                <Campo etiqueta="Tesorería o institución" icono="school" placeholder="Ej.: Tesorería de padres 5.º B" value={flota} onChangeText={setFlota} error={errorFlota} />
              </View>
              <View className={esTablet ? 'flex-1' : undefined}>
                <Campo etiqueta="Ciudad (opcional)" icono="location" placeholder="Ej.: Cochabamba" value={ciudad} onChangeText={setCiudad} error={errorCiudad} />
              </View>
            </View>
            <BotonDegradado texto="Guardar" icono="checkmark" onPress={guardarFlota} cargando={guardando} />
          </Hoja>
        </Aparece>
      ) : null}

      <Aparece indice={4}>
        <Hoja relleno={espacios.m}>
          <View className="px-s pt-s">
            <TituloSeccion titulo={puede('configurar') ? 'Administración' : usuario?.rol === 'familia' ? 'Cuenta de familia' : 'Cuenta de colaborador'} />
            {!puede('configurar') ? (
              <Text className="mt-xs text-[13.5px] leading-[19px] text-gris">
                {usuario?.rol === 'familia'
                  ? 'Ves lo que pagaste, lo que debes y el saldo del grupo. Nunca se muestran las deudas de otras familias.'
                  : 'Registras pagos y gastos y ves morosos y la rendición. Crear grupos, los usuarios y el respaldo los maneja el tesorero.'}
              </Text>
            ) : null}
          </View>
          {puede('ver_grupos') ? (
            <>
              <OpcionHoja icono="document-text" texto="Rendición de cuentas" detalle="Ingresos, gastos, saldo y deudores en PDF" onPress={() => router.push('/informe')} />
              <Separador />
              <OpcionHoja icono="stats-chart" texto="Estadísticas" detalle="Recaudación y gastos por mes" onPress={() => router.push('/estadisticas')} />
              <Separador />
              <OpcionHoja icono="time" texto="Historial" detalle="Todos los pagos y gastos" onPress={() => router.push('/historial')} />
              <Separador />
              <OpcionHoja icono="receipt" texto="Gastos" detalle="Con y sin comprobante" onPress={() => router.push('/gastos')} />
              <Separador />
              <OpcionHoja icono="alarm" texto="Recordatorios" detalle="Días de aviso antes del vencimiento" onPress={() => router.push('/recordatorios')} />
            </>
          ) : null}
          {puede('usuarios') ? (
            <>
              <Separador />
              <OpcionHoja icono="person-add" texto="Usuarios" detalle="Cuentas del colaborador y de las familias" onPress={() => router.push('/usuarios')} />
              <Separador />
              <OpcionHoja icono="cloud-download" texto="Respaldo de datos" detalle="Guardar o restaurar un archivo" onPress={() => router.push('/respaldo')} />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={5}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="log-out" texto="Cerrar sesión" detalle="En este teléfono" peligro onPress={cerrarSesion} />
        </Hoja>
      </Aparece>

      <HojaApp visible={hojaClave} titulo="Cambiar contraseña" subtitulo={`Mínimo ${CLAVE_MIN} caracteres`} onCerrar={() => setHojaClave(false)}>
        <View className="gap-l pt-m">
          <Campo etiqueta="Contraseña actual" icono="lock-closed" placeholder="Tu contraseña" value={actual} onChangeText={setActual} error={erroresClave.actual} secreto />
          <Campo etiqueta="Contraseña nueva" icono="key" placeholder="Nueva contraseña" value={nueva} onChangeText={setNueva} error={erroresClave.nueva} secreto />
          <Campo etiqueta="Repite la contraseña nueva" icono="key" placeholder="Repetir" value={repetir} onChangeText={setRepetir} error={erroresClave.repetir} secreto />
          <BotonDegradado texto="Cambiar contraseña" icono="checkmark" onPress={guardarClave} cargando={guardandoClave} />
        </View>
      </HojaApp>

      <HojaApp visible={hojaPerfil} titulo="Editar perfil" subtitulo="Elige un color y un ícono para tu avatar" onCerrar={() => setHojaPerfil(false)}>
        <View className="gap-l pt-m">
          <View className="items-center">
            <Avatar nombre={nombre || usuario?.nombre || '?'} clave={avatar} tamano={84} />
          </View>
          <Campo etiqueta="Nombre visible" icono="person" placeholder="Tu nombre" value={nombre} onChangeText={setNombre} error={errorNombre} />
          <SelectorAvatar clave={avatar} onCambiar={setAvatar} />
          <BotonDegradado texto="Guardar perfil" icono="checkmark" onPress={() => void guardarPerfil()} />
        </View>
      </HojaApp>
    </Pantalla>
  );
}
