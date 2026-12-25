import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { ResumenRendicion } from '../src/components/informe/ResumenRendicion';
import { Selector } from '../src/components/Selector';
import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, useDialogos } from '../src/components/ui';
import { leerAjuste } from '../src/db/ajustes';
import { opcionesGrupos } from '../src/db/grupos';
import { datosRendicion, type DatosRendicion } from '../src/db/reportes';
import { compartirPdf, compartirTexto } from '../src/lib/archivos';
import { csv, htmlRendicion } from '../src/lib/documentos';
import { inicioMes, sumarDias, sumarMeses } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { tieneRespaldo, validarPeriodo } from '../src/lib/rendicion';
import { nombreCategoria } from '../src/ui/categorias';
import { imagenes } from '../src/ui/imagenes';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';

type Periodo = 'mes' | 'anterior' | 'anio' | 'otro';

function rangoDe(p: Periodo, hoy: string): [string, string] {
  if (p === 'mes') return [inicioMes(hoy), hoy];
  if (p === 'anterior') {
    const ini = sumarMeses(inicioMes(hoy), -1);
    return [ini, sumarDias(inicioMes(hoy), -1)];
  }
  return [`${hoy.slice(0, 4)}-01-01`, hoy];
}

/** Rendición de cuentas (HU-04): ingresos, gastos, saldo y deudores del período, en PDF o CSV. */
export default function Informe() {
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ grupo?: string }>();
  const { avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const hoy = hoyISO();
  const [grupos, setGrupos] = useState<{ id: number; nombre: string }[]>([]);
  const [grupoId, setGrupoId] = useState<number | null>(params.grupo ? Number(params.grupo) : null);
  const [periodo, setPeriodo] = useState<Periodo>('anio');
  const [desde, setDesde] = useState<string | null>(rangoDe('anio', hoy)[0]);
  const [hasta, setHasta] = useState<string | null>(hoy);
  const [datos, setDatos] = useState<DatosRendicion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generando, setGenerando] = useState(false);

  const cargar = useCallback(async () => {
    const e = desde && hasta ? validarPeriodo(desde, hasta) : 'Elige las dos fechas del período';
    setError(e);
    setDatos(e || !desde || !hasta ? null : await datosRendicion(db, grupoId, desde, hasta));
  }, [db, grupoId, desde, hasta]);

  useFocusEffect(
    useCallback(() => {
      void opcionesGrupos(db).then(setGrupos);
    }, [db, setGrupos]),
  );
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  function elegirPeriodo(p: Periodo) {
    setPeriodo(p);
    if (p !== 'otro') {
      const [a, b] = rangoDe(p, hoy);
      setDesde(a);
      setHasta(b);
    }
  }

  const nombreGrupo = grupoId ? (grupos.find((g) => g.id === grupoId)?.nombre ?? 'Grupo') : 'Todos los grupos';

  async function pdf() {
    if (!datos || !desde || !hasta) return;
    setGenerando(true);
    try {
      const organizacion = (await leerAjuste(db, 'org_nombre')) ?? '';
      const html = htmlRendicion(
        { organizacion, grupo: nombreGrupo, desde, hasta, rendicion: datos, pagos: datos.pagos, gastos: datos.listaGastos, deudores: datos.deudores.map((d) => ({ nombre: d.nombre, concepto: d.concepto, debe: d.debe })), nombreCategoria },
        hoy,
      );
      await compartirPdf(html, `Rendición ${nombreGrupo}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo generar el PDF', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGenerando(false);
    }
  }

  async function exportarCsv() {
    if (!datos) return;
    const filas: (string | number)[][] = [
      ...datos.pagos.map((p) => [p.fecha, 'Ingreso', `${p.concepto} — ${p.familia}`, '', p.monto, '']),
      ...datos.listaGastos.map((g) => [g.fecha, 'Gasto', g.concepto, nombreCategoria(g.categoria), -g.monto, tieneRespaldo(g) ? 'Con foto' : 'Sin respaldo']),
    ].sort((a, b) => String(a[0]).localeCompare(String(b[0])));
    try {
      await compartirTexto(`rendicion-${desde}-${hasta}.csv`, csv(['Fecha', 'Tipo', 'Detalle', 'Categoría', 'Monto (Bs)', 'Respaldo'], filas), 'text/csv');
    } catch (e) {
      void avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Rendición de cuentas" subtitulo="Ingresos, gastos y saldo del período" onAtras={() => router.back()} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} className="gap-l">
          {grupos.length > 1 ? <Selector etiqueta="Grupo" icono="school" vacio="Todos los grupos" items={[{ id: 0, texto: 'Todos los grupos' }, ...grupos.map((g) => ({ id: g.id, texto: g.nombre }))]} valor={grupoId ?? 0} onCambiar={(v) => setGrupoId(v || null)} /> : null}
          <Chips<Periodo>
            etiqueta="Período"
            valor={periodo}
            onCambiar={elegirPeriodo}
            opciones={[
              { valor: 'mes', texto: 'Este mes' },
              { valor: 'anterior', texto: 'Mes pasado' },
              { valor: 'anio', texto: 'Este año' },
              { valor: 'otro', texto: 'Elegir fechas', icono: 'calendar-outline' },
            ]}
          />
          {periodo === 'otro' ? (
            <View className={fila}>
              <View className={celda}>
                <SelectorFecha etiqueta="Desde" valor={desde} onCambiar={setDesde} maximo={hoy} minimo="2000-01-01" />
              </View>
              <View className={celda}>
                <SelectorFecha etiqueta="Hasta" valor={hasta} onCambiar={setHasta} maximo={hoy} minimo="2000-01-01" />
              </View>
            </View>
          ) : null}
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso titulo="Revisa las fechas" mensaje={error} imagen={imagenes.vacios.reporte} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : datos.ingresos === 0 && datos.gastos === 0 && datos.saldoInicial === 0 ? (
        <Aviso titulo="No hay movimientos en este período" mensaje="Cambia el período o registra pagos y gastos." imagen={imagenes.vacios.reporte} />
      ) : (
        <>
          <ResumenRendicion datos={datos} />
          <Aparece indice={4} className="gap-m">
            <BotonDegradado texto="Compartir PDF" icono="document-text-outline" onPress={() => void pdf()} cargando={generando} />
            <BotonDegradado texto="Exportar CSV" icono="download-outline" variante="contorno" onPress={() => void exportarCsv()} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
