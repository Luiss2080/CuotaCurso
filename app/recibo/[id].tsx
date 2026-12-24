import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { sincronizarAviso } from '../../src/components/colectas/sincronizar';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { leerAjuste } from '../../src/db/ajustes';
import { borrarPago, obtenerPago, type PagoDetalle } from '../../src/db/cuotas';
import { compartirPdf } from '../../src/lib/archivos';
import { nombreMetodo } from '../../src/lib/cuotas';
import { htmlRecibo, textoRecibo, type DatosRecibo } from '../../src/lib/documentos';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { espacios } from '../../src/ui/tokens';
import { mandarWhatsApp } from '../../src/ui/whatsapp';

/** Recibo de un pago: compartir por WhatsApp o en PDF, y anularlo (solo el tesorero). */
export default function Recibo() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario, puede } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const [p, setP] = useState<PagoDetalle | null | undefined>(undefined);
  const [organizacion, setOrganizacion] = useState('');

  useFocusEffect(
    useCallback(() => {
      void (async () => {
        const pago = await obtenerPago(db, Number(id));
        // Una familia solo abre sus propios recibos (RP-03).
        setP(pago && (usuario?.rol !== 'familia' || pago.miembro_id === usuario.miembro_id) ? pago : null);
        setOrganizacion((await leerAjuste(db, 'org_nombre')) ?? '');
      })();
    }, [db, id, usuario]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const encabezado = <EncabezadoApp titulo="Recibo de pago" subtitulo={p ? `N.° ${p.id} · ${fechaCorta(p.fecha)}` : undefined} onAtras={volver} />;
  if (p === undefined) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;
  if (!p) return <Pantalla encabezado={encabezado}><Aviso titulo="No encontramos el recibo" mensaje="Puede que el pago se haya anulado." imagen={imagenes.vacios.busqueda} /></Pantalla>;

  const datos: DatosRecibo = { numero: p.id, organizacion, grupo: p.grupo, familia: p.familia, alumno: p.alumno, concepto: p.concepto, monto: p.monto, fecha: p.fecha, metodo: p.metodo, pagadoTotal: p.pagado_total, montoCuota: p.monto_cuota, registradoPor: p.registrado_por };
  const falta = Math.max(0, p.monto_cuota - p.pagado_total);

  async function whatsapp() {
    const motivo = await mandarWhatsApp({ nombre: p!.familia, telefono: p!.telefono }, textoRecibo(datos));
    if (motivo) void avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: motivo, tipo: 'aviso' });
  }

  async function pdf() {
    try {
      await compartirPdf(htmlRecibo(datos, hoyISO()), `Recibo ${p!.id}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo generar el PDF', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  async function anular() {
    const ok = await confirmar({ titulo: '¿Anular este pago?', mensaje: `Se borra el pago de ${formatearMonto(p!.monto)} de ${p!.familia} y vuelve a deberlo. ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.`, icono: 'trash-outline', textoAceptar: 'Anular pago', peligro: true });
    if (!ok) return;
    await borrarPago(db, p!.id);
    await sincronizarAviso(db, p!.cuota_id).catch(() => undefined);
    toast({ texto: 'Pago anulado', icono: 'trash' });
    volver();
  }

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="items-center gap-s">
            <View className="h-[64px] w-[64px] items-center justify-center rounded-pildora bg-exito-suave">
              <Ionicons name="checkmark-circle" size={38} color={pal.exito} />
            </View>
            <Text className="text-[13.5px] text-gris">Monto recibido</Text>
            <Text className="font-extra text-[38px] tracking-[-1px] text-tinta">{formatearMonto(p.monto)}</Text>
            <Text className={`font-negrita text-[13.5px] ${falta > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-exito dark:text-exito-claro'}`}>{falta > 0 ? `Falta ${formatearMonto(falta)} de esta cuota` : 'Cuota completa'}</Text>
          </View>
          <View>
            <FilaDato etiqueta="Familia" valor={`${p.familia}${p.alumno ? ` (${p.alumno})` : ''}`} />
            <FilaDato etiqueta="Grupo" valor={p.grupo} />
            <FilaDato etiqueta="Colecta" valor={p.concepto} />
            <FilaDato etiqueta="Forma de pago" valor={nombreMetodo(p.metodo)} />
            <FilaDato etiqueta="Fecha" valor={fechaCorta(p.fecha)} />
            <FilaDato etiqueta="Pagado hasta ahora" valor={`${formatearMonto(p.pagado_total)} de ${formatearMonto(p.monto_cuota)}`} />
            {p.nota ? <FilaDato etiqueta="Nota" valor={p.nota} /> : null}
            <FilaDato etiqueta="Registró" valor={p.registrado_por ?? 'Tesorero'} separador={false} />
          </View>
          <Image source={imagenes.ilustraciones.rendicion} style={{ width: '100%', height: 110 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        </Hoja>
      </Aparece>
      <Aparece indice={1} className="gap-m">
        {usuario?.rol !== 'familia' ? <BotonDegradado texto="Mandar por WhatsApp" icono="logo-whatsapp" onPress={() => void whatsapp()} /> : null}
        <BotonDegradado texto="Compartir PDF" icono="document-text-outline" variante="contorno" onPress={() => void pdf()} />
        {puede('borrar') ? <BotonDegradado texto="Anular pago" icono="trash-outline" variante="peligro" onPress={() => void anular()} /> : null}
      </Aparece>
    </Pantalla>
  );
}
