# Plan de desarrollo — CuotaCurso

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Rendición transparente: cada gasto con foto y cada familia ve su estado.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [x] Funciona en modo avión todo lo que no dependa de un servidor.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [ ] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 11 | 15 | 16 |
| 3 | Diferenciador | 5 | 20 | 10 |
| 4 | Piloto y lanzamiento | 12 | 32 | 8 |

Total: **32 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [ ] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [ ] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [ ] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [ ] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [ ] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [ ] Los datos siguen ahí al reiniciar la app.
- [ ] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 11 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Cuotas y deudores), HU-02 (Gastos con foto del respaldo), HU-03 (Estado por familia).

### HU-01 — Cuotas y deudores

**Como** tesorero **quiero** cuotas y deudores **para** saber quién debe y cuánto.

- **Datos sugeridos:** `cuotas(grupo_id, concepto, monto, vence), pagos(cuota_id, miembro_id, monto)`
- **Pantalla:** Cuotas y lista de deudores
- **Caso borde:** Se admiten pagos parciales sin superar el monto

**Tareas**
- [ ] **F2-T1** Datos (cuotas(grupo_id, concepto, monto, vence), pagos(cuota_id, miembro_id, monto)) con migración y consultas (3.5 h)
- [ ] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Se admiten pagos parciales sin superar el monto» (4.5 h)
- [ ] **F2-T3** Pantalla (Cuotas y lista de deudores) (6.5 h)
- [ ] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando creo una cuota y marco pagos, entonces veo pagado y pendiente por familia.
- [ ] Caso borde: Se admiten pagos parciales sin superar el monto.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Gastos con foto del respaldo

**Como** tesorero **quiero** gastos con foto del respaldo **para** rendir cuentas con pruebas.

- **Datos sugeridos:** `gastos(foto_uri)`
- **Pantalla:** Gasto con cámara y visor
- **Caso borde:** Un gasto sin foto queda marcado sin respaldo

**Tareas**
- [ ] **F2-T6** Datos (gastos(foto_uri)) con migración y consultas (3.5 h)
- [ ] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Un gasto sin foto queda marcado sin respaldo» (4.5 h)
- [ ] **F2-T8** Pantalla (Gasto con cámara y visor) (6.5 h)
- [ ] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando registro un gasto y tomo la foto, entonces la foto queda unida al gasto.
- [ ] Caso borde: Un gasto sin foto queda marcado sin respaldo.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Estado por familia

**Como** tesorero **quiero** estado por familia **para** que cada familia consulte sola.

- **Datos sugeridos:** `miembros(token)`
- **Pantalla:** Página de consulta por familia
- **Caso borde:** No muestra las deudas de otras familias
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [ ] **F2-T11** Datos (miembros(token)) con migración y consultas (6 h)
- [ ] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «No muestra las deudas de otras familias» (7.5 h)
- [ ] **F2-T13** Pantalla (Página de consulta por familia) (7.5 h)
- [ ] **F2-T14** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (4.5 h)
- [ ] **F2-T15** Estados vacíos, carga y errores con mensajes en español (3 h)
- [ ] **F2-T16** Verificación manual de HU-03 en un teléfono y CHANGELOG (1.5 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando una familia abre su enlace, entonces ve sus pagos y el saldo del grupo.
- [ ] Caso borde: No muestra las deudas de otras familias.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-01: veo pagado y pendiente por familia.
- [ ] HU-02: la foto queda unida al gasto.
- [ ] HU-03: ve sus pagos y el saldo del grupo.
- [ ] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 5 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Informe en PDF), HU-05 (Recordatorios).

### HU-04 — Informe en PDF

**Como** tesorero **quiero** informe en PDF **para** presentar la rendición en la reunión.

- **Datos sugeridos:** `consulta sobre pagos y gastos`
- **Pantalla:** Selector de período y compartir
- **Caso borde:** El saldo cuadra con ingresos menos gastos

**Tareas**
- [ ] **F3-T1** Datos (consulta sobre pagos y gastos) con migración y consultas (3.5 h)
- [ ] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «El saldo cuadra con ingresos menos gastos» (4.5 h)
- [ ] **F3-T3** Pantalla (Selector de período y compartir) (6.5 h)
- [ ] **F3-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando genero el informe del período, entonces muestra ingresos, gastos, saldo y deudores.
- [ ] Caso borde: El saldo cuadra con ingresos menos gastos.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Recordatorios

**Como** tesorero **quiero** recordatorios **para** cobrar a tiempo.

- **Datos sugeridos:** `cuotas(aviso_id)`
- **Pantalla:** Ajuste de días de aviso
- **Caso borde:** Al pagar todos se cancela el aviso

