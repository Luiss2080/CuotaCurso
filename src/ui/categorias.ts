import type { Ionicons } from '@expo/vector-icons';

/** Categorías de gasto de un curso o comité (la imagen de cada una se toma de src/ui/imagenes.ts). */
export const CATEGORIAS = [
  { valor: 'material', texto: 'Material escolar', icono: 'pencil' },
  { valor: 'eventos', texto: 'Eventos y fiestas', icono: 'balloon' },
  { valor: 'regalos', texto: 'Regalos', icono: 'gift' },
  { valor: 'comida', texto: 'Refrigerios', icono: 'fast-food' },
  { valor: 'transporte', texto: 'Transporte', icono: 'bus' },
  { valor: 'decoracion', texto: 'Decoración', icono: 'color-palette' },
  { valor: 'impresiones', texto: 'Impresiones', icono: 'print' },
  { valor: 'aula', texto: 'Arreglos del aula', icono: 'construct' },
  { valor: 'donaciones', texto: 'Donaciones', icono: 'heart' },
  { valor: 'otros', texto: 'Otros', icono: 'pricetag' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export type Categoria = (typeof CATEGORIAS)[number]['valor'];

export const nombreCategoria = (valor: string) => CATEGORIAS.find((c) => c.valor === valor)?.texto ?? 'Otros';
export const esCategoria = (valor: string): valor is Categoria => CATEGORIAS.some((c) => c.valor === valor);

/** Tipos de grupo. */
export const TIPOS_GRUPO = [
  { valor: 'curso', texto: 'Curso', icono: 'school' },
  { valor: 'comite', texto: 'Comité de padres', icono: 'people' },
  { valor: 'promocion', texto: 'Promoción', icono: 'ribbon' },
  { valor: 'junta', texto: 'Junta vecinal', icono: 'home' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export const nombreTipo = (valor: string) => TIPOS_GRUPO.find((t) => t.valor === valor)?.texto ?? 'Curso';
