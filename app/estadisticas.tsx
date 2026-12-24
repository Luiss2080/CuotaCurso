import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BarraRanking, BarrasDobles, Cargando, Chips, ContadorMonto, Dona, EncabezadoApp, Hoja, IconoMarca, Leyenda, Pantalla, Pulsa, TituloSeccion } from '../src/components/ui';
import { listarCuotas } from '../src/db/cuotas';
import { gastosPorCategoria, listarMorosos, porMes } from '../src/db/reportes';
import { inicioMes, mesCorto, nombreMes, sumarMeses } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto, redondear } from '../src/lib/format';
import { colores } from '../src/theme';
import { nombreCategoria } from '../src/ui/categorias';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

/** Colores de las porciones de la dona (rosa, ciruela y tonos de estado). */
const TONOS = [colores.primario, colores.secundario, colores.deuda, colores.oscuro, colores.exito, colores.aviso, '#64748b', '#94a3b8'];

type Mes = { mes: string; ingresos: number; gastos: number };
type Deudor = { id: number; nombre: string; grupo: string; debe: number };
type Datos = { meses: Mes[]; categorias: { categoria: string; total: number }[]; deudores: Deudor[]; esperado: number; recaudado: number };

/** Estadísticas con gráficos: recaudación y gastos por mes, gastos por categoría, cobranza y familias que más deben. */
export default function Estadisticas() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet, anchoUtil } = useDiseno();
  const [rango, setRango] = useState<3 | 6 | 12>(6);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const desde = sumarMeses(inicioMes(hoyISO()), -(rango - 1));
    const [filas, categorias, morosos, cuotas] = await Promise.all([porMes(db, desde), gastosPorCategoria(db, desde), listarMorosos(db), listarCuotas(db, { soloAbiertas: true })]);
    const meses = Array.from({ length: rango }, (_, i) => {
      const mes = sumarMeses(desde, i);
      const f = filas.find((x) => x.mes === mes.slice(0, 7));
      return { mes, ingresos: f?.ingresos ?? 0, gastos: f?.gastos ?? 0 };
    });
    const porFamilia = new Map<number, Deudor>();
    for (const m of morosos) {
      const d = porFamilia.get(m.miembro_id) ?? { id: m.miembro_id, nombre: m.nombre, grupo: m.grupo, debe: 0 };
      d.debe = redondear(d.debe + m.debe);
      porFamilia.set(m.miembro_id, d);
    }
    setDatos({
      meses,
      categorias,
      deudores: [...porFamilia.values()].sort((x, y) => y.debe - x.debe).slice(0, 5),
      esperado: cuotas.reduce((t, c) => t + c.monto * c.familias, 0),
      recaudado: cuotas.reduce((t, c) => t + c.recaudado, 0),
    });
  }, [db, rango]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const ingresos = datos?.meses.reduce((s, m) => s + m.ingresos, 0) ?? 0;
  const gastos = datos?.meses.reduce((s, m) => s + m.gastos, 0) ?? 0;
  const cobranza = datos && datos.esperado > 0 ? Math.round((datos.recaudado / datos.esperado) * 100) : null;
  const totalCat = datos?.categorias.reduce((s, c) => s + c.total, 0) ?? 0;
  const mitad = esTablet ? anchoCelda(anchoUtil, 2) : undefined;
  const resumen = [
    { icono: 'cash' as const, etiqueta: `Recaudado en ${rango} meses`, valor: ingresos },
    { icono: 'receipt' as const, etiqueta: 'Gastos', valor: gastos, oscuro: true },
    { icono: 'wallet' as const, etiqueta: 'Diferencia del período', valor: ingresos - gastos },
    { icono: 'speedometer' as const, etiqueta: 'Cobranza de colectas abiertas', texto: cobranza == null ? 'Sin colectas' : `${cobranza} %`, oscuro: true },
  ];

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Estadísticas" subtitulo="Cómo van las cuotas y los gastos" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja relleno={12}>
          <Chips<3 | 6 | 12>
            etiqueta="Período"
            valor={rango}
            onCambiar={setRango}
            opciones={[
              { valor: 3, texto: '3 meses' },
              { valor: 6, texto: '6 meses' },
              { valor: 12, texto: '12 meses' },
            ]}
          />
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={4} />
      ) : ingresos === 0 && gastos === 0 ? (
        <Aviso titulo="Todavía no hay datos" mensaje="Cuando registres pagos y gastos, aquí ves mes a mes cuánto se recaudó y en qué se gastó." imagen={imagenes.vacios.reporte} accion="Registrar pago" iconoAccion="cash" onAccion={() => router.push('/pago')} />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-m">
            {resumen.map((r, i) => (
              <Aparece key={r.etiqueta} indice={i} style={{ width: anchoCelda(anchoUtil, esTablet ? 4 : 2, 12) }}>
                <Hoja className="gap-s" relleno={14}>
                  <IconoMarca icono={r.icono} tamano={40} variante={r.oscuro ? 'oscuro' : 'marca'} />
                  {r.valor != null ? <ContadorMonto valor={r.valor} className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit /> : <Text className="font-extra text-[18px] text-tinta">{r.texto}</Text>}
                  <Text className="text-[12.5px] text-gris" numberOfLines={2}>
                    {r.etiqueta}
                  </Text>
                </Hoja>
              </Aparece>
            ))}
          </View>

          <Aparece indice={2}>
            <Hoja className="gap-m">
              <TituloSeccion titulo="Recaudación y gastos por mes" subtitulo={`De ${nombreMes(datos.meses[0].mes)} a hoy`} />
              <BarrasDobles
                datos={datos.meses.map((m) => ({ etiqueta: mesCorto(m.mes), a: m.gastos, b: m.ingresos, resaltada: m.mes.slice(0, 7) === hoy.slice(0, 7) }))}
                describir={(d) => `${d.etiqueta}: recaudado ${formatearMonto(d.b)}, gastos ${formatearMonto(d.a)}`}
                alto={esTablet ? 200 : 150}
              />
              <View className="flex-row justify-center gap-l">
                <Leyenda color={pal.deuda} texto={`Gastos ${montoCorto(gastos)}`} />
                <Leyenda color={colores.primario} texto={`Recaudado ${montoCorto(ingresos)}`} />
              </View>
            </Hoja>
          </Aparece>

          <View className={esTablet ? 'flex-row gap-l' : 'gap-l'}>
            <Aparece indice={3} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m" curva>
                <TituloSeccion titulo="Gastos por categoría" subtitulo="De todos los grupos" />
                {datos.categorias.length === 0 ? (
                  <Text className="text-[14px] text-gris">Sin gastos en el período.</Text>
                ) : (
                  <>
                    <View className="items-center">
                      <Dona centro={montoCorto(totalCat)} subtitulo="en gastos" porciones={datos.categorias.map((c, i) => ({ clave: c.categoria, texto: nombreCategoria(c.categoria), valor: c.total, color: TONOS[i % TONOS.length] }))} />
                    </View>
                    <View className="gap-s">
                      {datos.categorias.map((c, i) => (
                        <View key={c.categoria} className="flex-row items-center justify-between">
                          <Leyenda color={TONOS[i % TONOS.length]} texto={nombreCategoria(c.categoria)} />
                          <Text className="font-extra text-[14px] text-tinta">{formatearMonto(c.total)}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}
              </Hoja>
            </Aparece>

            <Aparece indice={4} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Familias que más deben" subtitulo="Las 5 deudas más altas" accion="Morosos" onAccion={() => router.push('/morosos')} />
                {datos.deudores.length === 0 ? (
                  <Text className="text-[14px] text-gris">Todas las familias están al día.</Text>
                ) : (
                  datos.deudores.map((c, i) => (
                    <Pulsa key={c.id} onPress={() => router.push(`/miembro/${c.id}`)} accessibilityLabel={`${c.nombre}, debe ${formatearMonto(c.debe)}`} className="gap-[6px]">
                      <View className="flex-row items-center gap-m">
                        <Avatar nombre={c.nombre} tamano={36} />
                        <Text className="flex-1 font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                          {c.nombre}
                        </Text>
                        <Text className="font-extra text-[14.5px] text-deuda dark:text-deuda-claro">{formatearMonto(c.debe)}</Text>
                      </View>
                      <BarraRanking fraccion={c.debe / datos.deudores[0].debe} retraso={i * 80} color={pal.deuda} />
                    </Pulsa>
                  ))
                )}
              </Hoja>
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}
