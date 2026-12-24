/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/ (ícono, splash, PDF), cabeceras/, decor/, ilustraciones/, bienvenida/, vacios/,
 * tipos/ (tipos de grupo) y categorias/ (categorías de gasto).
 */
import type { ImageSourcePropType } from 'react-native';

import type { TipoGrupo } from '../db/grupos';
import type { Categoria } from './categorias';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    grupos: require('../../assets/images/vacios/vacio-grupos.png'),
    miembros: require('../../assets/images/vacios/vacio-miembros.png'),
    colectas: require('../../assets/images/vacios/vacio-colectas.png'),
    pagos: require('../../assets/images/vacios/vacio-pagos.png'),
    gastos: require('../../assets/images/vacios/vacio-gastos.png'),
    morosos: require('../../assets/images/vacios/vacio-morosos.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    reporte: require('../../assets/images/vacios/vacio-reporte.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
  },
  bienvenida: {
    colecta: require('../../assets/images/bienvenida/bienvenida-colecta.png'),
    pagos: require('../../assets/images/bienvenida/bienvenida-pagos.png'),
    rendicion: require('../../assets/images/bienvenida/bienvenida-rendicion.png'),
  },
  ilustraciones: {
    grupoNuevo: require('../../assets/images/ilustraciones/grupo-nuevo.png'),
    rendicion: require('../../assets/images/ilustraciones/rendicion.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    familia: require('../../assets/images/ilustraciones/familia.png'),
  },
} as const;

/** Tipos de grupo: una ilustración por tipo. */
const TIPOS: Record<TipoGrupo, ImageSourcePropType> = {
  curso: require('../../assets/images/tipos/curso.png'),
  comite: require('../../assets/images/tipos/comite.png'),
  promocion: require('../../assets/images/tipos/promocion.png'),
  junta: require('../../assets/images/tipos/junta.png'),
};

export const imagenTipo = (tipo: string): ImageSourcePropType => TIPOS[tipo as TipoGrupo] ?? TIPOS.curso;

/** Categorías de gasto: una ilustración por categoría. */
const CATEGORIAS: Record<Categoria, ImageSourcePropType> = {
  material: require('../../assets/images/categorias/material.png'),
  eventos: require('../../assets/images/categorias/eventos.png'),
  regalos: require('../../assets/images/categorias/regalos.png'),
  comida: require('../../assets/images/categorias/comida.png'),
  transporte: require('../../assets/images/categorias/transporte.png'),
  decoracion: require('../../assets/images/categorias/decoracion.png'),
  impresiones: require('../../assets/images/categorias/impresiones.png'),
  aula: require('../../assets/images/categorias/aula.png'),
  donaciones: require('../../assets/images/categorias/donaciones.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export const imagenCategoria = (categoria: string): ImageSourcePropType => CATEGORIAS[categoria as Categoria] ?? CATEGORIAS.otros;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
