/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  espacio: string;
  /** Ficha de la familia en el espacio (solo rol familia). */
  miembro_id?: number;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'cuota123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'lucia', clave: CLAVE_DEMO, nombre: 'Lucía Mendoza', rol: 'tesorero', espacio: 'demo', etiqueta: 'Lucía', detalle: 'Tesorera', icono: 'wallet' },
  { usuario: 'marco', clave: CLAVE_DEMO, nombre: 'Marco Vargas', rol: 'colaborador', espacio: 'demo', etiqueta: 'Marco', detalle: 'Delegado', icono: 'clipboard' },
  { usuario: 'rosa', clave: CLAVE_DEMO, nombre: 'Rosa Quispe', rol: 'familia', espacio: 'demo', miembro_id: 1, etiqueta: 'Rosa', detalle: 'Familia', icono: 'home' },
  { usuario: 'ana', clave: CLAVE_DEMO, nombre: 'Ana Rojas', rol: 'tesorero', espacio: 'vacio', etiqueta: 'Ana', detalle: 'Sin datos', icono: 'sparkles' },
];

export type GrupoDemo = { nombre: string; tipo: string; institucion: string; cuota: number; diasAviso: number; favorito?: boolean };

export const GRUPOS_DEMO: GrupoDemo[] = [
  { nombre: '5.º B de primaria', tipo: 'curso', institucion: 'Unidad Educativa San Andrés', cuota: 50, diasAviso: 3, favorito: true },
  { nombre: 'Promoción 2027', tipo: 'promocion', institucion: 'Colegio Nuevo Horizonte', cuota: 120, diasAviso: 5 },
  { nombre: 'Junta vecinal Los Pinos', tipo: 'junta', institucion: 'Barrio Los Pinos', cuota: 30, diasAviso: 3 },
];

/** Familias por grupo: [responsable, alumno, celular]. La primera es Rosa Quispe (cuenta «rosa»). */
export const FAMILIAS_DEMO: [string, string | null, string | null][][] = [
  [
    ['Rosa Quispe', 'Mateo Quispe', '71234567'],
    ['Jorge Fernández', 'Valentina Fernández', '72345678'],
    ['Carla Gutiérrez', 'Santiago Gutiérrez', '73456789'],
    ['Miguel Rojas', 'Camila Rojas', '74567890'],
    ['Patricia Salazar', 'Diego Salazar', null],
    ['Luis Mamani', 'Sofía Mamani', '76789012'],
    ['Andrea Justiniano', 'Lucas Justiniano', '77890123'],
    ['Fernando Vaca', 'Isabella Vaca', '78901234'],
  ],
  [
    ['Gabriela Soria', 'Nicolás Soria', '79012345'],
    ['Ricardo Arce', 'Mariana Arce', '60123456'],
    ['Silvia Chávez', 'Joaquín Chávez', '61234567'],
    ['Hugo Paredes', 'Renata Paredes', '62345678'],
    ['Mónica Ortiz', 'Tomás Ortiz', '63456789'],
  ],
  [
    ['Familia Terrazas', null, '64567890'],
    ['Familia Aguilera', null, '65678901'],
    ['Familia Cuéllar', null, '66789012'],
    ['Familia Montaño', null, null],
  ],
];

/**
 * Colectas: grupo (índice), concepto, monto por persona, vencimiento (días desde hoy, negativo = ya pasó),
 * hace cuántos días se creó, qué parte de las familias pagó todo y cuál pagó una parte.
 */
export type ColectaDemo = { g: number; concepto: string; monto: number; vence: number | null; creada: number; pagan: number; parcial: number };

export const COLECTAS_DEMO: ColectaDemo[] = [
  { g: 0, concepto: 'Cuota de marzo', monto: 50, vence: -80, creada: 100, pagan: 1, parcial: 0 },
  { g: 0, concepto: 'Material del aula', monto: 35, vence: -40, creada: 60, pagan: 0.75, parcial: 0.13 },
  { g: 0, concepto: 'Día del Maestro', monto: 25, vence: -5, creada: 30, pagan: 0.5, parcial: 0.25 },
  { g: 0, concepto: 'Paseo de fin de año', monto: 120, vence: 2, creada: 20, pagan: 0.38, parcial: 0.25 },
  { g: 1, concepto: 'Fiesta de graduación', monto: 300, vence: 25, creada: 45, pagan: 0.4, parcial: 0.4 },
  { g: 1, concepto: 'Polerones de la promo', monto: 150, vence: -10, creada: 50, pagan: 1, parcial: 0 },
  { g: 2, concepto: 'Arreglo de la plaza', monto: 40, vence: 6, creada: 15, pagan: 0.5, parcial: 0 },
];

/** Gastos: grupo, concepto, categoría, monto, hace cuántos días y si tiene foto del comprobante. */
export const GASTOS_DEMO: { g: number; concepto: string; categoria: string; monto: number; hace: number; foto: boolean }[] = [
  { g: 0, concepto: 'Papelógrafos y marcadores', categoria: 'material', monto: 86.5, hace: 70, foto: true },
  { g: 0, concepto: 'Fotocopias de guías', categoria: 'impresiones', monto: 42, hace: 55, foto: true },
  { g: 0, concepto: 'Pintura para el aula', categoria: 'aula', monto: 120, hace: 35, foto: true },
  { g: 0, concepto: 'Regalo para la profesora', categoria: 'regalos', monto: 95, hace: 6, foto: false },
  { g: 0, concepto: 'Refrigerio del Día del Maestro', categoria: 'comida', monto: 64, hace: 5, foto: true },
  { g: 0, concepto: 'Globos y guirnaldas', categoria: 'decoracion', monto: 38, hace: 4, foto: false },
  { g: 1, concepto: 'Adelanto del salón', categoria: 'eventos', monto: 500, hace: 20, foto: true },
  { g: 1, concepto: 'Polerones bordados', categoria: 'otros', monto: 650, hace: 12, foto: true },
  { g: 2, concepto: 'Plantines para la plaza', categoria: 'aula', monto: 45, hace: 3, foto: false },
];

/** Generador pseudoaleatorio fijo: los datos de demostración salen siempre iguales. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}
