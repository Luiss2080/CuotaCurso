import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { sincronizarAviso } from '../src/components/colectas/sincronizar';
import { Selector } from '../src/components/Selector';
import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { estadoCuota, listarCuotas, registrarPago, type CuotaLista } from '../src/db/cuotas';
import { METODOS, validarPago, type FilaEstado, type Metodo } from '../src/lib/cuotas';
import { formatearMonto, hoyISO, leerMonto, montoCorto, montoParaCampo, redondear } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Registrar un pago: completo o en partes, sin pasar lo que falta (RP-01). */
export default function Pago() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast, avisar } = useDialogos();
  const params = useLocalSearchParams<{ cuota?: string; miembro?: string }>();
  const hoy = hoyISO();
  const [cuotas, setCuotas] = useState<CuotaLista[] | null>(null);
  const [cuotaId, setCuotaId] = useState<number | null>(params.cuota ? Number(params.cuota) : null);
  const [familias, setFamilias] = useState<FilaEstado[]>([]);
  const [miembroId, setMiembroId] = useState<number | null>(params.miembro ? Number(params.miembro) : null);
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState<Metodo>('efectivo');
  const [fecha, setFecha] = useState<string | null>(hoy);
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Partial<Record<'cuota' | 'familia' | 'monto' | 'fecha', string>>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void (async () => {
      const abiertas = (await listarCuotas(db, { soloAbiertas: true })).filter((c) => c.pendiente > 0);
      setCuotas(abiertas);
      if (!params.cuota && params.miembro) {
        // Desde la ficha de una familia: la primera colecta de su grupo en la que debe.
        const fila = await db.getFirstAsync<{ grupo_id: number }>('SELECT grupo_id FROM miembros WHERE id = ?', Number(params.miembro));
        const propia = abiertas.find((c) => c.grupo_id === fila?.grupo_id);
        if (propia) setCuotaId(propia.id);
      } else if (!params.cuota && abiertas.length === 1) setCuotaId(abiertas[0].id);
    })();
  }, [db, params.cuota, params.miembro]);

  const cuota = cuotas?.find((c) => c.id === cuotaId) ?? null;

  useEffect(() => {
    if (!cuota) return;
    void estadoCuota(db, cuota).then((r) => {
      setFamilias(r.filas);
      setMiembroId((actual) => {
        const sigue = r.filas.find((f) => f.miembro_id === actual && f.debe > 0);
        setMonto(sigue ? montoParaCampo(sigue.debe) : '');
        return sigue ? sigue.miembro_id : null;
      });
    });
  }, [db, cuota]);

  const familia = (cuota ? familias : []).find((f) => f.miembro_id === miembroId) ?? null;
  function elegirFamilia(id: number) {
    setMiembroId(id);
    const f = familias.find((x) => x.miembro_id === id);
    if (f) setMonto(montoParaCampo(f.debe));
  }

  const valor = leerMonto(monto);
  const errorRegla = useMemo(() => (familia && cuota && monto.trim() && Number.isFinite(valor) ? validarPago(cuota.monto, familia.pagado, valor) : null), [familia, cuota, monto, valor]);

  async function guardar() {
    const e: typeof errores = {};
    if (!cuota) e.cuota = 'Elige la colecta';
    if (!familia) e.familia = 'Elige la familia que paga';
    if (!monto.trim()) e.monto = 'Completa este campo';
    else if (!Number.isFinite(valor)) e.monto = 'Escribe un número, por ejemplo 25,50';
    else if (errorRegla) e.monto = errorRegla;
    if (!fecha) e.fecha = 'Elige la fecha';
    setErrores(e);
    if (Object.keys(e).length || !cuota || !familia || !fecha) return;
    setGuardando(true);
    try {
      const id = await registrarPago(db, { cuota_id: cuota.id, miembro_id: familia.miembro_id, monto: redondear(valor), fecha, metodo, nota, registrado_por: usuario?.nombre ?? null });
      await sincronizarAviso(db, cuota.id).catch(() => undefined);
      toast({ texto: `Pago de ${formatearMonto(valor)} guardado`, icono: 'checkmark-circle' });
      router.replace(`/recibo/${id}`);
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : '';
      if (mensaje) setErrores({ monto: mensaje });
      else void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const deben = (cuota ? familias : []).filter((f) => f.debe > 0);

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo="Registrar pago" subtitulo="Completo o en partes" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
        {!cuotas ? (
          <Cargando filas={3} />
        ) : cuotas.length === 0 ? (
          <Aviso titulo="No hay nada por cobrar" mensaje="Todas las colectas abiertas están completas. Crea una colecta nueva para cobrar." imagen={imagenes.vacios.morosos} accion="Volver" onAccion={() => router.back()} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="¿Quién paga?" subtitulo="Solo aparecen las familias que deben" />
                <Selector
                  etiqueta="Colecta"
                  icono="cash"
                  vacio="Elegir colecta"
                  items={cuotas.map((c) => ({ id: c.id, texto: c.concepto, detalle: `${c.grupo} · faltan ${montoCorto(c.pendiente)}` }))}
                  valor={cuotaId}
                  onCambiar={setCuotaId}
                  error={errores.cuota}
                />
                <Selector
                  etiqueta="Familia"
                  icono="person"
                  vacio={cuota ? (deben.length ? 'Elegir familia' : 'Todas pagaron') : 'Primero elige la colecta'}
                  items={deben.map((f) => ({ id: f.miembro_id, texto: f.nombre, detalle: `${f.alumno ? `${f.alumno} · ` : ''}debe ${montoCorto(f.debe)}`, inicio: <Avatar nombre={f.nombre} tamano={36} /> }))}
                  valor={miembroId}
                  onCambiar={elegirFamilia}
                  error={errores.familia}
                />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Monto" subtitulo={familia && cuota ? `Pagó ${formatearMonto(familia.pagado)} de ${formatearMonto(cuota.monto)}` : 'Se admiten pagos parciales sin superar el monto'} />
                {familia ? (
                  <Chips<'todo' | 'mitad'>
                    etiqueta="Monto rápido"
                    valor={valor === familia.debe ? 'todo' : valor === redondear(familia.debe / 2) ? 'mitad' : null}
                    onCambiar={(v) => setMonto(montoParaCampo(v === 'todo' ? familia.debe : redondear(familia.debe / 2)))}
                    opciones={[
                      { valor: 'todo', texto: `Todo (${montoCorto(familia.debe)})`, icono: 'checkmark-done-outline' },
                      { valor: 'mitad', texto: `La mitad (${montoCorto(redondear(familia.debe / 2))})`, icono: 'pie-chart-outline' },
                    ]}
                  />
                ) : null}
                <Campo etiqueta="Monto recibido" icono="cash" placeholder="Ej.: 50" value={monto} onChangeText={setMonto} error={errores.monto ?? errorRegla} keyboardType="decimal-pad" sufijo="Bs" />
                <View className="gap-s">
                  <Text className="font-extra text-[14px] text-tinta">Forma de pago</Text>
                  <Chips<Metodo> etiqueta="Forma de pago" valor={metodo} onCambiar={setMetodo} opciones={METODOS.map((x) => ({ valor: x.valor, texto: x.texto, icono: x.icono }))} />
                </View>
                <SelectorFecha etiqueta="Fecha del pago" valor={fecha} onCambiar={setFecha} maximo={hoy} minimo="2000-01-01" />
                {errores.fecha ? <Text className="text-[13px] font-negrita text-peligro">{errores.fecha}</Text> : null}
                <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: pagó la abuela" value={nota} onChangeText={setNota} />
                <BotonDegradado texto="Guardar pago" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
