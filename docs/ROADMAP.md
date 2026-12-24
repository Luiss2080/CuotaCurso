# Roadmap de CuotaCurso

> Rendición transparente: cada gasto con foto y cada familia ve su estado.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Rendición transparente: cada gasto con foto y cada familia ve su estado.
- **Usuario:** Cursos, promociones y juntas vecinales.
- **Duración estimada:** 32 días (41 tareas, ~193 horas).
- **Servidor:** necesario para Estado por familia.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 11 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 5 | 4 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 7 |

## Hitos

### Hito 1 — Completar la base — **Cumplido**
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta — **Cumplido** (la familia entra con su cuenta; el enlace web queda pendiente)
**Demo:** Cuando creo una cuota y marco pagos, veo pagado y pendiente por familia; cuando registro un gasto y tomo la foto, la foto queda unida al gasto; cuando una familia abre su enlace, ve sus pagos y el saldo del grupo.

### Hito 3 — Diferenciador — **Cumplido**
**Demo:** Cuando genero el informe del período, muestra ingresos, gastos, saldo y deudores; cuando una cuota está por vencer, recibo un aviso con los pendientes.

### Hito 4 — Piloto y lanzamiento — **Pendiente** (APK y piloto)
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Cuotas y deudores; HU-02 Gastos con foto del respaldo; HU-03 Estado por familia.
- **Depende de:** fase 1.
- **Duración:** 11 días, 67 horas.
- **Entregables:**
  - Cuotas y deudores: Cuotas y lista de deudores
  - Gastos con foto del respaldo: Gasto con cámara y visor
  - Estado por familia: Página de consulta por familia
- **Criterio de salida:**
  - HU-01: veo pagado y pendiente por familia.
  - HU-02: la foto queda unida al gasto.
  - HU-03: ve sus pagos y el saldo del grupo.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Informe en PDF; HU-05 Recordatorios.
- **Depende de:** fase 2.
- **Duración:** 5 días, 30 horas.
- **Entregables:**
  - Informe en PDF: Selector de período y compartir
  - Recordatorios: Ajuste de días de aviso
- **Criterio de salida:**
  - HU-04: muestra ingresos, gastos, saldo y deudores.
  - HU-05: recibo un aviso con los pendientes.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
