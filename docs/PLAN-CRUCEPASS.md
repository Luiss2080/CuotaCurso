# Plan CrucePass — CuotaCurso

App de colectas de curso o comité con la fórmula visual de CrucePass (cabecera con imagen y degradado, hoja que se
monta encima, radios 24/18/999, campos en píldora, botones con degradado, diálogos propios, vacíos ilustrados y
animaciones que respetan «reducir movimiento»). Color de marca: rosa `#EC4899` / `#9D174D`.

## Roles (cuentas locales con contraseña con hash y sal)
- **Tesorero**: administra todo (grupos, familias, colectas, pagos, gastos, rendición, usuarios, respaldo).
- **Colaborador** (delegado o ayudante): registra pagos y gastos, ve morosos y la rendición.
- **Familia**: solo ve su estado (sus pagos y lo que debe) y el saldo del grupo; nunca deudas de otras familias.

## Pantallas
| Ruta | Pantalla | Historia |
|---|---|---|
| `login`, `registro`, `bienvenida` | Acceso con «Acceso rápido de prueba» y redes, registro del tesorero, bienvenida de 3 pasos | — |
| `index` | Inicio según rol: saldo animado, accesos, colectas activas con avance, actividad, badge de avisos | — |
| `grupos`, `nuevo`, `detalle/[id]` | Cursos y comités: lista con buscador, alta y edición, detalle con familias, colectas, gastos y saldo | F1 |
| `miembro`, `miembro/[id]` | Alta/edición de familia; estado de la familia (lo que ve ella), enlace y compartir | HU-03 |
| `colecta`, `colecta/[id]` | Colecta con monto por persona y vencimiento; avance, pagado y pendiente por familia | HU-01 |
| `pago`, `recibo/[id]` | Registrar pago (parciales sin superar el monto) y recibo para compartir | HU-01 |
| `morosos` | Deudores con filtro por grupo, recordatorio por WhatsApp uno a uno o en lote | HU-01, HU-05 |
| `gastos`, `gasto` | Gastos con filtros (con y sin respaldo), alta/edición con foto de cámara o galería y visor | HU-02 |
| `informe` | Rendición: período y grupo, ingresos, gastos, saldo y deudores; PDF y CSV | HU-04 |
| `recordatorios` | Días de aviso por grupo, cuotas por vencer, avisos locales que se cancelan al pagar todos | HU-05 |
| `estadisticas` | Recaudación por mes (barras), gastos por categoría (dona), avance de cobranza | — |
| `historial` | Pagos y gastos con chips, buscador y agrupado por fecha | — |
| `avisos` | Notificaciones: por vencer, vencidas, gastos sin respaldo; leídas y no leídas | — |
| `ajustes`, `preferencias`, `usuarios`, `respaldo` | Cuenta y avatar, tema y tamaño de letra, colaboradores y familias, respaldo y restauración | F4-T2 |
| `ayuda`, `reclamos`, `acerca` | Preguntas frecuentes, soporte con seguimiento, versión y términos | — |