**Tareas**
- [ ] **F3-T6** Datos (cuotas(aviso_id)) con migración y consultas (2.5 h)
- [ ] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Al pagar todos se cancela el aviso» (3 h)
- [ ] **F3-T8** Pantalla (Ajuste de días de aviso) (4 h)
- [ ] **F3-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando una cuota está por vencer, entonces recibo un aviso con los pendientes.
- [ ] Caso borde: Al pagar todos se cancela el aviso.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-04: muestra ingresos, gastos, saldo y deudores.
- [ ] HU-05: recibo un aviso con los pendientes.
- [ ] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [ ] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [ ] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [ ] Capturas de pantalla para el README.
- [ ] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Cuotas y deudores: datos (cuotas(grupo_id, concepto, monto, vence), pagos(cuota_id, miembro_id, monto)) con migración y consultas (3.5 h); `F2-T2` Cuotas y deudores: reglas en src/lib/ con pruebas, incluido el caso «Se admiten pagos parciales sin superar el monto» (2.5 h).
- **Día 6:** `F2-T2` Cuotas y deudores: reglas en src/lib/ con pruebas, incluido el caso «Se admiten pagos parciales sin superar el monto» (2 h); `F2-T3` Cuotas y deudores: pantalla (Cuotas y lista de deudores) (4 h).
- **Día 7:** `F2-T3` Cuotas y deudores: pantalla (Cuotas y lista de deudores) (2.5 h); `F2-T4` Cuotas y deudores: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Cuotas y deudores: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Cuotas y deudores: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Gastos con foto del respaldo: datos (gastos(foto_uri)) con migración y consultas (3.5 h); `F2-T7` Gastos con foto del respaldo: reglas en src/lib/ con pruebas, incluido el caso «Un gasto sin foto queda marcado sin respaldo» (2 h).
- **Día 9:** `F2-T7` Gastos con foto del respaldo: reglas en src/lib/ con pruebas, incluido el caso «Un gasto sin foto queda marcado sin respaldo» (2.5 h); `F2-T8` Gastos con foto del respaldo: pantalla (Gasto con cámara y visor) (3.5 h).
- **Día 10:** `F2-T8` Gastos con foto del respaldo: pantalla (Gasto con cámara y visor) (3 h); `F2-T9` Gastos con foto del respaldo: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T10` Gastos con foto del respaldo: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 11:** `F2-T10` Gastos con foto del respaldo: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F2-T11` Estado por familia: datos (miembros(token)) con migración y consultas (5 h).
- **Día 12:** `F2-T11` Estado por familia: datos (miembros(token)) con migración y consultas (1 h); `F2-T12` Estado por familia: reglas en src/lib/ con pruebas, incluido el caso «No muestra las deudas de otras familias» (5 h).
- **Día 13:** `F2-T12` Estado por familia: reglas en src/lib/ con pruebas, incluido el caso «No muestra las deudas de otras familias» (2.5 h); `F2-T13` Estado por familia: pantalla (Página de consulta por familia) (3.5 h).
- **Día 14:** `F2-T13` Estado por familia: pantalla (Página de consulta por familia) (4 h); `F2-T14` Estado por familia: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (2 h).
- **Día 15:** `F2-T14` Estado por familia: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (2.5 h); `F2-T15` Estado por familia: estados vacíos, carga y errores con mensajes en español (3 h); `F2-T16` Estado por familia: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h).
- **Día 16:** `F2-T16` Estado por familia: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Informe en PDF: datos (consulta sobre pagos y gastos) con migración y consultas (3.5 h); `F3-T2` Informe en PDF: reglas en src/lib/ con pruebas, incluido el caso «El saldo cuadra con ingresos menos gastos» (1.5 h).

### Fase 3 — Diferenciador
- **Día 17:** `F3-T2` Informe en PDF: reglas en src/lib/ con pruebas, incluido el caso «El saldo cuadra con ingresos menos gastos» (3 h); `F3-T3` Informe en PDF: pantalla (Selector de período y compartir) (3 h).
- **Día 18:** `F3-T3` Informe en PDF: pantalla (Selector de período y compartir) (3.5 h); `F3-T4` Informe en PDF: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T5` Informe en PDF: verificación manual de HU-04 en un teléfono y CHANGELOG (0.5 h).
- **Día 19:** `F3-T5` Informe en PDF: verificación manual de HU-04 en un teléfono y CHANGELOG (1.5 h); `F3-T6` Recordatorios: datos (cuotas(aviso_id)) con migración y consultas (2.5 h); `F3-T7` Recordatorios: reglas en src/lib/ con pruebas, incluido el caso «Al pagar todos se cancela el aviso» (2 h).
- **Día 20:** `F3-T7` Recordatorios: reglas en src/lib/ con pruebas, incluido el caso «Al pagar todos se cancela el aviso» (1 h); `F3-T8` Recordatorios: pantalla (Ajuste de días de aviso) (4 h); `F3-T9` Recordatorios: estados vacíos, carga y errores con mensajes en español (1 h).
- **Día 21:** `F3-T10` Recordatorios: verificación manual de HU-05 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
