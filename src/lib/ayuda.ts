/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'school' | 'cash' | 'receipt' | 'document-text' | 'cloud-download' | 'people'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'grupos',
    titulo: 'Grupos y familias',
    icono: 'school',
    preguntas: [
      { pregunta: '¿Qué es un grupo?', respuesta: 'Es el curso, comité, promoción o junta que junta plata en común. Cada grupo tiene sus familias, sus colectas y sus gastos, y su propio saldo.' },
      { pregunta: '¿Cómo agrego una familia?', respuesta: 'Abre el grupo y toca «Agregar familia». Escribe el nombre del responsable, el del alumno si es un curso, y el celular para mandarle recordatorios por WhatsApp.' },
      { pregunta: '¿Qué pasa si una familia deja el curso?', respuesta: 'Desactívala desde su ficha: deja de contar para las colectas, pero sus pagos quedan en la rendición. Borrarla elimina también sus pagos.' },
    ],
  },
  {
    clave: 'colectas',
    titulo: 'Colectas y pagos',
    icono: 'cash',
    preguntas: [
      { pregunta: '¿Cómo creo una colecta?', respuesta: 'Toca «Nueva colecta», elige el grupo, escribe el concepto (por ejemplo «Paseo de fin de año»), el monto por persona y la fecha límite. Todas las familias activas del grupo quedan con esa cuota.' },
      { pregunta: '¿Se puede pagar en partes?', respuesta: 'Sí. Cada familia puede pagar en varias veces, pero nunca más de lo que falta: la app avisa «Se admiten pagos parciales sin superar el monto».' },
      { pregunta: '¿Cómo recuerdo a los que deben?', respuesta: 'En «Morosos» toca el botón de WhatsApp de cada familia: se abre el mensaje listo con lo que debe y la fecha. Solo se menciona su propia deuda.' },
      { pregunta: '¿Puedo mandar un recibo?', respuesta: 'Sí. Después de registrar el pago toca «Compartir recibo» o ábrelo desde el historial.' },
    ],
  },
  {
    clave: 'gastos',
    titulo: 'Gastos y comprobantes',
    icono: 'receipt',
    preguntas: [
      { pregunta: '¿Por qué debo subir la foto?', respuesta: 'La foto del recibo o factura es la prueba del gasto. Un gasto sin foto queda marcado sin respaldo en la lista y en la rendición.' },
      { pregunta: '¿Puedo agregar la foto después?', respuesta: 'Sí. Abre el gasto, toca «Tomar foto» o «Elegir de la galería» y guarda. Avisos te recuerda los gastos sin comprobante.' },
    ],
  },
  {
    clave: 'rendicion',
    titulo: 'Rendición de cuentas',
    icono: 'document-text',
    preguntas: [
      { pregunta: '¿Qué muestra la rendición?', respuesta: 'Para el período que elijas: saldo inicial, ingresos (pagos de las familias), gastos por categoría, saldo final y la lista de deudores. El saldo siempre cuadra con ingresos menos gastos.' },
      { pregunta: '¿Cómo la presento en la reunión?', respuesta: 'Toca «Compartir PDF»: se arma el documento para mandarlo al grupo o imprimirlo. También puedes exportar el detalle en CSV para una planilla.' },
    ],
  },
  {
    clave: 'respaldo',
    titulo: 'Respaldo y datos',
    icono: 'cloud-download',
    preguntas: [
      { pregunta: '¿Dónde se guardan los datos?', respuesta: 'Solo en este teléfono, sin internet. Por eso conviene sacar un respaldo cada tanto desde «Respaldo» y guardarlo fuera del teléfono.' },
      { pregunta: '¿Cómo paso los datos a otro teléfono?', respuesta: 'Saca un respaldo, mándalo al otro teléfono y ábrelo desde «Respaldo» > «Restaurar». Reemplaza los datos de ese teléfono.' },
    ],
  },
  {
    clave: 'cuentas',
    titulo: 'Cuentas y permisos',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Qué puede hacer un colaborador?', respuesta: 'Registra pagos y gastos y ve los morosos y la rendición. No borra, no crea grupos ni administra usuarios: eso queda para el tesorero.' },
      { pregunta: '¿Qué ve una familia?', respuesta: 'Solo su propio estado: lo que pagó, lo que debe y el saldo del grupo. Nunca ve las deudas de otras familias.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Pídele al tesorero que te ponga una nueva desde «Usuarios». Si eres el tesorero y no la recuerdas, solo se recuperan los datos con un respaldo.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
